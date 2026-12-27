/**
 * Yankee Furniture — The Desk · Activity Strip
 * The taste skill's `activity-strip` move: one complete operating record —
 * subject, event, time — held in a narrow band at the foot of the desk,
 * advancing on its own with a pause control. New records (order advanced,
 * enquiry replied, settings saved) are prepended live.
 */

import { ACTIVITY_RECORDS } from '@data/admin-data.js';
import { prefersReducedMotion } from '@utils/device.js';

const ROTATE_MS = 4200;

export function createActivityStrip(mountEl) {
  const records = [...ACTIVITY_RECORDS];
  let cursor = 0;
  let timerId = null;
  let paused = false;
  let destroyed = false;

  mountEl.innerHTML = `
    <div class="yf-strip" role="region" aria-label="Desk activity">
      <span class="yf-strip__label">Activity</span>
      <p class="yf-strip__record" aria-live="off">
        <span class="yf-strip__subject" data-strip-subject></span>
        <span class="yf-strip__event" data-strip-event></span>
        <span class="yf-strip__time" data-strip-time></span>
      </p>
      <button type="button" class="yf-strip__pause" data-strip-pause aria-pressed="false" aria-label="Pause the activity strip">
        <i class="ri-pause-line" aria-hidden="true"></i>
      </button>
    </div>`;

  const subjectEl = mountEl.querySelector('[data-strip-subject]');
  const eventEl = mountEl.querySelector('[data-strip-event]');
  const timeEl = mountEl.querySelector('[data-strip-time]');
  const pauseBtn = mountEl.querySelector('[data-strip-pause]');

  function paint(record) {
    subjectEl.textContent = record.subject;
    eventEl.textContent = record.event;
    timeEl.textContent = record.time;
  }

  function step() {
    if (destroyed || paused) return;
    cursor = (cursor + 1) % records.length;
    const record = records[cursor];
    if (prefersReducedMotion()) {
      paint(record);
      return;
    }
    // Small cross-fade so the record turns like a page.
    subjectEl.parentElement.animate(
      [
        { opacity: 0, transform: 'translateY(4px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
    paint(record);
  }

  function start() {
    stop();
    if (!prefersReducedMotion()) {
      timerId = window.setInterval(step, ROTATE_MS);
    }
  }

  function stop() {
    if (timerId) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function setPaused(next) {
    paused = next;
    pauseBtn.setAttribute('aria-pressed', String(paused));
    pauseBtn.setAttribute('aria-label', paused ? 'Resume the activity strip' : 'Pause the activity strip');
    pauseBtn.querySelector('i').className = paused ? 'ri-play-line' : 'ri-pause-line';
    if (paused) stop();
    else start();
  }

  pauseBtn.addEventListener('click', () => setPaused(!paused));

  mountEl.addEventListener('pointerenter', () => {
    if (!paused) stop();
  });
  mountEl.addEventListener('pointerleave', () => {
    if (!paused) start();
  });
  mountEl.addEventListener('focusin', () => {
    if (!paused) stop();
  });
  mountEl.addEventListener('focusout', () => {
    if (!paused) start();
  });

  paint(records[0]);
  start();

  return {
    /** Prepend a live record and show it at once. */
    prepend(record) {
      if (!record) return;
      records.unshift(record);
      cursor = 0;
      paint(record);
      if (!paused) start();
    },
    destroy() {
      destroyed = true;
      stop();
    },
  };
}
