/**
 * Yankee Furniture — Completed Projects S2: The Screening Room (Light Paper)
 * Dedicated architectural video theatre on warm gallery paper (#f7f3ee):
 * widescreen player with custom play/pause, mute/unmute, timeline scrubber,
 * fullscreen cinema modal launch, and interactive side reel playlist.
 */

import { createElement, on } from '@utils/dom.js';
import { PROJECT_FILMS } from '@data/projects.js';
import { getCinemaModal } from '@components/shared/cinema-modal.js';
import { gsap } from '@animations/gsap-config.js';

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Mounts Section 2 (The Screening Room).
 * @param {HTMLElement} parent
 * @returns {() => void}
 */
export function mountScreeningRoom(parent) {
  const offs = [];
  const modal = getCinemaModal();
  let activeIdx = 0;

  const first = PROJECT_FILMS[0];

  const videoEl = createElement('video', {
    class: 'yfr-screen__video',
    src: first.src,
    poster: first.poster,
    muted: 'true',
    playsinline: 'true',
    loop: 'true',
    preload: 'metadata',
  });
  videoEl.muted = true;

  const playIcon = createElement('i', { class: 'ri-play-fill', 'aria-hidden': 'true' });
  const playBtn = createElement(
    'button',
    { type: 'button', class: 'yfr-screen__icon-btn', 'aria-label': 'Play or pause film' },
    [playIcon]
  );

  const muteIcon = createElement('i', { class: 'ri-volume-mute-line', 'aria-hidden': 'true' });
  const muteBtn = createElement(
    'button',
    { type: 'button', class: 'yfr-screen__icon-btn', 'aria-label': 'Mute or unmute film' },
    [muteIcon]
  );

  const expandBtn = createElement(
    'button',
    { type: 'button', class: 'yfr-screen__icon-btn', 'aria-label': 'Open fullscreen screening' },
    [createElement('i', { class: 'ri-fullscreen-line', 'aria-hidden': 'true' })]
  );

  const centerPlayOverlay = createElement(
    'button',
    {
      type: 'button',
      class: 'yfr-screen__bigplay',
      'aria-label': `Play ${first.title}`,
    },
    [
      createElement('span', { class: 'yfr-screen__bigplay-ring' }, [
        createElement('i', { class: 'ri-play-fill', 'aria-hidden': 'true' }),
      ]),
    ]
  );

  const timeEl = createElement('span', { class: 'yfr-screen__time' }, [`00:00 / ${first.duration}`]);
  const scrubInput = createElement('input', {
    type: 'range',
    class: 'yfr-screen__scrub',
    min: '0',
    max: '100',
    value: '0',
    step: '0.1',
    'aria-label': 'Seek video position',
  });

  const activeMetaEl = createElement('p', { class: 'yfr-screen__meta' }, [
    `${first.index} · ${first.format} · ${first.location}`,
  ]);
  const activeTitleEl = createElement('h3', { class: 'yfr-screen__title' }, [first.title]);
  const activeSummaryEl = createElement('p', { class: 'yfr-screen__summary' }, [first.summary]);

  const playerBox = createElement('div', { class: 'yfr-screen__player' }, [
    createElement('div', { class: 'yfr-screen__viewport' }, [videoEl, centerPlayOverlay]),
    createElement('div', { class: 'yfr-screen__controls' }, [
      playBtn,
      scrubInput,
      timeEl,
      muteBtn,
      expandBtn,
    ]),
    createElement('div', { class: 'yfr-screen__caption' }, [
      activeMetaEl,
      activeTitleEl,
      activeSummaryEl,
    ]),
  ]);

  const reelButtons = PROJECT_FILMS.map((film, idx) =>
    createElement(
      'button',
      {
        type: 'button',
        class: `yfr-reel-item${idx === 0 ? ' is-active' : ''}`,
        'data-film-index': String(idx),
        'aria-pressed': String(idx === 0),
      },
      [
        createElement('div', { class: 'yfr-reel-item__thumb' }, [
          createElement('img', {
            src: film.poster,
            alt: film.title,
            class: 'yfr-reel-item__img',
            loading: 'lazy',
            decoding: 'async',
          }),
          createElement('span', { class: 'yfr-reel-item__dur' }, [film.duration]),
        ]),
        createElement('div', { class: 'yfr-reel-item__body' }, [
          createElement('span', { class: 'yfr-reel-item__index' }, [film.index]),
          createElement('strong', { class: 'yfr-reel-item__title' }, [film.title]),
          createElement('span', { class: 'yfr-reel-item__project' }, [film.project]),
        ]),
      ]
    )
  );

  const section = createElement(
    'section',
    {
      class: 'yf-room yf-room--light yfr-screen',
      id: 'screening-room',
      'aria-label': 'Architectural screening room',
    },
    [
      createElement('div', { class: 'container-shell' }, [
        createElement('div', { class: 'yfr-screen__head' }, [
          createElement('div', {}, [
            createElement('p', { class: 'yfr-kicker yfr-kicker--dark' }, ['Screening Room · 03 Motion Studies']),
            createElement('h2', { class: 'yfr-heading yfr-heading--dark' }, [
              'Walk the rooms in motion.',
            ]),
          ]),
          createElement('p', { class: 'yfr-screen__intro' }, [
            'Photographs freeze proportion. Film reveals how natural daylight retreats, how walkways breathe, and how brass warms at dusk.',
          ]),
        ]),
        createElement('div', { class: 'yfr-screen__layout' }, [
          playerBox,
          createElement('aside', { class: 'yfr-screen__playlist', 'aria-label': 'Select film reel' }, [
            createElement('p', { class: 'yfr-screen__playlist-label' }, ['Select a reel']),
            createElement('div', { class: 'yfr-screen__playlist-list' }, reelButtons),
          ]),
        ]),
      ]),
    ]
  );

  parent.appendChild(section);

  const syncPlayState = () => {
    const paused = videoEl.paused;
    playIcon.className = paused ? 'ri-play-fill' : 'ri-pause-fill';
    centerPlayOverlay.classList.toggle('is-hidden', !paused);
  };

  const togglePlay = () => {
    if (videoEl.paused) {
      videoEl.play().catch(() => {});
    } else {
      videoEl.pause();
    }
  };

  const selectFilm = (idx, autoPlay = true) => {
    if (idx === activeIdx && !autoPlay) return;
    const film = PROJECT_FILMS[idx];
    if (!film) return;
    activeIdx = idx;

    reelButtons.forEach((btn, bIdx) => {
      const active = bIdx === idx;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    activeMetaEl.textContent = `${film.index} · ${film.format} · ${film.location}`;
    activeTitleEl.textContent = film.title;
    activeSummaryEl.textContent = film.summary;
    centerPlayOverlay.setAttribute('aria-label', `Play ${film.title}`);
    scrubInput.value = '0';
    timeEl.textContent = `00:00 / ${film.duration}`;

    videoEl.setAttribute('poster', film.poster);
    if (videoEl.getAttribute('src') !== film.src) {
      videoEl.setAttribute('src', film.src);
      videoEl.load();
    }

    const seekAndPlay = () => {
      try {
        if (film.startTime > 0 && videoEl.duration && film.startTime < videoEl.duration - 1) {
          videoEl.currentTime = film.startTime;
        } else {
          videoEl.currentTime = 0;
        }
      } catch {
        /* ignore */
      }
      if (autoPlay) videoEl.play().catch(() => {});
      syncPlayState();
    };

    if (videoEl.readyState >= 1) {
      seekAndPlay();
    } else {
      videoEl.addEventListener('loadedmetadata', seekAndPlay, { once: true });
    }
  };

  offs.push(
    on(playBtn, 'click', togglePlay),
    on(centerPlayOverlay, 'click', togglePlay),
    on(videoEl, 'click', togglePlay),
    on(videoEl, 'play', syncPlayState),
    on(videoEl, 'pause', syncPlayState),
    on(videoEl, 'timeupdate', () => {
      const dur = videoEl.duration || 0;
      if (dur > 0) {
        scrubInput.value = String((videoEl.currentTime / dur) * 100);
        timeEl.textContent = `${formatTime(videoEl.currentTime)} / ${formatTime(dur)}`;
      }
    }),
    on(scrubInput, 'input', () => {
      const dur = videoEl.duration || 0;
      if (dur > 0) {
        videoEl.currentTime = (Number(scrubInput.value) / 100) * dur;
      }
    }),
    on(muteBtn, 'click', () => {
      videoEl.muted = !videoEl.muted;
      muteIcon.className = videoEl.muted ? 'ri-volume-mute-line' : 'ri-volume-up-line';
    }),
    on(expandBtn, 'click', () => {
      const film = PROJECT_FILMS[activeIdx];
      videoEl.pause();
      modal.open(
        {
          src: film.src,
          poster: film.poster,
          title: film.title,
          meta: `${film.index} · ${film.project} · ${film.location}`,
          note: film.summary,
          startTime: videoEl.currentTime || film.startTime,
        },
        expandBtn
      );
    })
  );

  reelButtons.forEach((btn, idx) => {
    offs.push(on(btn, 'click', () => selectFilm(idx, true)));
  });

  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.from(playerBox, {
      autoAlpha: 0,
      y: 28,
      duration: 0.85,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: section,
        start: 'top 76%',
        once: true,
      },
    });
    gsap.from(reelButtons, {
      autoAlpha: 0,
      x: 22,
      duration: 0.65,
      stagger: 0.08,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: section,
        start: 'top 72%',
        once: true,
      },
    });
  });

  return () => {
    videoEl.pause();
    offs.forEach((fn) => fn());
    mm.revert();
  };
}
