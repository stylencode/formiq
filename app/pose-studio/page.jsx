'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import PoseThumb from '../../components/PoseThumb';
import { JOINT_NAMES, SCORED_JOINTS, toFrame43 } from '../../utils/pose/geometry';
import { drawImagePose } from '../../utils/pose/draw';
import { getPoseLandmarker, runVideoLoop, startCamera } from '../../utils/pose/landmarker';
import { LandmarkSmoother } from '../../utils/pose/oneEuro';
import {
  deleteCustomPose,
  listCustomPoses,
  saveCustomPose,
  toMoveJson,
} from '../../utils/pose/references';

const CAPTURE_MS = 1000; // average this much of the live pose for a steady goal
const MAX_PREVIEW_W = 960;

// MediaPipe left/right landmark pairs, for flipping a pose to the other side.
const MIRROR_PAIRS = [
  [1, 4], [2, 5], [3, 6], [7, 8], [9, 10], [11, 12], [13, 14], [15, 16], [17, 18],
  [19, 20], [21, 22], [23, 24], [25, 26], [27, 28], [29, 30], [31, 32],
];

function mirrorPose(landmarks) {
  const out = landmarks.map((p) => ({ ...p, x: 1 - p.x }));
  for (const [a, b] of MIRROR_PAIRS) [out[a], out[b]] = [out[b], out[a]];
  return out;
}

function averagePoses(frames) {
  return frames[0].map((_, i) => {
    const acc = { x: 0, y: 0, z: 0, visibility: 0 };
    for (const f of frames) {
      acc.x += f[i].x;
      acc.y += f[i].y;
      acc.z += f[i].z ?? 0;
      acc.visibility += f[i].visibility ?? 1;
    }
    const n = frames.length;
    return { x: acc.x / n, y: acc.y / n, z: acc.z / n, visibility: acc.visibility / n };
  });
}

function downloadText(filename, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** 4:3 JPEG preview, cropped to cover, for the pose grid. */
function makeThumb(sourceCanvas) {
  const w = 240;
  const h = 180;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const sw = sourceCanvas.width;
  const sh = sourceCanvas.height;
  const s = Math.max(w / sw, h / sh);
  const dw = sw * s;
  const dh = sh * s;
  c.getContext('2d').drawImage(sourceCanvas, (w - dw) / 2, (h - dh) / 2, dw, dh);
  return c.toDataURL('image/jpeg', 0.7);
}

export default function PoseStudioPage() {
  const [mode, setMode] = useState('photo'); // 'photo' | 'camera'
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  // the pose being edited: raw image-space landmarks + the picture they came from
  const [capture, setCapture] = useState(null); // { landmarks, width, height, source }
  const [flipped, setFlipped] = useState(false);
  const [name, setName] = useState('');
  const [saved, setSaved] = useState([]);
  const [justSaved, setJustSaved] = useState(null);
  const [countdown, setCountdown] = useState(null);

  const imageRef = useRef(null); // HTMLImageElement or snapshot canvas
  const previewRef = useRef(null);
  const videoRef = useRef(null);
  const overlayRef = useRef(null);
  const liveRef = useRef(null); // latest smoothed live landmarks
  const framesRef = useRef(null); // collecting frames while capturing

  useEffect(() => setSaved(listCustomPoses()), []);

  // ---- draw the captured pose over its picture ----
  const shownLandmarks = useMemo(
    () => (capture ? (flipped ? mirrorPose(capture.landmarks) : capture.landmarks) : null),
    [capture, flipped]
  );

  useEffect(() => {
    const canvas = previewRef.current;
    const img = imageRef.current;
    if (!canvas || !img || !capture) return;
    const s = Math.min(1, MAX_PREVIEW_W / capture.width);
    canvas.width = Math.round(capture.width * s);
    canvas.height = Math.round(capture.height * s);
    const ctx = canvas.getContext('2d');
    ctx.save();
    if (flipped) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    ctx.restore();
    drawImagePose(ctx, shownLandmarks, canvas.width, canvas.height);
  }, [capture, flipped, shownLandmarks]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- photo ----
  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setJustSaved(null);
    setStatus('Finding the pose in your photo…');
    try {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.src = url;
      await img.decode();
      const landmarker = await getPoseLandmarker('IMAGE');
      const res = landmarker.detect(img);
      const lm = res.landmarks?.[0];
      if (!lm) {
        setCapture(null);
        setStatus("Couldn't find a person in that photo. Try one where the whole body is in view.");
        return;
      }
      imageRef.current = img;
      setFlipped(false);
      setCapture({ landmarks: lm, width: img.naturalWidth, height: img.naturalHeight, source: 'photo' });
      if (!name) setName(file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 40));
      setStatus('');
    } catch (err) {
      console.error(err);
      setStatus("Couldn't analyse that image. Try a JPG or PNG.");
    } finally {
      setBusy(false);
    }
  };

  // ---- camera ----
  useEffect(() => {
    if (mode !== 'camera') return;
    let cancelled = false;
    const cleanups = [];
    (async () => {
      setStatus('Starting camera…');
      try {
        const landmarker = await getPoseLandmarker('VIDEO');
        if (cancelled) return;
        const video = videoRef.current;
        const stop = await startCamera(video);
        if (cancelled) return stop();
        cleanups.push(stop);
        setStatus('');
        const smoother = new LandmarkSmoother();
        cleanups.push(
          runVideoLoop(video, landmarker, (raw, t) => {
            const canvas = overlayRef.current;
            if (!canvas) return;
            const w = video.videoWidth;
            const h = video.videoHeight;
            if (canvas.width !== w) canvas.width = w;
            if (canvas.height !== h) canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, w, h);
            if (!raw) {
              liveRef.current = null;
              return;
            }
            const lm = smoother.smooth(raw, t);
            liveRef.current = lm;
            if (framesRef.current) framesRef.current.push(lm);
            drawImagePose(ctx, lm, w, h);
          })
        );
      } catch (err) {
        console.error(err);
        setStatus('Camera unavailable. Check the browser permission and try again.');
      }
    })();
    return () => {
      cancelled = true;
      cleanups.reverse().forEach((fn) => fn());
    };
  }, [mode]);

  const captureFromCamera = useCallback(() => {
    setJustSaved(null);
    let n = 3;
    setCountdown(n);
    const tick = setInterval(() => {
      n -= 1;
      if (n > 0) return setCountdown(n);
      clearInterval(tick);
      setCountdown('Hold');
      framesRef.current = [];
      setTimeout(() => {
        const frames = framesRef.current || [];
        framesRef.current = null;
        setCountdown(null);
        const video = videoRef.current;
        if (frames.length < 5 || !video) {
          setStatus("Couldn't see you clearly. Step back so your whole body is in frame and try again.");
          return;
        }
        const snap = document.createElement('canvas');
        snap.width = video.videoWidth;
        snap.height = video.videoHeight;
        snap.getContext('2d').drawImage(video, 0, 0);
        imageRef.current = snap;
        setFlipped(false);
        setCapture({ landmarks: averagePoses(frames), width: snap.width, height: snap.height, source: 'camera' });
        setStatus('');
      }, CAPTURE_MS);
    }, 1000);
  }, []);

  // ---- save ----
  const lowVisibility = shownLandmarks
    ? SCORED_JOINTS.filter((i) => (shownLandmarks[i].visibility ?? 1) < 0.5).map((i) => JOINT_NAMES[i])
    : [];

  const goalLandmarks = () => toFrame43(shownLandmarks, capture.width, capture.height);

  const onSave = () => {
    const entry = saveCustomPose({
      name: name || 'My pose',
      landmarks: goalLandmarks(),
      thumb: previewRef.current ? makeThumb(previewRef.current) : null,
      source: capture.source,
    });
    setSaved(listCustomPoses());
    setJustSaved(entry);
  };

  const onDownload = () => {
    const file = (name || 'pose').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'pose';
    downloadText(`${file}.json`, toMoveJson(goalLandmarks()));
  };

  const onDelete = (slug) => {
    deleteCustomPose(slug);
    setSaved(listCustomPoses());
    if (justSaved?.slug === slug) setJustSaved(null);
  };

  return (
    <div className="mx-auto max-w-6xl px-5 md:px-8 py-6 md:py-12">
      <Link href="/learn-yoga" className="btn btn-ghost -ml-3 px-3 mb-2 text-sm">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m15 18-6-6 6-6" />
        </svg>
        Learn
      </Link>
      <h1 className="page-title">Pose studio</h1>
      <p className="caption mt-2 !text-[15px]">
        Turn a photo, or a pose you hold in front of the camera, into a goal pose you can practise.
      </p>

      <div role="tablist" aria-label="Source" className="mt-6 inline-flex rounded-xl bg-surface p-1 gap-1">
        {[
          ['photo', 'From a photo'],
          ['camera', 'From camera'],
        ].map(([key, label]) => (
          <button
            key={key}
            role="tab"
            type="button"
            aria-selected={mode === key}
            onClick={() => {
              setMode(key);
              setStatus('');
            }}
            className={`h-10 px-4 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              mode === key ? 'bg-bg text-text shadow-sm' : 'text-text-muted hover:text-text'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
        <section className="card p-4">
          {mode === 'photo' ? (
            <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border p-6 text-center cursor-pointer hover:bg-surface">
              <span className="font-semibold">{busy ? 'Analysing…' : 'Choose a photo'}</span>
              <span className="caption">Full body in view, one person, side-on or facing the camera.</span>
              <input type="file" accept="image/*" className="sr-only" onChange={onFile} disabled={busy} />
            </label>
          ) : (
            <div className="relative bg-stage-bg rounded-xl overflow-hidden aspect-[4/3]">
              <video ref={videoRef} className="absolute inset-0 w-full h-full object-contain" autoPlay muted playsInline />
              <canvas ref={overlayRef} className="absolute inset-0 w-full h-full object-contain" />
              <div className="absolute inset-x-0 bottom-0 p-4 flex justify-center">
                {countdown === null ? (
                  <button type="button" className="btn btn-primary px-6" onClick={captureFromCamera}>
                    Capture in 3 s
                  </button>
                ) : (
                  <span className="text-5xl font-semibold text-stage-text tabular-nums drop-shadow">{countdown}</span>
                )}
              </div>
            </div>
          )}

          {status && <p className="caption mt-3 !text-[15px]">{status}</p>}

          {capture && (
            <div className="mt-4">
              <p className="caption eyebrow mb-2">Detected pose</p>
              <canvas ref={previewRef} className="w-full h-auto rounded-xl bg-surface" />
            </div>
          )}
        </section>

        <aside className="card p-5">
          {capture ? (
            <>
              <label className="block">
                <span className="caption eyebrow">Name</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Tree pose, left leg"
                  maxLength={40}
                  className="mt-1 w-full h-11 rounded-xl border border-border bg-bg px-3 text-[15px] outline-none focus:border-text-muted"
                />
              </label>
              <label className="mt-4 flex items-center gap-2 text-[15px]">
                <input type="checkbox" checked={flipped} onChange={(e) => setFlipped(e.target.checked)} />
                Flip left and right
              </label>
              {lowVisibility.length > 0 && (
                <p className="mt-4 text-[14px] text-text-muted">
                  Hard to see, so they won't count toward the match: {lowVisibility.join(', ')}.
                </p>
              )}
              <div className="mt-5 flex flex-col gap-2.5">
                <button type="button" className="btn btn-primary w-full" onClick={onSave}>
                  Save to my poses
                </button>
                <button type="button" className="btn btn-secondary w-full" onClick={onDownload}>
                  Download JSON
                </button>
              </div>
              {justSaved && (
                <p className="mt-4 text-[15px]">
                  Saved.{' '}
                  <Link href={`/learn-yoga/${justSaved.slug}`} className="font-semibold underline">
                    Practise it now
                  </Link>
                </p>
              )}
              <p className="caption mt-4">
                Saved poses live in this browser. The JSON matches the files in public/moves, so you can add it to the app for everyone.
              </p>
            </>
          ) : (
            <p className="caption !text-[15px]">
              {mode === 'photo'
                ? 'Pick a photo and the detected skeleton will show here for you to check before saving.'
                : 'Get into the pose, press Capture, and hold still. The goal is the average of one second of tracking.'}
            </p>
          )}
        </aside>
      </div>

      {saved.length > 0 && (
        <section className="mt-10">
          <h2 className="section-title">My poses</h2>
          <ul className="mt-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5">
            {saved.map((p) => (
              <li key={p.slug} className="card p-2.5 md:p-3">
                <Link href={`/learn-yoga/${p.slug}`} className="block">
                  <PoseThumb slug={p.slug} className="aspect-[4/3] rounded-xl" />
                  <span className="block px-1 pt-3 font-semibold leading-snug truncate">{p.name}</span>
                </Link>
                <div className="px-1 pt-1 flex gap-3 text-sm">
                  <button type="button" className="text-text-muted hover:text-text" onClick={() => downloadText(`${p.slug}.json`, toMoveJson(p.landmarks))}>
                    JSON
                  </button>
                  <button type="button" className="text-danger" onClick={() => onDelete(p.slug)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
