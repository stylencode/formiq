"use client";

import { useEffect, useRef, useState } from "react";

export default function TestMovePage() {
  const videoRef = useRef(null);
  const leftCanvasRef = useRef(null);
  const rightCanvasRef = useRef(null);
  const audioRef = useRef(null);

  const [currentTarget, setCurrentTarget] = useState("Loading...");
  const [matchStatus, setMatchStatus] = useState("Waiting...");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const allLabels = ["stance", "surprise", "yoga"];
    let poseLabels = [];
    const referencePoses = {};
    let currentIndex = 0;
    const MATCH_THRESHOLD = 0.1;
    const JOINT_THRESHOLD = 0.15;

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

    const compareJoints = (poseA, poseB) => {
      let badIndices = [];
      for (let i = 0; i < poseA.length; i++) {
        const dx = poseA[i].x - poseB[i].x;
        const dy = poseA[i].y - poseB[i].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > JOINT_THRESHOLD) badIndices.push(i);
      }
      return badIndices;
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

    const drawPose = (ctx, poseNorm, color = "#FFFFFF", highlightIndices = []) => {
      const scale = 125;
      const offsetX = ctx.canvas.width / 2;
      const offsetY = ctx.canvas.height / 2;

      const getPoint = (i) => ({
        x: poseNorm[i].x * scale + offsetX,
        y: poseNorm[i].y * scale + offsetY,
      });

      const drawLine = (a, b) => {
        const p1 = getPoint(a), p2 = getPoint(b);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = color;
        ctx.lineWidth = 5;
        ctx.stroke();
      };

      const drawJoint = (i) => {
        const p = getPoint(i);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 6, 0, 2 * Math.PI);
        ctx.fillStyle = highlightIndices.includes(i) ? "#FF4444" : "#FFFFFF";
        ctx.fill();
      };

      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

      drawLine(11, 12); drawLine(11, 23); drawLine(12, 24); drawLine(23, 24);
      drawLine(23, 25); drawLine(25, 27);
      drawLine(24, 26); drawLine(26, 28);
      drawLine(11, 13); drawLine(13, 15);
      drawLine(12, 14); drawLine(14, 16);

      for (let i = 0; i < poseNorm.length; i++) drawJoint(i);
    };

    const updateLabels = () => {
      if (currentIndex < poseLabels.length) {
        setCurrentTarget(`Match this move: ${poseLabels[currentIndex].toUpperCase()}`);
      } else {
        setCurrentTarget("🎉 All poses matched!");
        audioRef.current?.play();
      }
    };

    const updateProgressBar = () => {
      const percent = (currentIndex / poseLabels.length) * 100;
      setProgress(percent);
    };

    const init = async () => {
      // Load MediaPipe scripts via CDN dynamically
      const poseScript = document.createElement("script");
      poseScript.src = "https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5/pose.js";
      poseScript.async = true;

      const cameraScript = document.createElement("script");
      cameraScript.src = "https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js";
      cameraScript.async = true;

      document.body.appendChild(poseScript);
      document.body.appendChild(cameraScript);

      await new Promise((res) => (cameraScript.onload = res));
      await new Promise((res) => (poseScript.onload = res));

      poseLabels = shuffle([...allLabels]);
      for (let label of poseLabels) {
        const response = await fetch(`/${label}.json`);
        referencePoses[label] = await response.json();
      }

      updateLabels();
      updateProgressBar();

      const pose = new window.Pose({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5/${file}`,
      });

      pose.setOptions({
        modelComplexity: 1,
        smoothLandmarks: true,
        enableSegmentation: false,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      pose.onResults((results) => {
        if (!results.poseLandmarks || currentIndex >= poseLabels.length) return;

        const currentLabel = poseLabels[currentIndex];
        const liveNorm = normalizePose(results.poseLandmarks);
        const refNorm = normalizePose(referencePoses[currentLabel].landmarks);

        const badIndices = compareJoints(liveNorm, refNorm);
        const score = comparePoseScore(liveNorm, refNorm);

        drawPose(leftCanvasRef.current.getContext("2d"), refNorm);
        drawPose(rightCanvasRef.current.getContext("2d"), liveNorm, "#00FFAA", badIndices);

        if (score < MATCH_THRESHOLD) {
          setMatchStatus(`✅ Matched: ${currentLabel.toUpperCase()} (score: ${score.toFixed(3)})`);
          currentIndex++;
          updateProgressBar();
          updateLabels();
        } else {
          setMatchStatus(`❌ Try matching ${currentLabel.toUpperCase()} (score: ${score.toFixed(3)})`);
        }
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
  }, []);

  return (
    <main className="min-h-screen bg-black text-white p-4 text-center">
      <h1 className="text-2xl font-bold mb-4">Test Move</h1>

      <div className="text-yellow-400 mb-2 text-lg">{currentTarget}</div>
      <div className="text-green-400 mb-2">{matchStatus}</div>

      <div className="w-4/5 mx-auto bg-gray-700 h-5 rounded-full overflow-hidden mb-4">
        <div
          className="bg-green-400 h-full transition-all"
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      <div className="flex justify-center items-start gap-4 flex-wrap">
        <canvas
          ref={leftCanvasRef}
          width={640}
          height={480}
          className="bg-gray-800 rounded"
          style={{ marginLeft: "0" }}
        />
        <div className="relative">
          <video
            ref={videoRef}
            width={640}
            height={480}
            autoPlay
            muted
            playsInline
            className="aabsolute top-0 left-0 z-10 object-cover opacity-50"
          />
          <canvas
            ref={rightCanvasRef}
            width={640}
            height={480}
            className="absolute top-0 left-0 z-20"
          />
        </div>
      </div>

      <audio
        ref={audioRef}
        src="https://actions.google.com/sounds/v1/cartoon/clang_and_wobble.ogg"
        preload="auto"
      />
    </main>
  );
}
