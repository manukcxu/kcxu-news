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

// 9. Frameless Top-News Video + Rotating KCXU Mandala Topic Navigator (5 Topics × 5 Languages)
function initOrbitalWheel() {
  const stage = document.querySelector<HTMLElement>('[data-orbital-stage]');
  if (!stage) return;

  const pauseBtn = stage.querySelector<HTMLButtonElement>('[data-orbit-pause-btn]');
  const pauseLabel = stage.querySelector<HTMLElement>('[data-orbit-pause-label]');
  const bgVideo = stage.querySelector<HTMLVideoElement>('[data-mandala-bg-video]');
  const dropdowns = Array.from(stage.querySelectorAll<HTMLDetailsElement>('[data-orbit-dropdown]'));

  const wheel = stage.querySelector<HTMLElement>('[data-mandala-wheel]');
  const pointer = stage.querySelector<SVGGElement>('[data-mandala-pointer]');
  const nodes = Array.from(stage.querySelectorAll<HTMLAnchorElement>('[data-mandala-node]'));
  const spotlight = stage.querySelector<HTMLElement>('[data-mandala-spotlight]');
  const spotlightName = stage.querySelector<HTMLElement>('[data-spotlight-name]');
  const spotlightSubtitle = stage.querySelector<HTMLElement>('[data-spotlight-subtitle]');
  const spotlightCount = stage.querySelector<HTMLElement>('[data-spotlight-count]');
  const spotlightLink = stage.querySelector<HTMLAnchorElement>('[data-spotlight-link]');
  const spotlightCta = stage.querySelector<HTMLElement>('[data-spotlight-cta]');
  const spotlightLangLinks = Array.from(
    stage.querySelectorAll<HTMLAnchorElement>('[data-spotlight-lang]')
  );
  const stepButtons = Array.from(stage.querySelectorAll<HTMLButtonElement>('[data-mandala-step]'));

  interface MandalaLangEntry {
    href: string;
    name: string;
    nativeName: string;
    shortLabel: string;
    hreflang: string;
  }

  interface MandalaTopicItem {
    slug: string;
    angleDeg: number;
    accent: string;
    glow: string;
    name: string;
    subtitle: string;
    countLabel: string;
    href: string;
    ctaLabel: string;
    langs: Record<string, MandalaLangEntry>;
  }

  let topics: MandalaTopicItem[] = [];
  try {
    const parsed = JSON.parse(stage.dataset.mandalaTopics || '[]');
    if (Array.isArray(parsed)) topics = parsed;
  } catch {}

  let isPaused = prefersReducedMotion;
  let isInteracting = false;
  let activeIndex = 0;
  let pointerRotation = 0;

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
      const playText = pauseBtn?.dataset.labelPlay || 'Play motion';
      const pauseText = pauseBtn?.dataset.labelPause || 'Pause motion';
      pauseLabel.textContent = isPaused ? playText : pauseText;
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

  const setActiveTopic = (nextIndex: number, stepForward = false) => {
    if (topics.length === 0) return;
    const count = topics.length;
    const normalized = ((nextIndex % count) + count) % count;
    const item = topics[normalized];
    if (!item) return;

    if (stepForward) {
      pointerRotation += 360 / count;
    } else {
      const currentMod = ((pointerRotation % 360) + 360) % 360;
      let delta = item.angleDeg - currentMod;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      pointerRotation += delta;
    }

    activeIndex = normalized;

    if (wheel) {
      wheel.style.setProperty('--mandala-accent', item.accent);
      wheel.style.setProperty('--mandala-glow', item.glow);
    }

    if (pointer) {
      pointer.style.transform = `rotate(${pointerRotation}deg)`;
    }

    for (let i = 0; i < nodes.length; i += 1) {
      nodes[i].dataset.mandalaActive = i === activeIndex ? 'true' : 'false';
    }

    if (spotlight) {
      spotlight.style.setProperty('--mandala-accent', item.accent);
    }
    if (spotlightName) spotlightName.textContent = item.name;
    if (spotlightSubtitle) spotlightSubtitle.textContent = item.subtitle;
    if (spotlightCount) spotlightCount.textContent = item.countLabel;
    if (spotlightLink) spotlightLink.href = item.href;
    if (spotlightCta) spotlightCta.textContent = item.ctaLabel;

    for (const link of spotlightLangLinks) {
      const code = link.dataset.spotlightLang;
      if (!code || !item.langs[code]) continue;
      const entry = item.langs[code];
      link.href = entry.href;
      const nameEl = link.querySelector<HTMLElement>('[data-spotlight-lang-name]');
      if (nameEl) nameEl.textContent = entry.name;
    }

    for (let i = 0; i < stepButtons.length; i += 1) {
      stepButtons[i].setAttribute('aria-pressed', i === activeIndex ? 'true' : 'false');
    }
  };

  // Pause auto-cycling while pointer or keyboard focus is inside the mandala or spotlight bar
  const interactiveZones = [wheel, spotlight].filter(Boolean) as HTMLElement[];
  for (const zone of interactiveZones) {
    zone.addEventListener('mouseenter', () => {
      isInteracting = true;
    });
    zone.addEventListener('mouseleave', () => {
      isInteracting = false;
    });
    zone.addEventListener('focusin', () => {
      isInteracting = true;
    });
    zone.addEventListener('focusout', () => {
      isInteracting = false;
    });
  }

  for (let i = 0; i < nodes.length; i += 1) {
    const node = nodes[i];
    node.addEventListener('mouseenter', () => setActiveTopic(i, false));
    node.addEventListener('focus', () => setActiveTopic(i, false));
  }

  for (let i = 0; i < stepButtons.length; i += 1) {
    stepButtons[i].addEventListener('click', () => setActiveTopic(i, false));
  }

  // Subtle topic-highlight rotation every 3.5s (stopped completely under prefers-reduced-motion)
  if (topics.length > 1 && !prefersReducedMotion) {
    window.setInterval(() => {
      if (isPaused || isInteracting || dropdowns.some((d) => d.open)) return;
      setActiveTopic(activeIndex + 1, true);
    }, 3500);
  }
}

// 10. Persist explicit language selections across pages, navigation, and reloads
function initLanguagePersistence() {
  const VALID_LANGS = new Set(['en', 'es', 'vi', 'zh', 'tl']);
  const saveLang = (code: string) => {
    if (!VALID_LANGS.has(code)) return;
    try {
      localStorage.setItem('kcxu-lang', code);
    } catch {}
    try {
      document.cookie = `kcxu_lang=${code}; Path=/; Max-Age=31536000; SameSite=Lax`;
    } catch {}
  };

  // If the visitor lands directly on a localized route (/es/, /vi/, /zh/, /tl/),
  // remember that language so every subsequent page stays in that language.
  const htmlLang = (document.documentElement.lang || '').toLowerCase().slice(0, 2);
  if (htmlLang === 'es' || htmlLang === 'vi' || htmlLang === 'zh' || htmlLang === 'tl') {
    saveLang(htmlLang);
  }

  document.addEventListener('click', (e) => {
    const target = e.target as Element | null;
    const link = target?.closest<HTMLElement>('[data-lang-select]');
    if (!link) return;
    const code = link.dataset.langSelect;
    if (code) saveLang(code);
  });
}

// 10b. Daily Spoken-Language Audio Dropdown (Front Page & Podcast Page)
function initDailyAudioDropdown() {
  const widgets = Array.from(document.querySelectorAll<HTMLElement>('[data-daily-audio-widget]'));
  for (const widget of widgets) {
    const select = widget.querySelector<HTMLSelectElement>('[data-daily-audio-select]');
    const panels = Array.from(widget.querySelectorAll<HTMLElement>('[data-daily-audio-panel]'));
    if (!select || panels.length === 0) continue;

    const showLang = (code: string) => {
      for (const panel of panels) {
        const isMatch = panel.dataset.dailyAudioPanel === code;
        if (!isMatch) {
          const audio = panel.querySelector<HTMLAudioElement>('audio');
          if (audio && !audio.paused) audio.pause();
        }
        panel.hidden = !isMatch;
      }
    };

    select.addEventListener('change', () => {
      showLang(select.value);
      const newsletterLang = document.querySelector<HTMLSelectElement>('[data-newsletter-lang]');
      if (newsletterLang && newsletterLang.value !== select.value) {
        newsletterLang.value = select.value;
      }
    });
  }
}

// 11. Accessible header popover menus (only one open at a time; close on outside click or Escape)
function initHeaderMenus() {
  const menus = Array.from(document.querySelectorAll<HTMLDetailsElement>('[data-header-menu]'));
  if (menus.length === 0) return;

  for (const menu of menus) {
    menu.addEventListener('toggle', () => {
      if (!menu.open) return;
      for (const other of menus) {
        if (other !== menu && other.open) other.open = false;
      }
    });
  }

  document.addEventListener('click', (e) => {
    const target = e.target as Node | null;
    if (!target) return;
    for (const menu of menus) {
      if (menu.open && !menu.contains(target)) menu.open = false;
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    for (const menu of menus) {
      if (menu.open) {
        menu.open = false;
        menu.querySelector<HTMLElement>('summary')?.focus();
      }
    }
  });
}

function initAll() {
  initLanguagePersistence();
  initDailyAudioDropdown();
  initHeaderMenus();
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
