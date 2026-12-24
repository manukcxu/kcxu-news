export type Lang = 'en' | 'es' | 'vi' | 'zh' | 'tl';
export type NonEnglishLang = Exclude<Lang, 'en'>;

export const ALL_LANGS: Lang[] = ['en', 'es', 'vi', 'zh', 'tl'];
export const NON_ENGLISH_LANGS: NonEnglishLang[] = ['es', 'vi', 'zh', 'tl'];

export interface LangMeta {
  code: Lang;
  htmlLang: string;
  hreflang: string;
  shortLabel: string;
  nativeName: string;
  locale: string;
}

export const LANG_META: Record<Lang, LangMeta> = {
  en: {
    code: 'en',
    htmlLang: 'en',
    hreflang: 'en',
    shortLabel: 'EN',
    nativeName: 'English',
    locale: 'en-US',
  },
  es: {
    code: 'es',
    htmlLang: 'es',
    hreflang: 'es',
    shortLabel: 'ES',
    nativeName: 'Español',
    locale: 'es-US',
  },
  vi: {
    code: 'vi',
    htmlLang: 'vi',
    hreflang: 'vi',
    shortLabel: 'VI',
    nativeName: 'Tiếng Việt',
    locale: 'vi-VN',
  },
  zh: {
    code: 'zh',
    htmlLang: 'zh',
    hreflang: 'zh',
    shortLabel: '中文',
    nativeName: '中文',
    locale: 'zh-CN',
  },
  tl: {
    code: 'tl',
    htmlLang: 'tl',
    hreflang: 'tl',
    shortLabel: 'TL',
    nativeName: 'Tagalog',
    locale: 'fil-PH',
  },
};

/**
 * Builds the localized path for a canonical English pathSuffix (e.g. "/", "/local/", "/story/foo/").
 */
export function localizePath(lang: Lang, pathSuffix: string): string {
  const clean = pathSuffix.startsWith('/') ? pathSuffix : `/${pathSuffix}`;
  if (lang === 'en') return clean;
  if (clean === '/') return `/${lang}/`;
  return `/${lang}${clean}`;
}

export interface UiCopy {
  skipToContent: string;
  mastheadTagline: string;
  dailyEdition: string;
  updatedLabel: string;
  verifiedStoriesWord: string;
  listenLive: string;
  callIn: string;
  nav: {
    front: string;
    local: string;
    regional: string;
    state: string;
    national: string;
    global: string;
    standards: string;
    podcast: string;
    links: string;
    about: string;
    corrections: string;
  };
  sections: {
    local: { name: string; subtitle: string; description: string };
    regional: { name: string; subtitle: string; description: string };
    state: { name: string; subtitle: string; description: string };
    national: { name: string; subtitle: string; description: string };
    global: { name: string; subtitle: string; description: string };
  };
  machineTranslationNotice: string;
  viewEnglishOriginal: string;
  missingStoryTranslation: string;
  topDispatch: string;
  curatedStories: string;
  proofBadge: (publishers: number) => string;
  proofPercentBadge: string;
  approvalLabels: { twoDesk: string; preapproved: string };
  sourcesFirstLabel: string;
  jumpTo: string;
  leadPrefix: string;
  furtherFacts: (total: number) => string;
  allFactsLink: (total: number) => string;
  verifiedFactsHeading: (total: number) => string;
  factsSummaryNote: string;
  factsInEnglishNote: string;
  proofQuoteLabel: string;
  originalSources: string;
  readFullStory: string;
  editionRundown: string;
  watchDailyBriefing: string;
  allSectionCoverage: (name: string) => string;
  noStoriesInTier: (name: string) => string;
  emptyEditionTitle: string;
  emptyEditionBody: string;
  emptyEditionCta: string;
  emptyEditionPendingLabel: string;
  storyCount: (n: number) => string;
  factsCount: (n: number) => string;
  outletsCount: (n: number) => string;
  storyAudio: {
    listenSummary: string;
    listenPlain: string;
    downloadMp3: string;
    directLink: string;
    aiVoiceNote: string;
    aiVoiceTranslatedNote: string;
    playerAriaLabel: (headline: string) => string;
  };
  briefing: {
    badge: string;
    heading: string;
    description: string;
    duration: string;
    aiCaptionsNote: string;
    transcriptTitle: (n: number) => string;
    toggle: string;
    downloadSrt: string;
    downloadMp4: string;
    footerNote: string;
  };
  standards: {
    kicker: string;
    heading: string;
    readFullStandards: string;
    readAbout: string;
    correctionsLog: string;
    p1Title: string;
    p1Body: string;
    p2Title: string;
    p2Body: string;
    p3Title: string;
    p3Body: string;
  };
  standardsPage: {
    kicker: string;
    title: string;
    subtitle: string;
    charterNotice: string;
    unbiasedCalloutKicker: string;
    unbiasedCalloutTitle: string;
    unbiasedCalloutBody: string;
    englishOriginalNote: string;
  };
  storyPage: {
    briefCrumb: string;
    sourcePublished: string;
    editionLabel: string;
    primarySourcesTitle: (n: number) => string;
    primarySourcesNote: string;
    externalLinks: string;
    publishedLabel: string;
    readAt: (outlet: string) => string;
    viewProofAt: (outlet: string) => string;
    correctionsPrompt: string;
    correctionsLink: string;
    standardsLink: string;
    previous: string;
    next: string;
    exploreOther: string;
  };
  podcast: {
    kicker: string;
    title: string;
    subtitle: string;
    aiDisclosureTitle: string;
    aiDisclosureBody: string;
    subscribeRss: string;
    rssFeedLabel: string;
    episodesHeading: (n: number) => string;
    downloadMp3: string;
    showTimesLabel: string;
    noEpisodes: string;
    listenLiveCta: string;
  };
  linksPage: {
    kicker: string;
    title: string;
    subtitle: string;
    listenTitle: string;
    listenDesc: string;
    callTitle: string;
    callDesc: string;
    podcastTitle: string;
    podcastDesc: string;
    standardsTitle: string;
    standardsDesc: string;
    communityHeading: string;
    issuesTitle: string;
    issuesDesc: string;
    scheduleTitle: string;
    scheduleDesc: string;
    eventsTitle: string;
    eventsDesc: string;
    socialHeading: string;
    showTimesHeading: string;
    emailLabel: string;
    shortUrlLabel: string;
  };
  callPage: {
    kicker: string;
    title: string;
    subtitle: string;
    tapToCall: string;
    showTimesHeading: string;
    emailHeading: string;
    listenWhileWaiting: string;
    backToLinks: string;
  };
  about: {
    kicker: string;
    title: string;
    subtitle: string;
    gatheringHeading: string;
    gatheringIntro: string;
    gatheringOutro: string;
    rulesHeading: string;
    r1Title: string;
    r1Body: string;
    r2Title: string;
    r2Body: string;
    r3Title: string;
    r3Body: string;
    r4Title: string;
    r4Body: string;
    aiKicker: string;
    aiHeading: string;
    aiP1: string;
    aiP2: string;
    stationKicker: string;
    stationHeading: string;
    stationNote: string;
    viewStandards: string;
    viewCorrections: string;
  };
  corrections: {
    kicker: string;
    title: string;
    subtitle: string;
    policyHeading: string;
    p1Title: string;
    p1Body: string;
    p2Title: string;
    p2Body: string;
    p3Title: string;
    p3Body: string;
    reportHeading: string;
    reportBody: string;
    logHeading: string;
    reviewedLabel: string;
    emptyLog: string;
  };
  footer: {
    blurb: string;
    sectionsHeading: string;
    standardsHeading: string;
    aiFooterNote: string;
    ownerNote: string;
    editionUpdated: string;
  };
}

export const UI_COPY: Record<Lang, UiCopy> = {
  en: {
    skipToContent: 'Skip to main content',
    mastheadTagline: 'Sources-first, 100% proven news & broadcast briefings for',
    dailyEdition: 'Daily Curated Edition',
    updatedLabel: 'Updated',
    verifiedStoriesWord: 'proven stories',
    listenLive: 'Listen Live',
    callIn: 'Call In',
    nav: {
      front: 'Front Page',
      local: 'Local',
      regional: 'Regional',
      state: 'State',
      national: 'National',
      global: 'Global',
      standards: 'Standards',
      podcast: 'Podcast',
      links: 'Links',
      about: 'About',
      corrections: 'Corrections',
    },
    sections: {
      local: {
        name: 'Local',
        subtitle: 'San Jose / Santa Clara County & Mendocino',
        description:
          'Proven local reporting from San Jose, Santa Clara County, Ukiah, and Mendocino County.',
      },
      regional: {
        name: 'Regional',
        subtitle: 'San Francisco Bay Area & Northern California',
        description:
          'Proven regional reporting across the San Francisco Bay Area and Northern California.',
      },
      state: {
        name: 'State',
        subtitle: 'California',
        description:
          'Statewide California legislation, energy, water, housing, and public-affairs reporting.',
      },
      national: {
        name: 'National',
        subtitle: 'United States',
        description:
          'Major U.S. national reporting backed by two or more independent publishers.',
      },
      global: {
        name: 'Global',
        subtitle: 'World',
        description:
          'International reporting and diplomatic developments verified across independent world desks.',
      },
    },
    machineTranslationNotice: 'Machine translation; the English is the original.',
    viewEnglishOriginal: 'View English original',
    missingStoryTranslation:
      'Translation is not yet available for this story; showing the English original.',
    topDispatch: 'Top Dispatch',
    curatedStories: 'proven stories',
    proofBadge: (n) => `100% Proven · ${n} publishers`,
    proofPercentBadge: '100% proof · Sources first',
    approvalLabels: { twoDesk: 'Two-desk review', preapproved: 'Pre-approved outlets' },
    sourcesFirstLabel: 'Primary Sources',
    jumpTo: 'Jump to:',
    leadPrefix: 'Lead',
    furtherFacts: (n) => `Further Proven Facts (${n} total)`,
    allFactsLink: (n) => `All ${n} facts & proof quotes →`,
    verifiedFactsHeading: (n) => `Proven Facts & Source Quotes (${n})`,
    factsSummaryNote: 'Every fact carries a direct quote from a linked source',
    factsInEnglishNote: 'Exact proof quotes and fact records are shown in the original English reporting language.',
    proofQuoteLabel: 'Proof quote',
    originalSources: 'Primary Sources:',
    readFullStory: 'Read proof & facts',
    editionRundown: 'Edition Rundown',
    watchDailyBriefing: 'Watch Daily Video Briefing',
    allSectionCoverage: (name) => `All ${name} coverage`,
    noStoriesInTier: (name) =>
      `No story met the proof rule in ${name} today. Kcxu.news requires two independent publishers, exact source quotes for every fact, and clearance via two-desk sign-off or pre-approved outlets before any story appears.`,
    emptyEditionTitle: 'No stories met the proof and clearance rule for this edition yet',
    emptyEditionBody:
      'Kcxu.news publishes a website story only after every fact is verified against live source links from two independent publishers and cleared by both the Standards and Fairness Editors—or from KCXU pre-approved outlets. Video, audio, and email always require both desks.',
    emptyEditionCta: 'Read Editorial Standards & Proof Rules →',
    emptyEditionPendingLabel: 'Proof & Two-Desk Sign-Off Gate Active',
    storyCount: (n) => `${n} ${n === 1 ? 'story' : 'stories'}`,
    factsCount: (n) => `${n} facts`,
    outletsCount: (n) => `${n} sources`,
    storyAudio: {
      listenSummary: 'Listen to summary',
      listenPlain: 'Listen in plain language',
      downloadMp3: 'MP3 audio',
      directLink: 'Download MP3',
      aiVoiceNote: 'AI-generated voice from verified facts',
      aiVoiceTranslatedNote: 'AI-generated voice from verified facts (machine translation)',
      playerAriaLabel: (headline) => `Audio summary for: ${headline}`,
    },
    briefing: {
      badge: 'Daily Video Briefing',
      heading: "Today's Newsroom Briefing",
      description:
        "Watch today's narrated summary covering Local, Regional, State, National, and Global reporting. Closed captions are enabled by default; narration is AI-generated from proven source facts.",
      duration: 'Duration',
      aiCaptionsNote: 'AI-generated narration · CC included',
      transcriptTitle: (n) => `Caption Transcript (${n} segments)`,
      toggle: 'Toggle',
      downloadSrt: 'Download .SRT captions',
      downloadMp4: 'Download MP4',
      footerNote: 'KCXU 92.7 FM · Fact-based daily slide briefing',
    },
    standards: {
      kicker: 'Editorial Standards · SPJ Code of Ethics',
      heading: 'Sources First. 100% Proof Before Publication.',
      readFullStandards: 'Read Full Standards →',
      readAbout: 'About Kcxu.news',
      correctionsLog: 'Corrections Log',
      p1Title: '01 · Sources Come First',
      p1Body:
        'Every story card and story page places clickable links to the original publishers above our summary, naming each outlet and publication date so readers can verify us directly.',
      p2Title: '02 · 100% Proof & Two Publishers',
      p2Body:
        'Single-source stories do not appear. Every fact carries a verified quote from a linked page, and the main claim requires quotes from two independent publishers.',
      p3Title: '03 · Unbiased · Two-Desk or Pre-Approved Clearance',
      p3Body:
        'Plain, neutral words with no opinion or loaded labels. Every story is labelled with how it was cleared: two-desk sign-off or pre-approved outlets. Video, audio, and email always need both desks.',
    },
    standardsPage: {
      kicker: 'KCXU 92.7 FM · Binding Newsroom Charter',
      title: 'Editorial Standards',
      subtitle:
        'Unbiased, factual reporting comes before speed, reach, and looks. Every story passes 100% source-quote proof and is labelled as cleared by two-desk review or pre-approved outlets.',
      charterNotice: 'Built directly from EDITORIAL-STANDARDS.md',
      unbiasedCalloutKicker: 'Our Core Promise',
      unbiasedCalloutTitle: 'Unbiased Reporting',
      unbiasedCalloutBody:
        'Plain, neutral words. Equal fairness and equal scrutiny for every party, candidate, group, company, and country. Fact, claim, and forecast kept strictly apart.',
      englishOriginalNote:
        'Below is the binding English text of KCXU 92.7 FM News Editorial Standards (EDITORIAL-STANDARDS.md).',
    },
    storyPage: {
      briefCrumb: 'Story Proof & Facts',
      sourcePublished: 'Latest source published:',
      editionLabel: 'Edition:',
      primarySourcesTitle: (n) => `Primary Sources First (${n})`,
      primarySourcesNote: 'Open original reporting to verify every fact below',
      externalLinks: 'Original publishers',
      publishedLabel: 'Published',
      readAt: (outlet) => `Read at ${outlet}`,
      viewProofAt: (outlet) => `Verify quote at ${outlet}`,
      correctionsPrompt:
        'Every fact above is tied to a direct source quote and checked against our Editorial Standards. Spot an error? See our',
      correctionsLink: 'Corrections Policy',
      standardsLink: 'Editorial Standards',
      previous: 'Previous',
      next: 'Next',
      exploreOther: 'Explore Other Categories',
    },
    podcast: {
      kicker: 'Audio Briefing & RSS Feed',
      title: 'KCXU 92.7 FM News',
      subtitle:
        'Daily curated audio briefings covering Local, Regional, California State, National, and Global news.',
      aiDisclosureTitle: 'AI-Generated Narration Disclosure',
      aiDisclosureBody:
        'Spoken narration for the KCXU 92.7 FM News podcast is AI-generated from proven newsroom facts. Every story links back to its original publishers on Kcxu.news.',
      subscribeRss: 'Subscribe via Podcast RSS',
      rssFeedLabel: 'RSS Feed URL:',
      episodesHeading: (n) => `Episodes (${n})`,
      downloadMp3: 'Download MP3',
      showTimesLabel: 'On-Air Show Times:',
      noEpisodes:
        'No approved podcast episodes are published in this edition yet. Episodes appear here automatically once the daily briefing passes proof verification and editorial sign-off.',
      listenLiveCta: 'Listen Live on KCXU 92.7 FM',
    },
    linksPage: {
      kicker: 'KCXU 92.7 FM · Quick Directory',
      title: 'Station Links & Ways to Connect',
      subtitle:
        'Listen live, call into the show, check community issues and events, review our editorial standards, follow KCXU 92.7 FM on social media, or subscribe to our daily news podcast.',
      listenTitle: 'Listen Live (kcxu.live)',
      listenDesc: 'Stream KCXU 92.7 FM live online from anywhere.',
      callTitle: 'Call the Studio',
      callDesc: 'Reach the KCXU 92.7 FM call-in line directly in one tap.',
      podcastTitle: 'KCXU 92.7 FM News Podcast',
      podcastDesc: 'Play daily AI-narrated briefings or subscribe in your podcast app via RSS.',
      standardsTitle: 'Editorial Standards & Proof Rules',
      standardsDesc: 'Read our SPJ-based charter, unbiased reporting promise, and 100% proof rules.',
      communityHeading: 'Station & Community Hub',
      issuesTitle: 'Community Pulse & Local Issues',
      issuesDesc: 'Share and follow community issues highlighted on KCXU.',
      scheduleTitle: 'Program Schedule',
      scheduleDesc: 'See upcoming broadcasts and show slots.',
      eventsTitle: 'Community Events',
      eventsDesc: 'Local events and station announcements.',
      socialHeading: 'Follow KCXU 92.7 FM',
      showTimesHeading: 'Show Times',
      emailLabel: 'Station Email',
      shortUrlLabel: 'Short link:',
    },
    callPage: {
      kicker: 'KCXU 92.7 FM · Listener Line',
      title: 'Call KCXU 92.7 FM',
      subtitle: 'Tap the number below on your phone to call the station directly.',
      tapToCall: 'Call (408) 506-1772',
      showTimesHeading: 'Live Show Times',
      emailHeading: 'Or Send an Email',
      listenWhileWaiting: 'Listen Live at kcxu.live',
      backToLinks: 'View all KCXU links',
    },
    about: {
      kicker: 'KCXU 92.7 FM · Editorial Transparency',
      title: 'About Kcxu.news',
      subtitle:
        'How stories are gathered, proven with direct source quotes, reviewed by two editorial desks, and published across five geographic categories.',
      gatheringHeading: 'How Stories Are Gathered',
      gatheringIntro: 'Each edition of Kcxu.news is organized into five news categories:',
      gatheringOutro:
        'Our newsroom pipeline checks feeds from established local, regional, state, national, and global publishers. Before any story can appear on Kcxu.news, our proof verifier re-reads every source link and exact quote, and both the Standards Editor and Fairness Editor must record a passing review.',
      rulesHeading: 'Proof & Source Rules',
      r1Title: 'Sources come first:',
      r1Body:
        'Every story card and story page places clickable links to original publishers—naming each outlet and date—above the summary.',
      r2Title: 'Two independent publishers & 100% proof:',
      r2Body:
        'Single-source stories do not run. Every fact carries a verified quote from a linked page, and the main claim requires quotes from two independent publishers. Wire copies count as one source.',
      r3Title: 'No opinion, no copied articles or photos:',
      r3Body:
        "Opinion, editorial, and commentary URLs are refused. We write concise summaries strictly in plain, neutral words and never republish article bodies or other outlets' photos or logos.",
      r4Title: 'Empty categories stay honest:',
      r4Body:
        'If no story in a category meets the proof and two-desk sign-off rules today, we say so plainly. Sample stories never appear in a build.',
      aiKicker: 'Disclosure',
      aiHeading: 'AI-Assisted Newsroom, AI Narration & Machine Translations',
      aiP1: 'Kcxu.news is an AI-assisted digital newsroom workflow. Automated tools assist in collecting public feeds, checking exact source quotes, formatting neutral summaries, and producing machine translations into Spanish, Vietnamese, Chinese, and Tagalog (English is always the original).',
      aiP2: 'Daily Video Briefings and the KCXU 92.7 FM News podcast use AI-generated narration grounded strictly in proven source facts. A human at KCXU reviews links and media before anything is published or uploaded.',
      stationKicker: 'Station Details',
      stationHeading: 'KCXU 92.7 FM Information',
      stationNote:
        'Official station and licensee details supplied by KCXU, Inc.',
      viewStandards: 'Read Full Editorial Standards →',
      viewCorrections: 'View Corrections Policy & Log →',
    },
    corrections: {
      kicker: 'Accountability',
      title: 'Corrections Policy & Log',
      subtitle:
        'Accuracy is the foundation of public-interest reporting. When Kcxu.news gets a fact, date, attribution, translation, or caption wrong, we correct it promptly and record what was wrong and what is right here.',
      policyHeading: 'How We Handle Corrections',
      p1Title: 'No silent factual edits:',
      p1Body:
        'Substantive errors in facts, numbers, names, attribution, or captions are corrected openly with a timestamped note stating what was wrong and what is right.',
      p2Title: 'Source updates:',
      p2Body:
        'Because Kcxu.news summarizes reporting from original publishers, if an underlying source issues a correction or retraction, we update our brief and log the change here.',
      p3Title: 'Clear distinction from typos:',
      p3Body:
        'Minor formatting or punctuation adjustments that do not change meaning are not logged as factual corrections.',
      reportHeading: 'Report a Correction',
      reportBody:
        'Send correction requests with the story headline, specific fact or timestamp, and primary documentation to dj@kcxu.live or call (408) 506-1772.',
      logHeading: 'Published Corrections Log',
      reviewedLabel: 'Reviewed',
      emptyLog:
        'No published corrections have been logged yet. When a factual correction is issued for any edition, podcast, or daily video briefing, it will appear permanently in this log.',
    },
    footer: {
      blurb:
        'Sources-first, 100% proven news summaries and daily broadcast briefings for KCXU 92.7 FM. Every fact links directly to independent publishers and passes two-desk editorial sign-off.',
      sectionsHeading: 'Categories & Audio',
      standardsHeading: 'Standards & Connect',
      aiFooterNote:
        'AI-assisted summarization, AI-generated podcast/video narration, and machine translations (English is the original). Single-source items, opinion pieces, and unproven claims are excluded.',
      ownerNote: 'Station Manager: Manu Martinez ·',
      editionUpdated: 'Edition updated',
    },
  },

  es: {
    skipToContent: 'Ir al contenido principal',
    mastheadTagline: 'Noticias verificadas al 100 % con fuentes primero para',
    dailyEdition: 'Edición Diaria Verificada',
    updatedLabel: 'Actualizado',
    verifiedStoriesWord: 'noticias probadas',
    listenLive: 'Escuchar en vivo',
    callIn: 'Llamar',
    nav: {
      front: 'Portada',
      local: 'Local',
      regional: 'Regional',
      state: 'Estatal',
      national: 'Nacional',
      global: 'Global',
      standards: 'Estándares',
      podcast: 'Podcast',
      links: 'Enlaces',
      about: 'Acerca de',
      corrections: 'Correcciones',
    },
    sections: {
      local: {
        name: 'Local',
        subtitle: 'San José / Condado de Santa Clara y Mendocino',
        description:
          'Noticias locales probadas de San José, el condado de Santa Clara, Ukiah y el condado de Mendocino.',
      },
      regional: {
        name: 'Regional',
        subtitle: 'Área de la Bahía de San Francisco y Norte de California',
        description:
          'Cobertura regional probada del Área de la Bahía de San Francisco y el norte de California.',
      },
      state: {
        name: 'Estatal',
        subtitle: 'California',
        description:
          'Cobertura estatal de California sobre legislación, energía, agua, vivienda y asuntos públicos.',
      },
      national: {
        name: 'Nacional',
        subtitle: 'Estados Unidos',
        description:
          'Principales noticias nacionales de EE. UU. respaldadas por dos o más medios independientes.',
      },
      global: {
        name: 'Global',
        subtitle: 'Mundo',
        description:
          'Noticias internacionales verificadas en redacciones independientes de todo el mundo.',
      },
    },
    machineTranslationNotice:
      'Traducción automática; el texto en inglés es el original (machine translation; the English is the original).',
    viewEnglishOriginal: 'Ver original en inglés',
    missingStoryTranslation:
      'La traducción al español aún no está disponible para esta noticia; se muestra el original en inglés.',
    topDispatch: 'Boletín Principal',
    curatedStories: 'noticias probadas',
    proofBadge: (n) => `100 % Probada · ${n} medios`,
    proofPercentBadge: '100 % pruebas · Fuentes primero',
    approvalLabels: { twoDesk: 'Revisión de dos mesas', preapproved: 'Medios preaprobados' },
    sourcesFirstLabel: 'Fuentes Principales',
    jumpTo: 'Ir a:',
    leadPrefix: 'Destacada',
    furtherFacts: (n) => `Más hechos probados (${n} en total)`,
    allFactsLink: (n) => `Los ${n} hechos y citas →`,
    verifiedFactsHeading: (n) => `Hechos Probados y Citas de Prueba (${n})`,
    factsSummaryNote: 'Cada hecho incluye una cita directa de una fuente enlazada',
    factsInEnglishNote: 'Las citas de prueba exactas y los hechos se muestran en su idioma original en inglés.',
    proofQuoteLabel: 'Cita de prueba',
    originalSources: 'Fuentes Principales:',
    readFullStory: 'Ver pruebas y hechos',
    editionRundown: 'Resumen de la Edición',
    watchDailyBriefing: 'Ver boletín diario en video',
    allSectionCoverage: (name) => `Toda la cobertura: ${name}`,
    noStoriesInTier: (name) =>
      `Ninguna noticia cumplió la regla de prueba en ${name} hoy. Kcxu.news exige dos medios independientes, citas exactas por cada hecho y validación por dos mesas o medios preaprobados.`,
    emptyEditionTitle: 'Aún no hay noticias que hayan superado la verificación de pruebas y validación',
    emptyEditionBody:
      'Kcxu.news publica una noticia web solo cuando cada hecho cuenta con citas exactas de dos medios independientes y aprobación de ambas mesas editoriales o de medios preaprobados. Video, audio y correo requieren siempre ambas mesas.',
    emptyEditionCta: 'Leer Estándares Editoriales y Reglas de Prueba →',
    emptyEditionPendingLabel: 'Verificación de Pruebas y Aprobación Doble Activa',
    storyCount: (n) => `${n} ${n === 1 ? 'noticia' : 'noticias'}`,
    factsCount: (n) => `${n} hechos`,
    outletsCount: (n) => `${n} fuentes`,
    storyAudio: {
      listenSummary: 'Escuchar resumen',
      listenPlain: 'Escuchar en lenguaje sencillo',
      downloadMp3: 'Audio MP3',
      directLink: 'Descargar MP3',
      aiVoiceNote: 'Voz generada por IA a partir de hechos verificados',
      aiVoiceTranslatedNote: 'Voz generada por IA a partir de hechos verificados (traducción automática)',
      playerAriaLabel: (headline) => `Resumen en audio: ${headline}`,
    },
    briefing: {
      badge: 'Boletín Diario en Video',
      heading: 'Boletín Informativo de Hoy',
      description:
        'Vea el resumen narrado de hoy sobre noticias locales, regionales, estatales, nacionales e internacionales. Subtítulos activados; narración generada por IA basada en hechos probados.',
      duration: 'Duración',
      aiCaptionsNote: 'Narración generada por IA · Subtítulos incluidos',
      transcriptTitle: (n) => `Transcripción de subtítulos (${n} segmentos)`,
      toggle: 'Mostrar/ocultar',
      downloadSrt: 'Descargar subtítulos .SRT',
      downloadMp4: 'Descargar MP4',
      footerNote: 'KCXU 92.7 FM · Boletín diario basado en hechos probados',
    },
    standards: {
      kicker: 'Estándares Editoriales · Código SPJ',
      heading: 'Fuentes Primero. 100 % de Pruebas Antes de Publicar.',
      readFullStandards: 'Leer Estándares Completos →',
      readAbout: 'Acerca de',
      correctionsLog: 'Registro de Correcciones',
      p1Title: '01 · Las Fuentes Van Primero',
      p1Body:
        'Cada tarjeta y página de noticia muestra los enlaces directos a los medios originales antes del resumen, con nombre del medio y fecha.',
      p2Title: '02 · 100 % Pruebas y Dos Medios',
      p2Body:
        'No se publican noticias de una sola fuente. Cada hecho lleva una cita verificada y la afirmación principal requiere citas de dos medios independientes.',
      p3Title: '03 · Imparcialidad · Revisión Doble o Medios Preaprobados',
      p3Body:
        'Lenguaje neutral, sin opinión ni etiquetas sesgadas. Cada noticia indica cómo fue validada: revisión de dos mesas o medios preaprobados. Video, audio y boletín siempre requieren ambas mesas.',
    },
    standardsPage: {
      kicker: 'KCXU 92.7 FM · Estatuto Editorial Vinculante',
      title: 'Estándares Editoriales',
      subtitle:
        'La información imparcial y basada en hechos está por encima de la velocidad, el alcance y la apariencia. Cada noticia supera el 100 % de verificación de citas y muestra si fue validada por dos mesas o medios preaprobados.',
      charterNotice: 'Generado directamente desde EDITORIAL-STANDARDS.md',
      unbiasedCalloutKicker: 'Nuestra Promesa Central',
      unbiasedCalloutTitle: 'Información Imparcial (Unbiased Reporting)',
      unbiasedCalloutBody:
        'Palabras simples y neutrales. Mismo trato y mismo rigor para cada partido, candidato, grupo, empresa y país. Hechos, afirmaciones y pronósticos siempre separados.',
      englishOriginalNote:
        'A continuación se muestra el texto vinculante original en inglés de EDITORIAL-STANDARDS.md:',
    },
    storyPage: {
      briefCrumb: 'Pruebas y Hechos',
      sourcePublished: 'Última fuente publicada:',
      editionLabel: 'Edición:',
      primarySourcesTitle: (n) => `Fuentes Principales Primero (${n})`,
      primarySourcesNote: 'Abra los reportajes originales para verificar cada hecho abajo',
      externalLinks: 'Medios originales',
      publishedLabel: 'Publicado',
      readAt: (outlet) => `Leer en ${outlet}`,
      viewProofAt: (outlet) => `Verificar cita en ${outlet}`,
      correctionsPrompt:
        'Cada hecho anterior está respaldado por una cita directa y revisado bajo nuestros Estándares Editoriales. ¿Notó un error? Consulte nuestra',
      correctionsLink: 'Política de Correcciones',
      standardsLink: 'Estándares Editoriales',
      previous: 'Anterior',
      next: 'Siguiente',
      exploreOther: 'Explorar Otras Categorías',
    },
    podcast: {
      kicker: 'Boletín de Audio y Canal RSS',
      title: 'KCXU 92.7 FM News',
      subtitle:
        'Boletines diarios de audio sobre noticias locales, regionales, de California, nacionales y mundiales.',
      aiDisclosureTitle: 'Aviso de Narración Generada por IA',
      aiDisclosureBody:
        'La narración hablada del podcast KCXU 92.7 FM News es generada por IA a partir de hechos probados. Cada noticia enlaza a sus medios originales en Kcxu.news.',
      subscribeRss: 'Suscribirse por RSS del Podcast',
      rssFeedLabel: 'URL del canal RSS:',
      episodesHeading: (n) => `Episodios (${n})`,
      downloadMp3: 'Descargar MP3',
      showTimesLabel: 'Horarios al aire:',
      noEpisodes:
        'Aún no hay episodios aprobados publicados en esta edición. Los episodios aparecen automáticamente tras superar las pruebas y aprobaciones.',
      listenLiveCta: 'Escuchar en vivo en KCXU 92.7 FM',
    },
    linksPage: {
      kicker: 'KCXU 92.7 FM · Directorio Rápido',
      title: 'Enlaces de la Estación y Contacto',
      subtitle:
        'Escuche en vivo, llame al estudio, consulte temas comunitarios y eventos, lea nuestros estándares editoriales, siga a KCXU 92.7 FM o suscríbase al podcast.',
      listenTitle: 'Escuchar en Vivo (kcxu.live)',
      listenDesc: 'Transmita KCXU 92.7 FM en vivo desde cualquier lugar.',
      callTitle: 'Llamar al Estudio',
      callDesc: 'Comuníquese con la línea de KCXU 92.7 FM con un solo toque.',
      podcastTitle: 'Podcast KCXU 92.7 FM News',
      podcastDesc: 'Escuche boletines diarios narrados por IA o suscríbase vía RSS.',
      standardsTitle: 'Estándares Editoriales y Pruebas',
      standardsDesc: 'Consulte nuestro estatuto SPJ, promesa de imparcialidad y regla de prueba al 100 %.',
      communityHeading: 'Comunidad y Programación',
      issuesTitle: 'Pulso Comunitario y Temas Locales',
      issuesDesc: 'Comparta y siga los temas comunitarios destacados en KCXU.',
      scheduleTitle: 'Horario de Programas',
      scheduleDesc: 'Consulte las próximas transmisiones y espacios.',
      eventsTitle: 'Eventos Comunitarios',
      eventsDesc: 'Eventos locales y anuncios de la emisora.',
      socialHeading: 'Siga a KCXU 92.7 FM',
      showTimesHeading: 'Horarios del Programa',
      emailLabel: 'Correo de la Estación',
      shortUrlLabel: 'Enlace corto:',
    },
    callPage: {
      kicker: 'KCXU 92.7 FM · Línea de Oyentes',
      title: 'Llamar a KCXU 92.7 FM',
      subtitle: 'Toque el número abajo desde su teléfono para llamar directamente al estudio.',
      tapToCall: 'Llamar al (408) 506-1772',
      showTimesHeading: 'Horarios en Vivo',
      emailHeading: 'O Envíe un Correo',
      listenWhileWaiting: 'Escuchar en vivo en kcxu.live',
      backToLinks: 'Ver todos los enlaces de KCXU',
    },
    about: {
      kicker: 'KCXU 92.7 FM · Transparencia Editorial',
      title: 'Acerca de Kcxu.news',
      subtitle:
        'Cómo recopilamos, verificamos con citas exactas, aprobamos en dos mesas editoriales y publicamos noticias en cinco categorías.',
      gatheringHeading: 'Cómo Recopilamos las Noticias',
      gatheringIntro: 'Cada edición de Kcxu.news se organiza en cinco categorías informativas:',
      gatheringOutro:
        'Nuestro flujo editorial revisa fuentes verificadas locales, regionales, estatales, nacionales e internacionales. Antes de publicarse, cada enlace y cita exacta se verifica automáticamente y requiere la aprobación del Editor de Estándares y del Editor de Imparcialidad.',
      rulesHeading: 'Reglas de Prueba y Fuentes',
      r1Title: 'Las fuentes van primero:',
      r1Body:
        'Cada tarjeta y página de noticia muestra los enlaces directos a los medios originales antes del resumen.',
      r2Title: 'Dos medios independientes y 100 % pruebas:',
      r2Body:
        'No publicamos noticias de fuente única. Cada hecho lleva una cita verificada y el hecho principal requiere citas de dos medios distintos.',
      r3Title: 'Sin opinión ni copias:',
      r3Body:
        'Se rechazan enlaces de opinión o editoriales. Redactamos con lenguaje neutral sin copiar artículos, fotos ni logotipos.',
      r4Title: 'Categorías vacías honestas:',
      r4Body:
        'Si ninguna noticia cumple la regla de prueba hoy, lo indicamos claramente. Nunca publicamos noticias de muestra.',
      aiKicker: 'Divulgación',
      aiHeading: 'Redacción Asistida por IA, Narración por IA y Traducción Automática',
      aiP1: 'Kcxu.news utiliza un flujo asistido por IA para recopilar fuentes, verificar citas exactas y generar traducciones automáticas al español, vietnamita, chino y tagalo (el inglés es siempre el original).',
      aiP2: 'Los boletines en video y el podcast KCXU 92.7 FM News usan narración generada por IA basada estrictamente en hechos probados.',
      stationKicker: 'Datos de la Estación',
      stationHeading: 'Información de KCXU 92.7 FM',
      stationNote:
        'Información oficial de la estación y del titular de la licencia proporcionada por KCXU, Inc.',
      viewStandards: 'Leer Estándares Editoriales Completos →',
      viewCorrections: 'Ver Política y Registro de Correcciones →',
    },
    corrections: {
      kicker: 'Responsabilidad',
      title: 'Política y Registro de Correcciones',
      subtitle:
        'La precisión es la base del periodismo de interés público. Cuando cometemos un error en un hecho, fecha, atribución o subtítulo, lo corregimos abiertamente indicando qué estaba mal y qué es lo correcto.',
      policyHeading: 'Cómo Gestionamos las Correcciones',
      p1Title: 'Sin cambios silenciosos:',
      p1Body:
        'Los errores sustantivos en hechos, cifras, nombres o subtítulos se corrigen con una nota fechada en este registro.',
      p2Title: 'Actualizaciones de fuentes:',
      p2Body:
        'Si un medio original publica una corrección o rectificación, actualizamos nuestro resumen y lo registramos aquí.',
      p3Title: 'Distinción frente a erratas menores:',
      p3Body:
        'Ajustes menores de formato o puntuación que no alteran el sentido no se registran como correcciones factuales.',
      reportHeading: 'Informar un Error',
      reportBody:
        'Envíe solicitudes de corrección con el titular, el dato específico y documentación de respaldo a dj@kcxu.live o llame al (408) 506-1772.',
      logHeading: 'Registro Público de Correcciones',
      reviewedLabel: 'Revisado',
      emptyLog:
        'Todavía no se han registrado correcciones publicadas. Cuando se emita una corrección factual, aparecerá de forma permanente aquí.',
    },
    footer: {
      blurb:
        'Resúmenes verificados al 100 % con fuentes primero y boletines diarios para KCXU 92.7 FM. Cada hecho enlaza a medios independientes y cuenta con aprobación doble.',
      sectionsHeading: 'Categorías y Audio',
      standardsHeading: 'Estándares y Contacto',
      aiFooterNote:
        'Resúmenes asistidos por IA, narración generada por IA y traducciones automáticas (el inglés es el original). Se excluyen noticias de fuente única y opinión.',
      ownerNote: 'Director de la estación: Manu Martinez ·',
      editionUpdated: 'Edición actualizada',
    },
  },

  vi: {
    skipToContent: 'Chuyển tới nội dung chính',
    mastheadTagline: 'Tin tức ưu tiên nguồn gốc & chứng cứ 100% cho',
    dailyEdition: 'Ấn Bản Kiểm Chứng Hằng Ngày',
    updatedLabel: 'Cập nhật',
    verifiedStoriesWord: 'tin đã chứng minh',
    listenLive: 'Nghe trực tiếp',
    callIn: 'Gọi đài',
    nav: {
      front: 'Trang nhất',
      local: 'Địa phương',
      regional: 'Vùng',
      state: 'Tiểu bang',
      national: 'Quốc gia',
      global: 'Thế giới',
      standards: 'Chuẩn mực',
      podcast: 'Podcast',
      links: 'Liên kết',
      about: 'Giới thiệu',
      corrections: 'Đính chính',
    },
    sections: {
      local: {
        name: 'Địa phương',
        subtitle: 'San Jose / Quận Santa Clara & Mendocino',
        description:
          'Tin địa phương đã chứng minh tại San Jose, Quận Santa Clara, Ukiah và Quận Mendocino.',
      },
      regional: {
        name: 'Vùng',
        subtitle: 'Vùng Vịnh San Francisco & Bắc California',
        description:
          'Tin tức cấp vùng đã kiểm chứng tại Vùng Vịnh San Francisco và Bắc California.',
      },
      state: {
        name: 'Tiểu bang',
        subtitle: 'California',
        description:
          'Tin toàn bang California về luật pháp, năng lượng, nguồn nước, nhà ở và đời sống công cộng.',
      },
      national: {
        name: 'Quốc gia',
        subtitle: 'Hoa Kỳ',
        description:
          'Tin tức trọng tâm của Hoa Kỳ được xác nhận bởi ít nhất hai cơ quan báo chí độc lập.',
      },
      global: {
        name: 'Thế giới',
        subtitle: 'Quốc tế',
        description:
          'Tin quốc tế và diễn biến ngoại giao được kiểm chứng qua các hãng tin độc lập toàn cầu.',
      },
    },
    machineTranslationNotice:
      'Bản dịch máy; bản tiếng Anh là bản gốc (machine translation; the English is the original).',
    viewEnglishOriginal: 'Xem bản gốc tiếng Anh',
    missingStoryTranslation:
      'Bản dịch tiếng Việt chưa có cho tin này; đang hiển thị bản gốc tiếng Anh.',
    topDispatch: 'Bản Tin Tiêu Điểm',
    curatedStories: 'tin đã chứng minh',
    proofBadge: (n) => `Chứng cứ 100% · ${n} cơ quan`,
    proofPercentBadge: '100% chứng cứ · Nguồn gốc đầu tiên',
    approvalLabels: { twoDesk: 'Duyệt hai bàn biên tập', preapproved: 'Nguồn phê duyệt sẵn' },
    sourcesFirstLabel: 'Nguồn Tin Gốc',
    jumpTo: 'Đi tới:',
    leadPrefix: 'Tin chính',
    furtherFacts: (n) => `Thêm dữ kiện có chứng cứ (tổng ${n})`,
    allFactsLink: (n) => `Xem cả ${n} dữ kiện & trích dẫn →`,
    verifiedFactsHeading: (n) => `Dữ Kiện & Trích Dẫn Chứng Cứ (${n})`,
    factsSummaryNote: 'Mỗi dữ kiện đi kèm trích dẫn trực tiếp từ nguồn gốc',
    factsInEnglishNote: 'Trích dẫn chứng cứ nguyên văn và dữ kiện được giữ bằng tiếng Anh gốc.',
    proofQuoteLabel: 'Trích dẫn chứng cứ',
    originalSources: 'Nguồn Tin Gốc:',
    readFullStory: 'Xem chứng cứ & dữ kiện',
    editionRundown: 'Danh Mục Ấn Bản',
    watchDailyBriefing: 'Xem bản tin video hằng ngày',
    allSectionCoverage: (name) => `Tất cả tin ${name}`,
    noStoriesInTier: (name) =>
      `Hôm nay chưa có tin nào đạt quy tắc chứng cứ ở mục ${name}. Kcxu.news yêu cầu hai cơ quan độc lập, trích dẫn nguyên văn và phê duyệt hai bàn hoặc từ nguồn phê duyệt sẵn.`,
    emptyEditionTitle: 'Chưa có tin nào vượt qua vòng kiểm chứng chứng cứ và phê duyệt',
    emptyEditionBody:
      'Kcxu.news chỉ đăng tin web khi mọi dữ kiện có trích dẫn nguyên văn từ hai cơ quan độc lập và được duyệt bởi hai bàn biên tập hoặc từ các cơ quan phê duyệt sẵn. Video, âm thanh và email luôn cần cả hai bàn.',
    emptyEditionCta: 'Đọc Chuẩn Mực Biên Tập & Quy Tắc Chứng Cứ →',
    emptyEditionPendingLabel: 'Cổng Kiểm Chứng & Duyệt Hai Bàn Đang Hoạt Động',
    storyCount: (n) => `${n} tin`,
    factsCount: (n) => `${n} dữ kiện`,
    outletsCount: (n) => `${n} nguồn`,
    storyAudio: {
      listenSummary: 'Nghe bản tóm tắt',
      listenPlain: 'Nghe bản dễ hiểu',
      downloadMp3: 'Âm thanh MP3',
      directLink: 'Tải MP3',
      aiVoiceNote: 'Giọng đọc AI từ dữ kiện đã xác minh',
      aiVoiceTranslatedNote: 'Giọng đọc AI từ dữ kiện đã xác minh (bản dịch máy)',
      playerAriaLabel: (headline) => `Bản tóm tắt âm thanh: ${headline}`,
    },
    briefing: {
      badge: 'Bản Tin Video Hằng Ngày',
      heading: 'Bản Tin Tổng Hợp Hôm Nay',
      description:
        'Xem bản tin tóm tắt hôm nay về Địa phương, Vùng, Tiểu bang, Quốc gia và Thế giới. Phụ đề bật sẵn; giọng đọc do AI tạo từ dữ kiện đã chứng minh.',
      duration: 'Thời lượng',
      aiCaptionsNote: 'Giọng đọc AI · Có phụ đề',
      transcriptTitle: (n) => `Bản ghi phụ đề (${n} đoạn)`,
      toggle: 'Đóng/mở',
      downloadSrt: 'Tải phụ đề .SRT',
      downloadMp4: 'Tải video MP4',
      footerNote: 'KCXU 92.7 FM · Bản tin hằng ngày dựa trên chứng cứ',
    },
    standards: {
      kicker: 'Chuẩn Mực Biên Tập · Bộ Quy Tắc SPJ',
      heading: 'Nguồn Gốc Hàng Đầu. Chứng Cứ 100% Trước Khi Đăng.',
      readFullStandards: 'Đọc Toàn Bộ Chuẩn Mực →',
      readAbout: 'Giới thiệu',
      correctionsLog: 'Nhật ký Đính chính',
      p1Title: '01 · Nguồn Tin Đứng Đầu',
      p1Body:
        'Mọi thẻ tin và trang chi tiết đều đặt liên kết trực tiếp tới cơ quan báo chí gốc ngay phía trên bản tóm tắt, ghi rõ tên báo và ngày đăng.',
      p2Title: '02 · Chứng Cứ 100% & Hai Nguồn Độc Lập',
      p2Body:
        'Không đăng tin một nguồn. Mọi dữ kiện phải có trích dẫn nguyên văn từ trang gốc và luận điểm chính cần trích dẫn từ hai nhà xuất bản độc lập.',
      p3Title: '03 · Khách Quan · Duyệt Hai Bàn Hoặc Nguồn Phê Duyệt Sẵn',
      p3Body:
        'Ngôn từ trung lập, không thiên vị hay bình luận. Mỗi tin ghi rõ cách duyệt: hai bàn biên tập hoặc nguồn phê duyệt sẵn. Video, âm thanh và email luôn cần cả hai bàn.',
    },
    standardsPage: {
      kicker: 'KCXU 92.7 FM · Hiến Chương Biên Tập Bắt Buộc',
      title: 'Chuẩn Mực Biên Tập',
      subtitle:
        'Tin tức khách quan và đúng sự thật luôn đứng trước tốc độ, lượng xem và hình thức. Mọi bản tin đạt kiểm chứng trích dẫn 100% và ghi rõ duyệt hai bàn hay nguồn phê duyệt sẵn.',
      charterNotice: 'Xây dựng trực tiếp từ EDITORIAL-STANDARDS.md',
      unbiasedCalloutKicker: 'Cam Kết Cốt Lõi',
      unbiasedCalloutTitle: 'Đưa Tin Khách Quan (Unbiased Reporting)',
      unbiasedCalloutBody:
        'Từ ngữ rõ ràng, trung lập. Áp dụng cùng tiêu chuẩn kiểm tra công bằng cho mọi đảng phái, ứng viên, tổ chức, doanh nghiệp và quốc gia.',
      englishOriginalNote:
        'Dưới đây là nguyên văn tiếng Anh có giá trị ràng buộc từ EDITORIAL-STANDARDS.md:',
    },
    storyPage: {
      briefCrumb: 'Chứng Cứ & Dữ Kiện',
      sourcePublished: 'Nguồn đăng mới nhất:',
      editionLabel: 'Ấn bản:',
      primarySourcesTitle: (n) => `Nguồn Tin Gốc Hàng Đầu (${n})`,
      primarySourcesNote: 'Mở bài báo gốc để tự đối chiếu mọi dữ kiện bên dưới',
      externalLinks: 'Cơ quan báo chí gốc',
      publishedLabel: 'Đăng lúc',
      readAt: (outlet) => `Đọc tại ${outlet}`,
      viewProofAt: (outlet) => `Kiểm tra trích dẫn tại ${outlet}`,
      correctionsPrompt:
        'Mọi dữ kiện trên đều gắn trích dẫn nguồn gốc và tuân thủ Chuẩn mực Biên tập. Phát hiện sai sót? Xem',
      correctionsLink: 'Chính sách Đính chính',
      standardsLink: 'Chuẩn mực Biên tập',
      previous: 'Tin trước',
      next: 'Tin tiếp',
      exploreOther: 'Xem Các Mục Khác',
    },
    podcast: {
      kicker: 'Bản Tin Âm Thanh & Nguồn RSS',
      title: 'KCXU 92.7 FM News',
      subtitle:
        'Bản tin âm thanh hằng ngày về Địa phương, Vùng, Tiểu bang California, Hoa Kỳ và thế giới.',
      aiDisclosureTitle: 'Thông Báo Giọng Đọc Do AI Tạo',
      aiDisclosureBody:
        'Giọng đọc trong podcast KCXU 92.7 FM News được tạo bằng AI từ các dữ kiện đã chứng minh. Mọi tin tức đều dẫn về nguồn gốc trên Kcxu.news.',
      subscribeRss: 'Đăng ký qua Podcast RSS',
      rssFeedLabel: 'Địa chỉ RSS:',
      episodesHeading: (n) => `Các tập phát sóng (${n})`,
      downloadMp3: 'Tải MP3',
      showTimesLabel: 'Giờ phát sóng:',
      noEpisodes:
        'Chưa có tập podcast nào được phê duyệt trong ấn bản này. Các tập mới sẽ xuất hiện sau khi vượt qua kiểm chứng chứng cứ và duyệt biên tập.',
      listenLiveCta: 'Nghe trực tiếp KCXU 92.7 FM',
    },
    linksPage: {
      kicker: 'KCXU 92.7 FM · Danh Bạ Nhanh',
      title: 'Liên Kết & Kết Nối Với Đài',
      subtitle:
        'Nghe trực tiếp, gọi vào phòng thu, xem vấn đề cộng đồng và sự kiện, đọc chuẩn mực biên tập, theo dõi KCXU 92.7 FM hoặc đăng ký podcast.',
      listenTitle: 'Nghe Trực Tiếp (kcxu.live)',
      listenDesc: 'Nghe phát sóng trực tuyến KCXU 92.7 FM mọi lúc mọi nơi.',
      callTitle: 'Gọi Phòng Thu',
      callDesc: 'Chạm một lần để gọi thẳng tới đường dây KCXU 92.7 FM.',
      podcastTitle: 'Podcast KCXU 92.7 FM News',
      podcastDesc: 'Nghe bản tin AI đọc hằng ngày hoặc đăng ký bằng RSS.',
      standardsTitle: 'Chuẩn Mực Biên Tập & Quy Tắc Chứng Cứ',
      standardsDesc: 'Xem cam kết đưa tin khách quan và quy tắc chứng cứ 100% theo chuẩn SPJ.',
      communityHeading: 'Cộng Đồng & Lịch Phát Sóng',
      issuesTitle: 'Nhịp Sống & Vấn Đề Cộng Đồng',
      issuesDesc: 'Chia sẻ và theo dõi các vấn đề cộng đồng trên KCXU.',
      scheduleTitle: 'Lịch Chương Trình',
      scheduleDesc: 'Xem các chương trình và khung giờ phát sóng sắp tới.',
      eventsTitle: 'Sự Kiện Cộng Đồng',
      eventsDesc: 'Thông báo sự kiện địa phương từ đài.',
      socialHeading: 'Theo Dõi KCXU 92.7 FM',
      showTimesHeading: 'Giờ Phát Sóng',
      emailLabel: 'Email Đài',
      shortUrlLabel: 'Đường dẫn ngắn:',
    },
    callPage: {
      kicker: 'KCXU 92.7 FM · Đường Dây Thính Giả',
      title: 'Gọi Đài KCXU 92.7 FM',
      subtitle: 'Chạm vào số điện thoại bên dưới để gọi trực tiếp vào đài.',
      tapToCall: 'Gọi (408) 506-1772',
      showTimesHeading: 'Giờ Phát Sóng Trực Tiếp',
      emailHeading: 'Hoặc Gửi Email',
      listenWhileWaiting: 'Nghe trực tiếp tại kcxu.live',
      backToLinks: 'Xem tất cả liên kết KCXU',
    },
    about: {
      kicker: 'KCXU 92.7 FM · Minh Bạch Biên Tập',
      title: 'Giới Thiệu Kcxu.news',
      subtitle:
        'Cách chúng tôi thu thập, kiểm chứng bằng trích dẫn gốc, duyệt qua hai bàn biên tập và xuất bản tin theo năm chuyên mục.',
      gatheringHeading: 'Cách Thu Thập Tin Tức',
      gatheringIntro: 'Mỗi ấn bản Kcxu.news được chia theo năm chuyên mục địa lý:',
      gatheringOutro:
        'Hệ thống biên tập kiểm tra các cơ quan báo chí địa phương, vùng, tiểu bang, quốc gia và quốc tế. Trước khi xuất bản, trình kiểm chứng đọc lại mọi liên kết và trích dẫn nguyên văn, đồng thời cả hai bàn biên tập phải ký duyệt.',
      rulesHeading: 'Quy Tắc Chứng Cứ & Nguồn Tin',
      r1Title: 'Nguồn tin đi trước:',
      r1Body:
        'Mọi thẻ tin và trang bài viết đặt liên kết tới báo gốc ngay phía trên bản tóm tắt.',
      r2Title: 'Hai nhà xuất bản độc lập & 100% chứng cứ:',
      r2Body:
        'Tin một nguồn không được đăng. Mọi dữ kiện có trích dẫn gốc và ý chính có trích dẫn từ hai cơ quan độc lập.',
      r3Title: 'Không đăng ý kiến hay sao chép:',
      r3Body:
        'Từ chối bài ý kiến, xã luận; không sao chép toàn văn bài viết, ảnh hay logo của báo khác.',
      r4Title: 'Mục trống được thông báo trung thực:',
      r4Body: 'Nếu chuyên mục chưa có tin đạt chuẩn chứng cứ hôm nay, chúng tôi nói rõ và không dùng tin mẫu.',
      aiKicker: 'Công Bố',
      aiHeading: 'Quy Trình Hỗ Trợ Bởi AI, Giọng Đọc AI & Dịch Máy',
      aiP1: 'Kcxu.news dùng công cụ AI hỗ trợ thu thập nguồn công khai, đối chiếu trích dẫn gốc và dịch máy sang tiếng Tây Ban Nha, Việt, Trung và Tagalog (tiếng Anh là bản gốc).',
      aiP2: 'Bản tin video và podcast KCXU 92.7 FM News dùng giọng đọc AI dựa hoàn toàn trên dữ kiện đã chứng minh.',
      stationKicker: 'Thông Tin Đài',
      stationHeading: 'Thông Tin KCXU 92.7 FM',
      stationNote:
        'Thông tin chính thức của đài và đơn vị sở hữu giấy phép do KCXU, Inc. cung cấp.',
      viewStandards: 'Đọc Toàn Bộ Chuẩn Mực Biên Tập →',
      viewCorrections: 'Xem Chính sách & Nhật ký Đính chính →',
    },
    corrections: {
      kicker: 'Trách Nhiệm',
      title: 'Chính Sách & Nhật Ký Đính Chính',
      subtitle:
        'Độ chính xác là nền tảng của báo chí công ích. Khi có sai sót về dữ kiện, ngày tháng, dẫn nguồn hay phụ đề, chúng tôi sửa ngay và ghi rõ điều gì sai và điều gì đúng tại đây.',
      policyHeading: 'Cách Chúng Tôi Đính Chính',
      p1Title: 'Không sửa lỗi âm thầm:',
      p1Body:
        'Mọi sai sót đáng kể về thông tin, con số, tên riêng hoặc phụ đề đều được ghi rõ thời gian sửa trong nhật ký dưới đây.',
      p2Title: 'Cập nhật từ nguồn gốc:',
      p2Body:
        'Nếu cơ quan báo chí gốc đính chính hoặc rút lại thông tin, chúng tôi cập nhật bản tóm tắt và ghi nhận tại đây.',
      p3Title: 'Phân biệt lỗi đánh máy nhỏ:',
      p3Body:
        'Chỉnh sửa dấu câu hoặc định dạng không làm thay đổi nghĩa không ghi vào nhật ký đính chính dữ kiện.',
      reportHeading: 'Báo Cáo Sai Sót',
      reportBody:
        'Vui lòng gửi thông tin cần đính chính kèm tiêu đề bài và tài liệu kiểm chứng tới dj@kcxu.live hoặc gọi (408) 506-1772.',
      logHeading: 'Nhật Ký Đính Chính Đã Công Bố',
      reviewedLabel: 'Cập nhật',
      emptyLog:
        'Hiện chưa có mục đính chính nào. Khi có đính chính dữ kiện cho bất kỳ bản tin hay podcast nào, thông tin sẽ được lưu vĩnh viễn tại đây.',
    },
    footer: {
      blurb:
        'Bản tin ưu tiên nguồn gốc, chứng cứ 100% cho KCXU 92.7 FM. Mọi dữ kiện dẫn thẳng tới hai cơ quan độc lập và có xác nhận của hai bàn biên tập.',
      sectionsHeading: 'Chuyên Mục & Âm Thanh',
      standardsHeading: 'Chuẩn Mực & Kết Nối',
      aiFooterNote:
        'Tóm tắt có AI hỗ trợ, giọng đọc podcast/video do AI tạo và bản dịch máy (tiếng Anh là bản gốc). Loại trừ tin một nguồn và bài ý kiến.',
      ownerNote: 'Quản lý đài: Manu Martinez ·',
      editionUpdated: 'Ấn bản cập nhật',
    },
  },

  zh: {
    skipToContent: '跳至正文内容',
    mastheadTagline: '信源优先、100% 证据核实的新闻与广播简报 ·',
    dailyEdition: '每日核实版',
    updatedLabel: '更新于',
    verifiedStoriesWord: '条核实报道',
    listenLive: '在线收听',
    callIn: '致电电台',
    nav: {
      front: '首页',
      local: '本地',
      regional: '区域',
      state: '加州',
      national: '全美',
      global: '国际',
      standards: '编辑准则',
      podcast: '播客',
      links: '常用链接',
      about: '关于我们',
      corrections: '更正记录',
    },
    sections: {
      local: {
        name: '本地',
        subtitle: '圣何塞 / 圣克拉拉县与门多西诺县',
        description: '来自圣何塞、圣克拉拉县、尤凯亚及门多西诺县的 100% 证据核实本地报道。',
      },
      regional: {
        name: '区域',
        subtitle: '旧金山湾区与北加州',
        description: '覆盖旧金山湾区与北加州的核实区域报道。',
      },
      state: {
        name: '加州',
        subtitle: '加利福尼亚州',
        description: '加州全州立法、能源、水资源、住房与公共事务核实报道。',
      },
      national: {
        name: '全美',
        subtitle: '美国国内',
        description: '由两家及以上独立出版机构证实的美国国内重要新闻。',
      },
      global: {
        name: '国际',
        subtitle: '全球',
        description: '经独立国际媒体交叉核实的全球新闻与外交动态。',
      },
    },
    machineTranslationNotice:
      '机器翻译；英文版为原文（machine translation; the English is the original）。',
    viewEnglishOriginal: '查看英文原文',
    missingStoryTranslation: '此新闻暂未提供中文翻译；当前显示英文原文。',
    topDispatch: '头条简报',
    curatedStories: '条核实报道',
    proofBadge: (n) => `100% 证据核实 · ${n}家独立媒体`,
    proofPercentBadge: '100% 证据 · 信源优先',
    approvalLabels: { twoDesk: '双编辑台签核', preapproved: '预批准媒体' },
    sourcesFirstLabel: '原始信源',
    jumpTo: '快速跳转：',
    leadPrefix: '头条',
    furtherFacts: (n) => `更多核实要点（共 ${n} 条）`,
    allFactsLink: (n) => `查看全部 ${n} 条事实与引文证据 →`,
    verifiedFactsHeading: (n) => `核实事实与原文证据（${n} 条）`,
    factsSummaryNote: '每条事实均附链接原页的逐字引文证据',
    factsInEnglishNote: '原文证据引文与核实事实保留英文原语言以供逐字对照。',
    proofQuoteLabel: '证据引文',
    originalSources: '原始信源：',
    readFullStory: '查看证据与事实',
    editionRundown: '本期导览',
    watchDailyBriefing: '观看每日视频简报',
    allSectionCoverage: (name) => `查看全部${name}报道`,
    noStoriesInTier: (name) =>
      `今日「${name}」板块暂无符合证据核实规则的报道。Kcxu.news 要求两家独立媒体、每条事实附原文引文，并通过双编辑台签核或来自预批准媒体。`,
    emptyEditionTitle: '本期尚无报道通过证据核实与发布审核',
    emptyEditionBody:
      'Kcxu.news 仅在每条事实通过两家独立媒体的原文引文校验，并获双编辑台签核或来自 KCXU 预批准媒体时才发布网页报道；视频、音频与电子报始终需要双编辑台签核。',
    emptyEditionCta: '阅读编辑准则与证据规则 →',
    emptyEditionPendingLabel: '证据校验与双编辑台签核门控已启用',
    storyCount: (n) => `${n} 条报道`,
    factsCount: (n) => `${n} 条事实`,
    outletsCount: (n) => `${n} 个信源`,
    storyAudio: {
      listenSummary: '收听新闻摘要',
      listenPlain: '收听简明版语音',
      downloadMp3: 'MP3 音频',
      directLink: '下载 MP3',
      aiVoiceNote: '由 AI 根据核实事实生成的语音播报',
      aiVoiceTranslatedNote: '由 AI 根据核实事实生成的语音播报（机器翻译）',
      playerAriaLabel: (headline) => `新闻摘要语音：${headline}`,
    },
    briefing: {
      badge: '每日视频简报',
      heading: '今日新闻室简报',
      description:
        '观看今日涵盖本地、区域、加州、全美与国际核实新闻的语音简报。默认开启字幕；旁白由 AI 严格基于核实事实生成。',
      duration: '时长',
      aiCaptionsNote: 'AI 生成旁白 · 含字幕',
      transcriptTitle: (n) => `字幕文字稿（${n} 段）`,
      toggle: '展开/收起',
      downloadSrt: '下载 .SRT 字幕',
      downloadMp4: '下载 MP4',
      footerNote: 'KCXU 92.7 FM · 基于核实证据的每日简报',
    },
    standards: {
      kicker: '编辑准则 · SPJ 新闻伦理守则',
      heading: '信源优先。100% 证据核实后再发布。',
      readFullStandards: '阅读完整编辑准则 →',
      readAbout: '关于我们',
      correctionsLog: '更正记录',
      p1Title: '01 · 信源链接置于最前',
      p1Body:
        '每张新闻卡片与详情页都将原始媒体链接放在摘要之前，标明媒体名称与发布日期，方便读者直接核对原报道。',
      p2Title: '02 · 100% 证据与双独立媒体',
      p2Body:
        '绝不刊登单一信源报道。每条事实均附链接原页逐字引文，核心事实须有两家独立媒体引文佐证。',
      p3Title: '03 · 客观中立 · 双编辑台或预批准标注',
      p3Body:
        '使用平实中立措辞，排除评论与情绪标签。每篇报道均标注放行方式：双编辑台签核或预批准媒体；视频、音频与电子报始终须经双编辑台签核。',
    },
    standardsPage: {
      kicker: 'KCXU 92.7 FM · 具有约束力的新闻室宪章',
      title: '编辑准则',
      subtitle:
        '客观、基于事实的报道高于速度、传播与外观。每篇报道均通过 100% 引文证据校验，并清晰标注双编辑台签核或预批准媒体放行。',
      charterNotice: '直接构建自 EDITORIAL-STANDARDS.md',
      unbiasedCalloutKicker: '核心承诺',
      unbiasedCalloutTitle: '无偏见报道（Unbiased Reporting）',
      unbiasedCalloutBody:
        '平实、中立的语言；对所有政党、候选人、团体、公司与国家一视同仁；严格区分事实、主张与预测。',
      englishOriginalNote: '以下为具有约束力的英文原版编辑准则（EDITORIAL-STANDARDS.md）：',
    },
    storyPage: {
      briefCrumb: '证据与事实',
      sourcePublished: '最新信源发布：',
      editionLabel: '版次：',
      primarySourcesTitle: (n) => `原始信源优先（${n}）`,
      primarySourcesNote: '打开原始报道即可逐条核对以下事实',
      externalLinks: '原始媒体',
      publishedLabel: '发布于',
      readAt: (outlet) => `前往 ${outlet} 阅读原文`,
      viewProofAt: (outlet) => `前往 ${outlet} 核对引文`,
      correctionsPrompt:
        '以上每条事实均附直接引文证据并遵循编辑准则。如发现错误，请查看我们的',
      correctionsLink: '更正政策',
      standardsLink: '编辑准则',
      previous: '上一条',
      next: '下一条',
      exploreOther: '浏览其他板块',
    },
    podcast: {
      kicker: '音频简报与 RSS 订阅',
      title: 'KCXU 92.7 FM News',
      subtitle: '每日精选音频新闻简报，涵盖本地、区域、加州、全美与国际动态。',
      aiDisclosureTitle: 'AI 语音旁白声明',
      aiDisclosureBody:
        'KCXU 92.7 FM News 播客的语音旁白由 AI 严格根据核实事实生成。每条报道均可在 Kcxu.news 追溯原始媒体。',
      subscribeRss: '通过播客 RSS 订阅',
      rssFeedLabel: 'RSS 订阅地址：',
      episodesHeading: (n) => `全部节目（${n}）`,
      downloadMp3: '下载 MP3',
      showTimesLabel: '广播播出时间：',
      noEpisodes:
        '本期暂未发布经签核的播客节目。每日简报通过证据校验与编辑签核后将自动显示于此。',
      listenLiveCta: '在线收听 KCXU 92.7 FM',
    },
    linksPage: {
      kicker: 'KCXU 92.7 FM · 快捷导航',
      title: '电台链接与联系方式',
      subtitle:
        '在线收听直播、致电演播室、关注社区议题与活动、查阅编辑准则、关注社交媒体或订阅每日新闻播客。',
      listenTitle: '在线收听直播 (kcxu.live)',
      listenDesc: '随时随地在线收听 KCXU 92.7 FM 实时广播。',
      callTitle: '致电演播室',
      callDesc: '手机一键直拨 KCXU 92.7 FM 听众热线。',
      podcastTitle: 'KCXU 92.7 FM News 播客',
      podcastDesc: '收听每日 AI 播报新闻，或通过 RSS 在播客应用中订阅。',
      standardsTitle: '编辑准则与证据规则',
      standardsDesc: '阅读基于 SPJ 伦理守则的无偏见报道承诺与 100% 证据核实规则。',
      communityHeading: '电台与社区中心',
      issuesTitle: '社区脉搏与本地议题',
      issuesDesc: '参与和关注 KCXU 聚焦的社区话题。',
      scheduleTitle: '节目时间表',
      scheduleDesc: '查看近期播出安排与节目时段。',
      eventsTitle: '社区活动',
      eventsDesc: '本地活动与电台公告。',
      socialHeading: '关注 KCXU 92.7 FM',
      showTimesHeading: '节目播出时间',
      emailLabel: '电台邮箱',
      shortUrlLabel: '短链接：',
    },
    callPage: {
      kicker: 'KCXU 92.7 FM · 听众热线',
      title: '致电 KCXU 92.7 FM',
      subtitle: '在手机上点击下方号码即可直接拨打电台热线。',
      tapToCall: '拨打 (408) 506-1772',
      showTimesHeading: '直播节目时间',
      emailHeading: '或发送电子邮件',
      listenWhileWaiting: '前往 kcxu.live 在线收听',
      backToLinks: '查看全部 KCXU 链接',
    },
    about: {
      kicker: 'KCXU 92.7 FM · 编辑透明准则',
      title: '关于 Kcxu.news',
      subtitle:
        '了解我们如何采集新闻、逐条附原文引文核实、经双编辑台签核并在五大板块发布。',
      gatheringHeading: '新闻如何采集',
      gatheringIntro: '每期 Kcxu.news 分为五个地理新闻板块：',
      gatheringOutro:
        '我们的新闻室流程检视本地、区域、加州、全国与国际权威媒体源。每条新闻上线前均由校验程序重读链接与逐字引文，并须经准则编辑与公正编辑双方签核。',
      rulesHeading: '证据与信源规则',
      r1Title: '信源链接最优先：',
      r1Body: '每张卡片与详情页都在摘要之前呈现可点击的原始媒体链接与日期。',
      r2Title: '双独立媒体与 100% 证据：',
      r2Body: '绝不刊登单一信源报道；每条事实均附逐字引文，核心事实须有两家独立媒体佐证。',
      r3Title: '排除评论，不复制原文与图片：',
      r3Body: '自动拒绝评论/社论链接，坚持平实中立措辞，绝不搬运原文或他站图片徽标。',
      r4Title: '如实留空，绝不使用示例：',
      r4Body: '若某板块今日无符合证据规则的新闻，我们如实说明，构建中绝不包含示例报道。',
      aiKicker: '透明披露',
      aiHeading: 'AI 辅助新闻室、AI 旁白与机器翻译',
      aiP1: 'Kcxu.news 采用 AI 辅助工作流收集公开源、核验引文并提供多语种机器翻译（始终以英文版为原文）。',
      aiP2: '每日视频简报与 KCXU 92.7 FM News 播客采用严格基于核实事实的 AI 生成旁白，并由人工在发布前审核。',
      stationKicker: '电台信息',
      stationHeading: 'KCXU 92.7 FM 资料',
      stationNote: '以下为 KCXU, Inc. 提供的正式电台与持牌机构资料。',
      viewStandards: '阅读完整编辑准则 →',
      viewCorrections: '查看更正政策与记录 →',
    },
    corrections: {
      kicker: '公开问责',
      title: '更正政策与记录',
      subtitle:
        '准确是公共新闻的基石。若在事实、日期、归因、翻译或字幕中出现差错，我们将及时公开更正并写明原错与正确内容。',
      policyHeading: '更正处理方式',
      p1Title: '不悄然修改事实：',
      p1Body: '涉及事实、数字、姓名、来源或字幕的实质性错误，均在下方日志中附时间公开说明。',
      p2Title: '同步信源更正：',
      p2Body: '如原发媒体发布更正或撤稿，我们将及时更新简报并在此记录。',
      p3Title: '区分轻微排版调整：',
      p3Body: '不改变原意的标点或格式微调不计入事实更正日志。',
      reportHeading: '反馈错误',
      reportBody:
        '请将新闻标题、具体错误内容及相关依据发送至 dj@kcxu.live，或致电 (408) 506-1772。',
      logHeading: '已发布更正日志',
      reviewedLabel: '核查日期',
      emptyLog:
        '目前尚无已发布的更正记录。今后任何版次、播客或视频简报的事实更正都将永久留存于此。',
    },
    footer: {
      blurb:
        'KCXU 92.7 FM 信源优先、100% 证据核实的新闻摘要与每日广播简报。每条报道均直链独立媒体并经双编辑台签核。',
      sectionsHeading: '新闻板块与音频',
      standardsHeading: '准则与联系',
      aiFooterNote:
        '本网站采用 AI 辅助摘要、AI 生成音视频旁白及机器翻译（英文为原文），排除单一信源与评论文章。',
      ownerNote: '台长：Manu Martinez ·',
      editionUpdated: '本期更新于',
    },
  },

  tl: {
    skipToContent: 'Lumaktaw sa pangunahing nilalaman',
    mastheadTagline: 'Unang pinagkukunan at 100% patunay na balita para sa',
    dailyEdition: 'Araw-Araw na Edisyon',
    updatedLabel: 'Na-update',
    verifiedStoriesWord: 'napatunayang balita',
    listenLive: 'Makinig Live',
    callIn: 'Tumawag',
    nav: {
      front: 'Pangunahin',
      local: 'Lokal',
      regional: 'Rehiyon',
      state: 'Estado',
      national: 'Pambansa',
      global: 'Pandaigdig',
      standards: 'Pamantayan',
      podcast: 'Podcast',
      links: 'Mga Link',
      about: 'Tungkol',
      corrections: 'Pagwawasto',
    },
    sections: {
      local: {
        name: 'Lokal',
        subtitle: 'San Jose / Santa Clara County at Mendocino',
        description:
          'Mga napatunayang lokal na balita mula sa San Jose, Santa Clara County, Ukiah, at Mendocino County.',
      },
      regional: {
        name: 'Rehiyon',
        subtitle: 'San Francisco Bay Area at Hilagang California',
        description:
          'Mga napatunayang balita sa San Francisco Bay Area at Hilagang California.',
      },
      state: {
        name: 'Estado',
        subtitle: 'California',
        description:
          'Mga ulat sa buong California tungkol sa batas, enerhiya, tubig, pabahay, at kapakanang pampubliko.',
      },
      national: {
        name: 'Pambansa',
        subtitle: 'Estados Unidos',
        description:
          'Mga pangunahing balita sa Estados Unidos na sinusuportahan ng dalawa o higit pang independiyenteng tagapaglathala.',
      },
      global: {
        name: 'Pandaigdig',
        subtitle: 'Mundo',
        description:
          'Mga pandaigdigang balita at ugnayang diplomatiko na bineripika sa mga independiyenteng newsroom.',
      },
    },
    machineTranslationNotice:
      'Salin ng makina; ang Ingles ang orihinal (machine translation; the English is the original).',
    viewEnglishOriginal: 'Tingnan ang orihinal sa Ingles',
    missingStoryTranslation:
      'Wala pang salin sa Tagalog para sa balitang ito; ipinapakita ang orihinal na Ingles.',
    topDispatch: 'Pangunahing Ulat',
    curatedStories: 'napatunayang balita',
    proofBadge: (n) => `100% Patunay · ${n} tagapaglathala`,
    proofPercentBadge: '100% patunay · Pinagkukunan muna',
    approvalLabels: { twoDesk: 'Dalawang desk review', preapproved: 'Pre-approved outlets' },
    sourcesFirstLabel: 'Mga Pangunahing Pinagkukunan',
    jumpTo: 'Pumunta sa:',
    leadPrefix: 'Pangunahin',
    furtherFacts: (n) => `Karagdagang Napatunayang Detalye (${n} kabuuan)`,
    allFactsLink: (n) => `Lahat ng ${n} detalye at patunay →`,
    verifiedFactsHeading: (n) => `Mga Napatunayang Detalye at Sipi ng Patunay (${n})`,
    factsSummaryNote: 'Bawat detalye ay may direktang sipi mula sa naka-link na pinagkukunan',
    factsInEnglishNote: 'Ipinapakita ang eksaktong sipi ng patunay at detalye sa orihinal na Ingles.',
    proofQuoteLabel: 'Sipi ng patunay',
    originalSources: 'Mga Pangunahing Pinagkukunan:',
    readFullStory: 'Tingnan ang patunay at detalye',
    editionRundown: 'Talaan ng Edisyon',
    watchDailyBriefing: 'Panoorin ang Araw-Araw na Video Briefing',
    allSectionCoverage: (name) => `Lahat ng balitang ${name}`,
    noStoriesInTier: (name) =>
      `Walang balitang pumasa sa patakaran ng patunay sa ${name} ngayong araw. Kinakailangan ng Kcxu.news ang dalawang independiyenteng tagapaglathala, eksaktong sipi, at clearance mula sa dalawang desk o pre-approved outlets.`,
    emptyEditionTitle: 'Wala pang balitang pumasa sa pagsusuri ng patunay at clearance',
    emptyEditionBody:
      'Naglalathala lamang ang Kcxu.news ng balita sa website matapos mapatunayan ang bawat detalye sa dalawang independiyenteng tagapaglathala at maaprubahan ng dalawang desk o mula sa mga pre-approved outlet. Kailangan pa rin ng dalawang desk para sa video, audio, at email.',
    emptyEditionCta: 'Basahin ang Pamantayang Editoryal at Patakaran sa Patunay →',
    emptyEditionPendingLabel: 'Aktibo ang Pagsusuri ng Patunay at Dalawang Desk Sign-Off',
    storyCount: (n) => `${n} balita`,
    factsCount: (n) => `${n} detalye`,
    outletsCount: (n) => `${n} pinagkukunan`,
    storyAudio: {
      listenSummary: 'Pakinggan ang buod',
      listenPlain: 'Pakinggan sa payak na wika',
      downloadMp3: 'Audio na MP3',
      directLink: 'I-download ang MP3',
      aiVoiceNote: 'Boses na AI-generated mula sa mga napatunayang detalye',
      aiVoiceTranslatedNote: 'Boses na AI-generated mula sa mga napatunayang detalye (salin ng makina)',
      playerAriaLabel: (headline) => `Audio na buod para sa: ${headline}`,
    },
    briefing: {
      badge: 'Araw-Araw na Video Briefing',
      heading: 'Ulat ng Newsroom Ngayong Araw',
      description:
        'Panoorin ang buod ngayong araw tungkol sa Lokal, Rehiyon, Estado, Pambansa, at Pandaigdig. Naka-on ang mga caption; AI-generated ang boses mula sa napatunayang detalye.',
      duration: 'Haba',
      aiCaptionsNote: 'AI-generated na pagsasalaysay · May caption',
      transcriptTitle: (n) => `Transcript ng Caption (${n} bahagi)`,
      toggle: 'Ipakita/itago',
      downloadSrt: 'I-download ang .SRT caption',
      downloadMp4: 'I-download ang MP4',
      footerNote: 'KCXU 92.7 FM · Araw-araw na ulat batay sa patunay',
    },
    standards: {
      kicker: 'Pamantayang Editoryal · SPJ Code of Ethics',
      heading: 'Pinagkukunan Muna. 100% Patunay Bago Ilathala.',
      readFullStandards: 'Basahin ang Buong Pamantayan →',
      readAbout: 'Tungkol',
      correctionsLog: 'Talaan ng Pagwawasto',
      p1Title: '01 · Nauuna ang mga Pinagkukunan',
      p1Body:
        'Sa bawat card at pahina ng balita, nauuna sa buod ang mga clickable na link sa orihinal na tagapaglathala na may pangalan at petsa.',
      p2Title: '02 · 100% Patunay at Dalawang Tagapaglathala',
      p2Body:
        'Hindi inilalathala ang iisang pinagkukunan. Bawat detalye ay may eksaktong sipi at ang pangunahing pahayag ay may sipi mula sa dalawang independiyenteng outlet.',
      p3Title: '03 · Walang Kinikilingan · Dalawang Desk o Pre-Approved',
      p3Body:
        'Simple at neutral na salita, walang opinyon. May malinaw na label ang bawat balita kung dumaan sa dalawang desk o pre-approved outlets. Kailangan pa rin ng dalawang desk para sa video, audio, at email.',
    },
    standardsPage: {
      kicker: 'KCXU 92.7 FM · Opisyal na Patakaran ng Newsroom',
      title: 'Pamantayang Editoryal',
      subtitle:
        'Ang patas at makatotohanang pag-uulat ay mas mahalaga kaysa bilis, dami ng mambabasa, o hitsura. Bawat balita ay dumadaan sa 100% patunay at may malinaw na label ng clearance.',
      charterNotice: 'Direktang hango sa EDITORIAL-STANDARDS.md',
      unbiasedCalloutKicker: 'Pangunahing Pangako',
      unbiasedCalloutTitle: 'Patas at Walang Kinikilingang Pag-uulat (Unbiased Reporting)',
      unbiasedCalloutBody:
        'Simple at neutral na mga salita. Pantay na pagsusuri para sa bawat partido, kandidato, grupo, kumpanya, at bansa.',
      englishOriginalNote:
        'Nasa ibaba ang opisyal na tekstong Ingles ng EDITORIAL-STANDARDS.md:',
    },
    storyPage: {
      briefCrumb: 'Patunay at Detalye',
      sourcePublished: 'Pinakabagong petsa ng pinagkukunan:',
      editionLabel: 'Edisyon:',
      primarySourcesTitle: (n) => `Mga Pangunahing Pinagkukunan Muna (${n})`,
      primarySourcesNote: 'Buksan ang orihinal na ulat upang suriin ang bawat detalye sa ibaba',
      externalLinks: 'Orihinal na tagapaglathala',
      publishedLabel: 'Inilathala',
      readAt: (outlet) => `Basahin sa ${outlet}`,
      viewProofAt: (outlet) => `Suriin ang sipi sa ${outlet}`,
      correctionsPrompt:
        'Bawat detalye sa itaas ay nakakabit sa direktang sipi at sumusunod sa aming Pamantayang Editoryal. May nakitang mali? Tingnan ang aming',
      correctionsLink: 'Patakaran sa Pagwawasto',
      standardsLink: 'Pamantayang Editoryal',
      previous: 'Nakaraan',
      next: 'Susunod',
      exploreOther: 'Tingnan ang Ibang Kategorya',
    },
    podcast: {
      kicker: 'Audio Briefing at RSS Feed',
      title: 'KCXU 92.7 FM News',
      subtitle:
        'Mga araw-araw na audio briefing para sa Lokal, Rehiyon, Estado ng California, Pambansa, at Pandaigdig.',
      aiDisclosureTitle: 'Paunawa sa AI-Generated na Pagsasalaysay',
      aiDisclosureBody:
        'Ang boses sa podcast ng KCXU 92.7 FM News ay AI-generated mula sa mga napatunayang detalye. Nakalink ang bawat balita sa orihinal na outlet sa Kcxu.news.',
      subscribeRss: 'Mag-subscribe gamit ang Podcast RSS',
      rssFeedLabel: 'URL ng RSS Feed:',
      episodesHeading: (n) => `Mga Episode (${n})`,
      downloadMp3: 'I-download ang MP3',
      showTimesLabel: 'Oras ng Programa:',
      noEpisodes:
        'Wala pang naaprubahang episode ng podcast sa edisyong ito. Lalabas ito kapag pumasa na sa patunay at pag-apruba.',
      listenLiveCta: 'Makinig Live sa KCXU 92.7 FM',
    },
    linksPage: {
      kicker: 'KCXU 92.7 FM · Mabilisang Direktoryo',
      title: 'Mga Link at Pakikipag-ugnayan sa Estasyon',
      subtitle:
        'Makinig nang live, tumawag sa studio, tingnan ang mga isyu at kaganapan sa komunidad, basahin ang aming pamantayang editoryal, o mag-subscribe sa podcast.',
      listenTitle: 'Makinig Live (kcxu.live)',
      listenDesc: 'I-stream nang live ang KCXU 92.7 FM kahit saan.',
      callTitle: 'Tumawag sa Studio',
      callDesc: 'Tawagan ang linya ng KCXU 92.7 FM sa isang tap lang.',
      podcastTitle: 'Podcast ng KCXU 92.7 FM News',
      podcastDesc: 'Pakinggan ang pang-araw-araw na ulat o mag-subscribe gamit ang RSS.',
      standardsTitle: 'Pamantayang Editoryal at Patakaran sa Patunay',
      standardsDesc: 'Basahin ang aming pangako sa patas na pag-uulat at 100% patunay.',
      communityHeading: 'Estasyon at Komunidad',
      issuesTitle: 'Community Pulse at Lokal na Isyu',
      issuesDesc: 'Ibahagi at subaybayan ang mga isyung tinatalakay sa KCXU.',
      scheduleTitle: 'Iskedyul ng Programa',
      scheduleDesc: 'Tingnan ang mga darating na programa at oras ng ere.',
      eventsTitle: 'Mga Kaganapan sa Komunidad',
      eventsDesc: 'Lokal na kaganapan at anunsyo ng estasyon.',
      socialHeading: 'Sundan ang KCXU 92.7 FM',
      showTimesHeading: 'Oras ng Programa',
      emailLabel: 'Email ng Estasyon',
      shortUrlLabel: 'Maikling link:',
    },
    callPage: {
      kicker: 'KCXU 92.7 FM · Linya ng Tagapakinig',
      title: 'Tumawag sa KCXU 92.7 FM',
      subtitle: 'I-tap ang numero sa ibaba sa iyong telepono upang direktang tumawag sa estasyon.',
      tapToCall: 'Tumawag sa (408) 506-1772',
      showTimesHeading: 'Oras ng Live na Programa',
      emailHeading: 'O Magpadala ng Email',
      listenWhileWaiting: 'Makinig Live sa kcxu.live',
      backToLinks: 'Tingnan ang lahat ng link ng KCXU',
    },
    about: {
      kicker: 'KCXU 92.7 FM · Editorial Transparency',
      title: 'Tungkol sa Kcxu.news',
      subtitle:
        'Paano kinokolekta, pinapatunayan ng eksaktong sipi, sinusuri ng dalawang desk, at inilalathala ang mga balita sa limang kategorya.',
      gatheringHeading: 'Paano Kinokolekta ang mga Balita',
      gatheringIntro: 'Nakaayos ang bawat edisyon ng Kcxu.news sa limang kategorya ng balita:',
      gatheringOutro:
        'Sinusuri ng aming newsroom pipeline ang mga mapagkakatiwalaang lokal, panrehiyon, pang-estado, pambansa, at pandaigdigang outlet. Bago mailathala ang anumang balita, sinusuri muli ang bawat link at sipi at kinakailangan ang pag-apruba ng dalawang desk.',
      rulesHeading: 'Mga Panuntunan sa Patunay at Pinagkukunan',
      r1Title: 'Nauuna ang mga pinagkukunan:',
      r1Body:
        'Nasa itaas ng buod ang mga clickable na link sa orihinal na outlet kasama ang pangalan at petsa.',
      r2Title: 'Dalawang independiyenteng outlet at 100% patunay:',
      r2Body:
        'Hindi inilalathala ang iisang pinagkukunan. Bawat detalye ay may eksaktong sipi at ang pangunahing pahayag ay may sipi mula sa dalawang outlet.',
      r3Title: 'Walang opinyon, walang kinopyang artikulo o larawan:',
      r3Body:
        'Tinanggihan ang mga URL ng opinyon; simple at neutral ang salita, walang kinokopyang artikulo o larawan.',
      r4Title: 'Tapat na bakanteng kategorya:',
      r4Body:
        'Kung walang balitang pumasa sa patakaran ng patunay ngayong araw, malinaw naming sinasabi ito at walang sample na balita.',
      aiKicker: 'Pagbubunyag',
      aiHeading: 'AI-Assisted Newsroom, AI Narration at Salin ng Makina',
      aiP1: 'Gumagamit ang Kcxu.news ng AI-assisted workflow para sa pagkolekta ng feed, pagsusuri ng sipi, at salin ng makina sa Espanyol, Vietnamese, Tsino, at Tagalog (ang Ingles ang orihinal).',
      aiP2: 'Gumagamit ng AI-generated na pagsasalaysay ang video briefing at podcast batay lamang sa napatunayang detalye.',
      stationKicker: 'Detalye ng Estasyon',
      stationHeading: 'Impormasyon ng KCXU 92.7 FM',
      stationNote:
        'Opisyal na detalye ng estasyon at lisensyado na ibinigay ng KCXU, Inc.',
      viewStandards: 'Basahin ang Buong Pamantayang Editoryal →',
      viewCorrections: 'Tingnan ang Patakaran at Talaan ng Pagwawasto →',
    },
    corrections: {
      kicker: 'Pananagutan',
      title: 'Patakaran at Talaan ng Pagwawasto',
      subtitle:
        'Ang katumpakan ang pundasyon ng pamamahayag. Kapag nagkamali sa detalye, petsa, pinagkukunan, salin, o caption, agad naming itinatama at itinatala kung ano ang mali at ano ang tama rito.',
      policyHeading: 'Paano Namin Pinamamahalaan ang Pagwawasto',
      p1Title: 'Walang tahimik na pagbabago:',
      p1Body:
        'Ang mga mahalagang pagkakamali sa detalye, numero, pangalan, o caption ay hayagang itinatama na may petsa sa talaan sa ibaba.',
      p2Title: 'Mga update mula sa pinagkukunan:',
      p2Body:
        'Kung naglabas ng pagwawasto ang orihinal na outlet, ina-update namin ang aming buod at itinatala rito.',
      p3Title: 'Kaibahan sa maliliit na typo:',
      p3Body:
        'Hindi itinatala bilang pagwawasto ng detalye ang maliliit na bantas o formatting na hindi nagbabago ng kahulugan.',
      reportHeading: 'Mag-ulat ng Pagwawasto',
      reportBody:
        'Magpadala ng ulat kasama ang pamagat ng balita at dokumentasyon sa dj@kcxu.live o tumawag sa (408) 506-1772.',
      logHeading: 'Talaan ng mga Nailathalang Pagwawasto',
      reviewedLabel: 'Sinuri',
      emptyLog:
        'Wala pang naitalang pagwawasto sa ngayon. Kapag may nailabas na pagwawasto, mananatili itong nakatala rito.',
    },
    footer: {
      blurb:
        'Mga buod na inuuna ang pinagkukunan at 100% patunay para sa KCXU 92.7 FM. Bawat detalye ay nakalink sa independiyenteng outlet at dumaan sa dalawang desk sign-off.',
      sectionsHeading: 'Mga Kategorya at Audio',
      standardsHeading: 'Pamantayan at Ugnayan',
      aiFooterNote:
        'Gumagamit ng AI-assisted na buod, AI-generated na pagsasalaysay, at salin ng makina (ang Ingles ang orihinal). Hindi kasama ang iisang pinagkukunan at opinyon.',
      ownerNote: 'Station Manager: Manu Martinez ·',
      editionUpdated: 'Na-update ang edisyon',
    },
  },
};
