import { useEffect, useRef } from "react";

export function usePoseMatcher({
  videoRef,
  leftCanvasRef,
  rightCanvasRef,
  enabled,
  onMatchUpdate,
  labels = ['down_dog', 'up_dog', 'cobra','warrior_2', 'ext_side_angle', 'reverse_triangle','eagle', 'chair', 'camel', 'rabbit', 'standing_row', 'revolved_side_angle', 'crow', 'half_moon', 'headstand', 'wheel'],
}) {
  const poseLabelsRef = useRef([]);
  const referencePosesRef = useRef({});
  const currentIndexRef = useRef(0);
  const initializedRef = useRef(false);

  const MATCH_THRESHOLD = 0.1;
  const JOINT_THRESHOLD = 0.15;

  useEffect(() => {

    if (!enabled) return;

    if (initializedRef.current) return;
    initializedRef.current = true;

    const shuffle = (array) => {
      for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
      }
      return array;
    };

    const normalizePose = (pose) => {
      const ref = pose[23];
      const scale = Math.hypot(pose[11].x - ref.x, pose[11].y - ref.y);
      return pose.map((p) => ({
        x: (p.x - ref.x) / scale,
        y: (p.y - ref.y) / scale,
        z: p.z,
        visibility: p.visibility,
      }));
    };

    const comparePoseScore = (poseA, poseB) => {
      let sum = 0;
      for (let i = 0; i < poseA.length; i++) {
        const dx = poseA[i].x - poseB[i].x;
        const dy = poseA[i].y - poseB[i].y;
        sum += dx * dx + dy * dy;
      }
      return Math.sqrt(sum / poseA.length);
    };

    const compareJoints = (poseA, poseB) => {
      const badIndices = [];
      for (let i = 0; i < poseA.length; i++) {
        const dx = poseA[i].x - poseB[i].x;
        const dy = poseA[i].y - poseB[i].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > JOINT_THRESHOLD) badIndices.push(i);
      }
      return badIndices;
    };

    // Skeleton colours come from the active theme's CSS variables (light fallbacks)
    const themeColor = (name, fallback) => {
      if (typeof window === "undefined") return fallback;
      const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      return v || fallback;
    };

    const drawPose = (ctx, poseNorm, color = "#FFFFFF", highlightIndices = []) => {
      const scale = 125;
      //const offsetX = ctx.canvas.width / 2;
      const offsetY = ctx.canvas.height / 2;
      const isReference = color === "#FFFFFF"; // or add an explicit param if preferred
      const strokeColor = isReference
        ? themeColor("--skeleton-ref", "#FFFFFF")
        : themeColor("--skeleton-you", "#22C55E");
      const badColor = themeColor("--skeleton-bad", "#DC2626");
      const offsetX = isReference ? 150 : ctx.canvas.width / 2;
      //const offsetY = isReference ? 150 : ctx.canvas.height / 2;


      const getPoint = (i) => ({
        x: poseNorm[i].x * scale + offsetX,
        y: poseNorm[i].y * scale + offsetY,
      });
      const drawLine = (a, b) => {
        const p1 = getPoint(a),
          p2 = getPoint(b);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 4;
        ctx.stroke();
      };
      const drawJoint = (i) => {
        const p = getPoint(i);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 7, 0, 2 * Math.PI);
        ctx.fillStyle = highlightIndices.includes(i) ? badColor : "#FFFFFF";
        ctx.fill();
      };
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      drawLine(11, 12);
      drawLine(11, 23);
      drawLine(12, 24);
      drawLine(23, 24);
      drawLine(23, 25);
      drawLine(25, 27);
      drawLine(24, 26);
      drawLine(26, 28);
      drawLine(11, 13);
      drawLine(13, 15);
      drawLine(12, 14);
      drawLine(14, 16);
      for (let i = 0; i < poseNorm.length; i++) drawJoint(i);
    };

    const init = async () => {
      const poseScript = document.createElement("script");
      poseScript.src = "https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5/pose.js";
      poseScript.async = true;

      const cameraScript = document.createElement("script");
      cameraScript.src = "https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js";
      cameraScript.async = true;

      document.body.appendChild(poseScript);
      document.body.appendChild(cameraScript);

      let holdCount = 0;

      await Promise.all([
        new Promise((res) => (poseScript.onload = res)),
        new Promise((res) => (cameraScript.onload = res)),
      ]);

      poseLabelsRef.current = shuffle([...labels]);

      const poses = await Promise.all(
        poseLabelsRef.current.map((label) =>
          fetch(`/moves/${label}.json`).then((res) => res.json())
        )
      );

      poseLabelsRef.current.forEach((label, i) => {
        referencePosesRef.current[label] = poses[i];
      });

      const pose = new window.Pose({
        locateFile: (file) =>
          `https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5/${file}`,
      });

      pose.setOptions({
        modelComplexity: 1,
        smoothLandmarks: true,
        enableSegmentation: false,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      pose.onResults((results) => {
        if (
          !results.poseLandmarks ||
          currentIndexRef.current >= poseLabelsRef.current.length
        )
          return;

        const label = poseLabelsRef.current[currentIndexRef.current];
        const liveNorm = normalizePose(results.poseLandmarks);
        const refNorm = normalizePose(
          referencePosesRef.current[label].landmarks
        );

        const badIndices = compareJoints(liveNorm, refNorm);
        const score = comparePoseScore(liveNorm, refNorm);

        

        drawPose(
          leftCanvasRef.current.getContext("2d"),
          refNorm
        );
        drawPose(
          rightCanvasRef.current.getContext("2d"),
          liveNorm,
          "#22C55E",
          badIndices
        );

        const matched = score < MATCH_THRESHOLD;
        if (matched) {
          //currentIndexRef.current++;
          holdCount += 2;

          // advance only if holdCount is > 100;
          if (holdCount > 120) currentIndexRef.current++;
        };

        onMatchUpdate({
          label,
          matched,
          score: (1-score)*100,
          currentIndex: currentIndexRef.current,
          total: poseLabelsRef.current.length,
          done: currentIndexRef.current >= poseLabelsRef.current.length,
          badIndices,
          holdCount
        });
      });

      const camera = new window.Camera(videoRef.current, {
        onFrame: async () => {
          await pose.send({ image: videoRef.current });
        },
        width: 640,
        height: 480,
      });

      camera.start();
    };

    init();
  }, [enabled, videoRef, leftCanvasRef, rightCanvasRef, onMatchUpdate, labels]);
}
