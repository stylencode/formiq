'use client';

import React, { useMemo, useState } from 'react';
import PoseThumb from './PoseThumb';
import { LEVELS, poseLevel, poseName } from './poses';

/**
 * Presentational pose grid. Navigation stays in the page: `onSelect(slug)`.
 */
export default function PosePicker({ title, subtitle, options, onSelect, onBack }) {
  const levelsPresent = useMemo(
    () => LEVELS.filter((l) => options.some((o) => poseLevel(o) === l)),
    [options]
  );
  const tabs = levelsPresent.length > 1 ? ['All', ...levelsPresent] : [];
  const [tab, setTab] = useState('All');
  const visible = tab === 'All' ? options : options.filter((o) => poseLevel(o) === tab);

  return (
    <div className="mx-auto max-w-6xl px-5 md:px-8 py-6 md:py-12">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="btn btn-ghost -ml-3 px-3 mb-2 text-sm"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
          Back
        </button>
      )}

      <h1 className="page-title">{title}</h1>
      <p className="caption mt-2 !text-[15px]">
        {options.length} {options.length === 1 ? 'pose' : 'poses'}
        {subtitle ? ` · ${subtitle}` : ''}
      </p>

      {tabs.length > 0 && (
        <div
          role="tablist"
          aria-label="Level"
          className="mt-6 inline-flex max-w-full overflow-x-auto rounded-xl bg-surface p-1 gap-1"
        >
          {tabs.map((t) => (
            <button
              key={t}
              role="tab"
              type="button"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`h-10 px-4 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                tab === t ? 'bg-bg text-text shadow-sm' : 'text-text-muted hover:text-text'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      <ul className="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5">
        {visible.map((slug) => (
          <li key={slug}>
            <button
              type="button"
              onClick={() => onSelect(slug)}
              className="group w-full text-left card p-2.5 md:p-3 hover:border-text-muted/40 hover:shadow-sm transition focus-visible:outline-2 focus-visible:outline-primary"
            >
              <PoseThumb slug={slug} className="aspect-[4/3] rounded-xl" />
              <div className="px-1 pt-3 pb-1">
                <span className="block font-semibold leading-snug truncate">{poseName(slug)}</span>
                <span className="caption">{poseLevel(slug)}</span>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
