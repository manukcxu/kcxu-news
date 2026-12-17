// Progressive-enhancement motion, broadcast player controls, and Radio.co now-playing status.
// Every page, story, and live radio player works without JavaScript.

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 1. Passive scroll progress fallback when CSS animation-timeline: scroll() is unsupported
function initScrollProgress() {
  if (prefersReducedMotion) return;
  const supportsTimeline =
    typeof CSS !== 'undefined' && CSS.supports && CSS.supports('animation-timeline: scroll()');
  if (supportsTimeline) return;

  let rafId = 0;
  const update = () => {
    rafId = 0;
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    doc.style.setProperty('--scroll-progress', ratio.toFixed(4));
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    },
    { passive: true }
  );
  update();
}

// 2. Calm scroll-triggered settle ONLY when native CSS view() timeline is unsupported
function initScrollReveals() {
  if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') return;
  if (typeof CSS !== 'undefined' && CSS.supports && CSS.supports('animation-timeline: view()')) {
    return;
  }

  const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  if (nodes.length === 0) return;

  const viewportHeight = window.innerHeight || 800;
  const belowFold: HTMLElement[] = [];

  for (const el of nodes) {
    const rect = el.getBoundingClientRect();
    if (rect.top > viewportHeight * 0.96) {
      el.classList.add('reveal-pending');
      belowFold.push(el);
    }
  }

  if (belowFold.length === 0) return;

  const reveal = (el: HTMLElement) => {
    el.classList.remove('reveal-pending');
    el.classList.add('reveal-visible');
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          reveal(entry.target as HTMLElement);
          observer.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -4% 0px', threshold: 0.01 }
  );

  for (const el of belowFold) {
    observer.observe(el);
  }
}

// 3. Scroll-spy highlighting on the front-page Edition Rundown rail
function initTierScrollSpy() {
  const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-tier-band]'));
  const railLinks = Array.from(document.querySelectorAll<HTMLElement>('[data-rundown-tier]'));
  if (sections.length === 0 || railLinks.length === 0 || typeof IntersectionObserver === 'undefined') {
    return;
  }

  const setActive = (tier: string) => {
    for (const item of railLinks) {
      item.dataset.active = item.dataset.rundownTier === tier ? 'true' : 'false';
    }
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]) {
        const tier = (visible[0].target as HTMLElement).dataset.tierBand;
        if (tier) setActive(tier);
      }
    },
    { rootMargin: '-18% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
  );

  for (const sec of sections) observer.observe(sec);
}

// 4. Interactive cue seeking & live caption highlight for Daily Video Briefing player
function initBriefingPlayer() {
  const video = document.querySelector<HTMLVideoElement>('[data-briefing-video]');
  if (!video) return;

  const seekButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-seek]'));
  for (const btn of seekButtons) {
    btn.addEventListener('click', () => {
      const target = Number(btn.dataset.seek);
      if (!Number.isNaN(target)) {
        video.currentTime = target;
        video.play().catch(() => {});
      }
    });
  }

  const cueRows = Array.from(document.querySelectorAll<HTMLElement>('[data-cue-start]'));
  if (cueRows.length === 0) return;

  video.addEventListener('timeupdate', () => {
    const t = video.currentTime;
    for (const row of cueRows) {
      const start = Number(row.dataset.cueStart);
      const end = Number(row.dataset.cueEnd);
      const isActive = t >= start && t <= end;
      row.dataset.cueActive = isActive ? 'true' : 'false';
    }
  });
}

// 5. Radio.co live now-playing status line (text-only, hidden if request fails, never autoplay)
function initRadioNowPlaying() {
  const container = document.querySelector<HTMLElement>('[data-radio-status-url]');
  if (!container) return;
  const statusUrl = container.dataset.radioStatusUrl;
  if (!statusUrl || !statusUrl.startsWith('https://')) return;

  const statusTextEl = container.querySelector<HTMLElement>('[data-radio-status-text]');
  const trackTextEl = container.querySelector<HTMLElement>('[data-radio-track-text]');
  if (!statusTextEl || !trackTextEl) return;

  const loadStatus = async () => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      container.hidden = true;
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(statusUrl, {
        method: 'GET',
        mode: 'cors',
        cache: 'no-store',
        signal: controller.signal,
      });
      if (!res.ok) {
        container.hidden = true;
        return;
      }
      const data = await res.json();
      const status = typeof data?.status === 'string' ? data.status.trim() : '';
      const sourceType =
        typeof data?.source?.type === 'string' ? data.source.type.trim() : '';
      const trackTitle =
        typeof data?.current_track?.title === 'string'
          ? data.current_track.title.trim()
          : '';

      if (!status && !trackTitle) {
        container.hidden = true;
        return;
      }

      const statusParts = [status, sourceType].filter(Boolean);
      statusTextEl.textContent = statusParts.join(' · ');
      trackTextEl.textContent = trackTitle;
      container.hidden = false;
    } catch {
      container.hidden = true;
    } finally {
      window.clearTimeout(timer);
    }
  };

  loadStatus();
}

// 6. Low-vision text size, high-contrast, and plain-language controls (WCAG 2.2 AA)
function initAccessibilityControls() {
  const root = document.documentElement;
  const statusEl = document.querySelector<HTMLElement>('[data-a11y-status]');
  const sizeButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-text-size-btn]'));
  const contrastBtn = document.querySelector<HTMLButtonElement>('[data-contrast-toggle]');
  const plainBtn = document.querySelector<HTMLButtonElement>('[data-plain-toggle]');

  const announce = (msg: string) => {
    if (!statusEl || !msg) return;
    statusEl.textContent = '';
    window.requestAnimationFrame(() => {
      statusEl.textContent = msg;
    });
  };

  const syncSizeButtons = (activeSize: string) => {
    for (const btn of sizeButtons) {
      btn.setAttribute('aria-pressed', btn.dataset.textSizeBtn === activeSize ? 'true' : 'false');
    }
  };

  const currentSize = root.dataset.textSize || 'normal';
  syncSizeButtons(currentSize);

  for (const btn of sizeButtons) {
    btn.addEventListener('click', () => {
      const next = btn.dataset.textSizeBtn || 'normal';
      if (next === 'normal') {
        delete root.dataset.textSize;
      } else {
        root.dataset.textSize = next;
      }
      try {
        localStorage.setItem('kcxu-text-size', next);
      } catch {}
      syncSizeButtons(next);
      const tpl = statusEl?.dataset.sizeTemplate || 'Text size set to {label}.';
      announce(tpl.replace('{label}', btn.dataset.label || next));
    });
  }

  if (contrastBtn) {
    const syncContrast = () => {
      const isHigh = root.dataset.contrast === 'high';
      contrastBtn.setAttribute('aria-pressed', isHigh ? 'true' : 'false');
    };
    syncContrast();
    contrastBtn.addEventListener('click', () => {
      const nextHigh = root.dataset.contrast !== 'high';
      root.dataset.contrast = nextHigh ? 'high' : 'normal';
      try {
        localStorage.setItem('kcxu-contrast', nextHigh ? 'high' : 'normal');
      } catch {}
      syncContrast();
      announce(nextHigh ? contrastBtn.dataset.msgOn || '' : contrastBtn.dataset.msgOff || '');
    });
  }

  if (plainBtn) {
    const syncPlain = () => {
      const isPlain = root.dataset.reading === 'plain';
      plainBtn.setAttribute('aria-pressed', isPlain ? 'true' : 'false');
    };
    syncPlain();
    plainBtn.addEventListener('click', () => {
      const nextPlain = root.dataset.reading !== 'plain';
      if (nextPlain) {
        root.dataset.reading = 'plain';
      } else {
        delete root.dataset.reading;
      }
      try {
        localStorage.setItem('kcxu-reading', nextPlain ? 'plain' : 'standard');
      } catch {}
      syncPlain();
      announce(nextPlain ? plainBtn.dataset.msgOn || '' : plainBtn.dataset.msgOff || '');
    });
  }
}

// 7. Interactive transcript timestamp seek buttons for Podcast episodes
function initPodcastTranscriptSeek() {
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-audio-seek]'));
  for (const btn of buttons) {
    btn.addEventListener('click', () => {
      const audioId = btn.dataset.audioTarget;
      const targetSec = Number(btn.dataset.audioSeek);
      if (!audioId || Number.isNaN(targetSec)) return;
      const audio = document.getElementById(audioId) as HTMLAudioElement | null;
      if (!audio) return;
      audio.currentTime = targetSec;
      audio.play().catch(() => {});
    });
  }
}

// 8. Weather Desk interactive °F/°C switcher & accessible tier tabs
function initWeatherControls() {
  const root = document.documentElement;
  const unitButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-temp-unit-btn]')
  );

  const syncUnits = (unit: string) => {
    for (const btn of unitButtons) {
      btn.setAttribute('aria-pressed', btn.dataset.tempUnitBtn === unit ? 'true' : 'false');
    }
  };

  if (unitButtons.length > 0) {
    const initial = root.dataset.tempUnit === 'C' ? 'C' : 'F';
    syncUnits(initial);
    for (const btn of unitButtons) {
      btn.addEventListener('click', () => {
        const next = btn.dataset.tempUnitBtn === 'C' ? 'C' : 'F';
        if (next === 'C') {
          root.dataset.tempUnit = 'C';
        } else {
          delete root.dataset.tempUnit;
        }
        try {
          localStorage.setItem('kcxu-temp-unit', next);
        } catch {}
        syncUnits(next);
      });
    }
  }

  const widgets = Array.from(document.querySelectorAll<HTMLElement>('[data-weather-widget]'));
  for (const widget of widgets) {
    const tabs = Array.from(widget.querySelectorAll<HTMLButtonElement>('[data-wx-tab]'));
    const panels = Array.from(widget.querySelectorAll<HTMLElement>('[data-wx-panel]'));
    if (tabs.length === 0 || panels.length === 0) continue;

    const activate = (slug: string) => {
      for (const tab of tabs) {
        const isSelected = tab.dataset.wxTab === slug;
        tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
        tab.tabIndex = isSelected ? 0 : -1;
      }
      for (const panel of panels) {
        panel.hidden = panel.dataset.wxPanel !== slug;
      }
    };

    for (let i = 0; i < tabs.length; i += 1) {
      const tab = tabs[i];
      tab.addEventListener('click', () => {
        if (tab.dataset.wxTab) activate(tab.dataset.wxTab);
      });
      tab.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        const nextTab = tabs[(i + dir + tabs.length) % tabs.length];
        if (nextTab?.dataset.wxTab) {
          activate(nextTab.dataset.wxTab);
          nextTab.focus();
        }
      });
    }
  }
}

// 9. Frameless Top-News Video + Mandala: Organic zooming circular orbits, topic-logo morphing & Pause control
function initOrbitalWheel() {
  const stage = document.querySelector<HTMLElement>('[data-orbital-stage]');
  if (!stage) return;

  const pauseBtn = stage.querySelector<HTMLButtonElement>('[data-orbit-pause-btn]');
  const pauseLabel = stage.querySelector<HTMLElement>('[data-orbit-pause-label]');
  const bgVideo = stage.querySelector<HTMLVideoElement>('[data-mandala-bg-video]');
  const dropdowns = Array.from(stage.querySelectorAll<HTMLDetailsElement>('[data-orbit-dropdown]'));
  const langChips = Array.from(stage.querySelectorAll<HTMLElement>('[data-orbit-lang-chip]'));
  const catLabels = Array.from(stage.querySelectorAll<HTMLElement>('[data-orbit-cat-label]'));
  const activeLangBadge = stage.querySelector<HTMLElement>('[data-orbit-active-lang]');
  const centerTopicEl = stage.querySelector<HTMLElement>('[data-orbit-center-topic]');
  const nodes = Array.from(stage.querySelectorAll<HTMLElement>('[data-orbit-node]'));

  let isPaused = prefersReducedMotion;
  let hoveredNode: HTMLElement | null = null;

  const syncVideo = () => {
    if (!bgVideo) return;
    if (isPaused) {
      bgVideo.pause();
    } else {
      bgVideo.muted = true;
      bgVideo.play().catch(() => {});
    }
  };

  const syncPauseUi = () => {
    stage.dataset.orbitPaused = isPaused ? 'true' : 'false';
    if (pauseBtn) pauseBtn.setAttribute('aria-pressed', isPaused ? 'true' : 'false');
    if (pauseLabel) {
      pauseLabel.textContent = isPaused ? 'Play video & mandala' : 'Pause video & mandala';
    }
    syncVideo();
  };
  syncPauseUi();

  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      isPaused = !isPaused;
      syncPauseUi();
    });
  }

  for (const node of nodes) {
    node.addEventListener('mouseenter', () => {
      hoveredNode = node;
    });
    node.addEventListener('mouseleave', () => {
      if (hoveredNode === node) hoveredNode = null;
    });
    node.addEventListener('focusin', () => {
      hoveredNode = node;
    });
    node.addEventListener('focusout', () => {
      if (hoveredNode === node) hoveredNode = null;
    });
  }

  // Keep only one category language dropdown open at a time
  for (const dd of dropdowns) {
    dd.addEventListener('toggle', () => {
      if (!dd.open) return;
      for (const other of dropdowns) {
        if (other !== dd && other.open) other.open = false;
      }
    });
  }

  // Close open dropdown on outside click or Escape
  document.addEventListener('click', (e) => {
    const target = e.target as Node | null;
    if (!target) return;
    for (const dd of dropdowns) {
      if (dd.open && !dd.contains(target)) {
        dd.open = false;
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    for (const dd of dropdowns) {
      if (dd.open) dd.open = false;
    }
  });

  // 60fps organic wandering-circle + zooming in-and-out motion on desktop
  if (nodes.length > 0 && !prefersReducedMotion) {
    const configs = nodes.map((el) => ({
      el,
      rx: Number(el.dataset.rx || 215),
      ry: Number(el.dataset.ry || 190),
      speed: Number(el.dataset.speed || 0.22),
      phase: Number(el.dataset.phase || 0),
      wobbleR: Number(el.dataset.wobbleR || 28),
      wobbleFreq: Number(el.dataset.wobbleFreq || 0.65),
      zoomSpeed: Number(el.dataset.zoomSpeed || 0.85),
      zoomPhase: Number(el.dataset.zoomPhase || 0),
    }));

    let orbitTime = 0;
    let lastTs = performance.now();
    const animateOrbit = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const anyOpen = dropdowns.some((d) => d.open);
      if (!isPaused && !anyOpen && !hoveredNode && window.innerWidth >= 768) {
        orbitTime += dt;
        for (const c of configs) {
          const angle = c.phase + orbitTime * c.speed;
          const radialDrift = Math.sin(orbitTime * c.wobbleFreq + c.phase * 1.7) * c.wobbleR;
          const x = 320 + Math.cos(angle) * (c.rx + radialDrift);
          const y = 285 + Math.sin(angle) * (c.ry + radialDrift * 0.85);
          const zoom = 0.96 + Math.sin(orbitTime * c.zoomSpeed + c.zoomPhase) * 0.16;
          c.el.style.left = `${x.toFixed(1)}px`;
          c.el.style.top = `${y.toFixed(1)}px`;
          c.el.style.transform = `translate(-50%, -50%) scale(${zoom.toFixed(3)})`;
          c.el.style.zIndex = String(Math.round(zoom * 22));
        }
      }
      window.requestAnimationFrame(animateOrbit);
    };
    window.requestAnimationFrame(animateOrbit);
  }

  // Rotate languages AND morph topic logos inside every category medallion
  const langCycle = [
    { code: 'en', short: 'EN', native: 'English' },
    { code: 'es', short: 'ES', native: 'Español' },
    { code: 'vi', short: 'VI', native: 'Tiếng Việt' },
    { code: 'zh', short: '中文', native: '中文' },
    { code: 'tl', short: 'TL', native: 'Tagalog' },
  ];

  let tick = 0;
  window.setInterval(() => {
    if (isPaused || dropdowns.some((d) => d.open)) return;
    tick += 1;
    const active = langCycle[tick % langCycle.length];
    for (const chip of langChips) {
      chip.textContent = active.short;
    }
    for (const labelWrap of catLabels) {
      try {
        const map = JSON.parse(labelWrap.dataset.labels || '{}');
        const wordEl = labelWrap.querySelector<HTMLElement>('[data-orbit-cat-word]');
        if (wordEl && map[active.code]) {
          wordEl.textContent = map[active.code];
        }
      } catch {}
    }
    if (activeLangBadge) {
      activeLangBadge.textContent = `${active.short} · ${active.native}`;
    }

    // Morph each node's topic logo & label
    nodes.forEach((node, idx) => {
      try {
        const topics = JSON.parse(node.dataset.topics || '[]');
        if (!Array.isArray(topics) || topics.length === 0) return;
        const topic = topics[tick % topics.length];
        const pathEl = node.querySelector<SVGPathElement>('[data-orbit-topic-icon]');
        const topicNameEl = node.querySelector<HTMLElement>('[data-orbit-topic-name]');
        if (pathEl && topic.iconPath) pathEl.setAttribute('d', topic.iconPath);
        if (topicNameEl && topic.name) topicNameEl.textContent = topic.name;
        if (centerTopicEl && idx === tick % nodes.length && topic.name) {
          centerTopicEl.textContent = topic.name;
        }
      } catch {}
    });
  }, 2600);
}

function initAll() {
  initScrollProgress();
  initScrollReveals();
  initTierScrollSpy();
  initBriefingPlayer();
  initRadioNowPlaying();
  initAccessibilityControls();
  initPodcastTranscriptSeek();
  initWeatherControls();
  initOrbitalWheel();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAll);
} else {
  initAll();
}
