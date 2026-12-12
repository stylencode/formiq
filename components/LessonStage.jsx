'use client';

import React from 'react';
import PoseMatcherCanvas from './PoseMatcherCanvas';
import PoseThumb from './PoseThumb';
import { poseLevel, poseName } from './poses';

const GENERAL_TIPS = [
  'Step back until your whole body is in frame.',
  'Line up your green outline with the white reference.',
  'Hold steady to fill the timer.',
];

function BackIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

/**
 * Presentational lesson layout. All matching state lives in the page and is passed in.
 *
 * phase: 'live' | 'passed' | 'complete' | 'buttons'
 */
export default function LessonStage({
  videoRef,
  leftCanvasRef,
  rightCanvasRef,
  slug,
  heading,
  status,
  feedback,
  match, // number 0–100 or null
  matched,
  hold, // 0–100
  holdLabel = 'Hold',
  steps, // { current, total } optional
  phase = 'live',
  passedTitle = 'Pose passed',
  passedSubtitle,
  completeSubtitle,
  primaryAction, // { href, label }
  secondaryAction, // { href, label }
  stageOverlay,
  onBack,
}) {
  const name = slug ? poseName(slug) : heading;
  const matchPct = typeof match === 'number' && isFinite(match) ? Math.max(0, Math.round(match)) : null;
  const holdPct = Math.max(0, Math.min(100, Math.round(hold || 0)));

  return (
    <div className="min-h-[100dvh] md:min-h-0">
      {/* Mobile top bar */}
      <div className="md:hidden sticky top-0 z-40 h-14 px-2 flex items-center gap-2 bg-bg border-b border-border">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="size-11 inline-flex items-center justify-center rounded-xl text-text hover:bg-surface"
        >
          <BackIcon />
        </button>
        <p className="flex-1 min-w-0 font-semibold truncate">{name}</p>
        <span
          className={`mr-2 h-8 px-3 inline-flex items-center rounded-full text-[13px] font-semibold tabular-nums ${
            matched ? 'bg-success/10 text-success' : 'bg-surface text-text-muted'
          }`}
        >
          {matchPct !== null ? `${matchPct}%` : '—'}
        </span>
      </div>

      <div className="mx-auto max-w-6xl md:px-8 md:py-8">
        {/* Desktop heading */}
        <div className="hidden md:block mb-6">
          <button type="button" onClick={onBack} className="btn btn-ghost -ml-3 px-3 text-sm">
            <BackIcon />
            Back
          </button>
          <h1 className="page-title mt-1">{heading}</h1>
          {status && <p className="caption mt-2 !text-[15px]">{status}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_300px] lg:grid-cols-[minmax(0,1fr)_340px] gap-0 md:gap-6 items-start">
          {/* Stage */}
          <section className="bg-stage-bg stage-grid md:rounded-2xl overflow-hidden md:border md:border-stage-border">
            <PoseMatcherCanvas
              videoRef={videoRef}
              leftCanvasRef={leftCanvasRef}
              rightCanvasRef={rightCanvasRef}
            >
              {stageOverlay && (
                <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/40">
                  {stageOverlay}
                </div>
              )}
            </PoseMatcherCanvas>
            {/* hold bar along the bottom of the stage */}
            <div className="h-1 bg-stage-surface" aria-hidden="true">
              <div className="h-full bg-skeleton-you transition-all duration-200" style={{ width: `${holdPct}%` }} />
            </div>
          </section>

          {/* Side panel (desktop) / tips card (mobile) */}
          <aside className="px-5 pt-5 md:p-0">
            <div className="card p-5">
              <div className="flex md:block items-center gap-4">
                <PoseThumb
                  slug={slug || ''}
                  className="size-16 md:size-auto md:w-full md:aspect-[4/3] rounded-xl shrink-0"
                />
                <div className="md:mt-4 min-w-0">
                  <p className="caption eyebrow">Target pose</p>
                  <p className="section-title truncate">{name}</p>
                  {slug && <p className="caption">{poseLevel(slug)}</p>}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-surface p-3">
                  <p className="caption eyebrow">{holdLabel}</p>
                  <p className="text-xl font-semibold tabular-nums">{holdPct}%</p>
                </div>
                <div className="rounded-xl bg-surface p-3">
                  <p className="caption eyebrow">Match</p>
                  <p className={`text-xl font-semibold tabular-nums ${matched ? 'text-success' : ''}`}>
                    {matchPct !== null ? `${matchPct}%` : '—'}
                  </p>
                </div>
              </div>

              {steps && steps.total > 1 && (
                <div className="mt-4 flex items-center gap-1.5" aria-label={`Pose ${Math.min(steps.current + 1, steps.total)} of ${steps.total}`}>
                  {Array.from({ length: steps.total }).map((_, i) => (
                    <span
                      key={i}
                      className={`h-1.5 flex-1 rounded-full ${i < steps.current ? 'bg-success' : 'bg-surface-2'}`}
                    />
                  ))}
                </div>
              )}

              {/* Status on mobile (desktop shows it under the title) */}
              {status && <p className="md:hidden caption mt-4">{status}</p>}

              <h2 className="mt-5 text-[15px] font-semibold">Tips</h2>
              <ol className="mt-2 space-y-2.5">
                {feedback && (
                  <li className="flex gap-3 text-[15px] text-danger">
                    <span className="size-6 shrink-0 rounded-full bg-danger/10 text-[12px] font-semibold flex items-center justify-center">!</span>
                    <span className="pt-0.5">{feedback}</span>
                  </li>
                )}
                {GENERAL_TIPS.map((t, i) => (
                  <li key={t} className="flex gap-3 text-[15px] text-text-muted">
                    <span className="size-6 shrink-0 rounded-full bg-surface text-text text-[12px] font-semibold flex items-center justify-center">
                      {i + 1}
                    </span>
                    <span className="pt-0.5">{t}</span>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </div>

      {/* Pass / complete overlay */}
      {phase !== 'live' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-5">
          <div className="w-full max-w-sm card p-6 md:p-8 text-center shadow-sm animate-fade-up">
            <span className="mx-auto size-14 rounded-full bg-success/10 text-success flex items-center justify-center">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m5 12.5 4.5 4.5L19 7.5" />
              </svg>
            </span>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight">{passedTitle}</h2>
            <p className="caption mt-1 !text-[15px]">
              {phase === 'passed' ? passedSubtitle : completeSubtitle}
            </p>
            {matchPct !== null && (
              <p className="mt-4">
                <span className="text-4xl font-semibold tracking-tight tabular-nums">{matchPct}</span>
                <span className="text-text-muted font-medium"> % match</span>
              </p>
            )}
            {phase === 'buttons' ? (
              <div className="mt-6 flex flex-col gap-2.5">
                {primaryAction && (
                  <a href={primaryAction.href} className="btn btn-primary w-full">
                    {primaryAction.label}
                  </a>
                )}
                {secondaryAction && (
                  <a href={secondaryAction.href} className="btn btn-secondary !h-12 w-full">
                    {secondaryAction.label}
                  </a>
                )}
              </div>
            ) : (
              <div className="mt-6 h-[6.25rem] flex items-center justify-center" aria-hidden="true">
                <span className="size-6 rounded-full border-2 border-surface-2 border-t-text animate-spin" />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
