import type { Lang } from './i18n';

export const NEWSLETTER_COPY: Record<Lang, {
  nav: string;
  heading: string;
  label: string;
  langLabel: string;
  button: string;
  wikiOpt: string;
  privacy: string;
  placeholder: string;
  done: string;
  name: string;
  sponsors: string;
  ask: string;
  all: string;
  error: string;
  intro: string;
  audioBadge: string;
  audioHeading: string;
  audioNote: string;
  audioDisclosure: string;
  previewHeading: string;
  previewSubtitle: string;
  sourcesLabel: string;
  readMore: string;
  weatherHeading: string;
}> = {
  en: {
    nav: 'Newsletter',
    heading: 'The week’s top verified stories, with embedded audio in your inbox',
    label: 'Your email',
    langLabel: 'Newsletter & embedded audio language',
    button: 'Send Me Top Stories',
    wikiOpt: 'Include KCXU wiki highlights (source-linked, English). Untick to skip.',
    privacy: 'One email a week. Free. Includes spoken audio in your language. Unsubscribe anytime.',
    placeholder: 'you@example.com',
    done: 'You’re on the list.',
    name: 'Your name (optional)',
    sponsors: 'Sponsors supporting KCXU, Inc., which creates this news:',
    ask: 'Pick your top category',
    all: 'All categories',
    error: 'That did not go through. Please check your email address and try again.',
    intro: 'Local, state, national and world news that passed our proof check, plus local weather and embedded spoken audio in your chosen language.',
    audioBadge: 'Embedded Newsletter Audio',
    audioHeading: 'Listen to this edition in your language',
    audioNote: 'Every newsletter carries an embedded spoken-audio briefing in the language you chose for Kcxu.news.',
    audioDisclosure: 'Narration is AI-generated strictly from verified KCXU 92.7 FM reporting.',
    previewHeading: 'Inside this edition’s newsletter',
    previewSubtitle: 'Sources come first in every email, paired with spoken audio in your language.',
    sourcesLabel: 'Sources:',
    readMore: 'Read full proof on Kcxu.news',
    weatherHeading: 'San Jose weather',
  },
  es: {
    nav: 'Boletín',
    heading: 'Las principales noticias verificadas con audio integrado, en tu correo',
    label: 'Tu correo electrónico',
    langLabel: 'Idioma del boletín y del audio integrado',
    button: 'Quiero las noticias',
    wikiOpt: 'Incluir lo destacado de la wiki de KCXU (con fuentes, en inglés). Desmarque para omitir.',
    privacy: 'Un correo por semana. Gratis. Incluye audio en tu idioma. Cancela cuando quieras.',
    placeholder: 'tu@ejemplo.com',
    done: 'Ya estás en la lista.',
    name: 'Tu nombre (opcional)',
    sponsors: 'Patrocinadores que apoyan a KCXU, Inc., creadora de estas noticias:',
    ask: 'Elige tu categoría principal',
    all: 'Todas las categorías',
    error: 'No se pudo enviar. Revisa tu correo e inténtalo de nuevo.',
    intro: 'Noticias locales, estatales, nacionales y del mundo verificadas, más el clima local y audio integrado en tu idioma elegido.',
    audioBadge: 'Audio integrado del boletín',
    audioHeading: 'Escucha esta edición en tu idioma',
    audioNote: 'Cada boletín incluye un resumen de audio integrado en el mismo idioma que elegiste en Kcxu.news.',
    audioDisclosure: 'Narración generada por IA y traducción automática del original en inglés.',
    previewHeading: 'Contenido de esta edición del boletín',
    previewSubtitle: 'Las fuentes originales aparecen primero en cada correo, junto con el audio en tu idioma.',
    sourcesLabel: 'Fuentes:',
    readMore: 'Ver pruebas completas en Kcxu.news',
    weatherHeading: 'El tiempo en San José',
  },
  vi: {
    nav: 'Bản tin',
    heading: 'Tin chính đã kiểm chứng kèm âm thanh tích hợp, gửi đến email của bạn',
    label: 'Email của bạn',
    langLabel: 'Ngôn ngữ bản tin và âm thanh tích hợp',
    button: 'Gửi tin cho tôi',
    wikiOpt: 'Kèm mục nổi bật từ wiki KCXU (có nguồn, bằng tiếng Anh). Bỏ chọn để không nhận.',
    privacy: 'Mỗi tuần một email. Miễn phí. Kèm âm thanh bằng ngôn ngữ của bạn. Hủy bất cứ lúc nào.',
    placeholder: 'ban@vidu.com',
    done: 'Bạn đã đăng ký.',
    name: 'Tên của bạn (không bắt buộc)',
    sponsors: 'Nhà tài trợ ủng hộ KCXU, Inc., đơn vị làm ra bản tin này:',
    ask: 'Chọn mục quan tâm nhất',
    all: 'Tất cả các mục',
    error: 'Chưa gửi được. Vui lòng kiểm tra email và thử lại.',
    intro: 'Tin địa phương, tiểu bang, quốc gia và thế giới đã qua kiểm chứng, kèm thời tiết địa phương và âm thanh tích hợp bằng ngôn ngữ bạn chọn.',
    audioBadge: 'Âm thanh tích hợp trong bản tin',
    audioHeading: 'Nghe bản tin này bằng ngôn ngữ của bạn',
    audioNote: 'Mỗi bản tin đều tích hợp giọng đọc theo đúng ngôn ngữ bạn đã chọn trên Kcxu.news.',
    audioDisclosure: 'Giọng đọc do AI tạo và bản dịch máy từ bản gốc tiếng Anh.',
    previewHeading: 'Nội dung bản tin số này',
    previewSubtitle: 'Liên kết nguồn gốc luôn đứng đầu trong mỗi email, kèm âm thanh theo ngôn ngữ của bạn.',
    sourcesLabel: 'Nguồn tin:',
    readMore: 'Xem đầy đủ chứng cứ trên Kcxu.news',
    weatherHeading: 'Thời tiết San Jose',
  },
  zh: {
    nav: '电子报',
    heading: '每周经核实的重要新闻与内嵌语音播报，直接发到您的邮箱',
    label: '您的电子邮箱',
    langLabel: '电子报与内嵌语音语言',
    button: '订阅重要新闻',
    wikiOpt: '包含 KCXU 维基精选（附来源，英文）。取消勾选即可不接收。',
    privacy: '每周一封。免费。附带您所选语言的语音播报。随时可退订。',
    placeholder: 'you@example.com',
    done: '订阅成功。',
    name: '您的姓名（选填）',
    sponsors: '支持本新闻制作方 KCXU, Inc. 的赞助商：',
    ask: '选择您最关注的类别',
    all: '全部类别',
    error: '提交失败。请检查邮箱地址后重试。',
    intro: '经过查证的本地、州、全国和国际新闻、本地天气，以及您所选语言的内嵌语音播报。',
    audioBadge: '电子报内嵌语音',
    audioHeading: '收听您所选语言的本期播报',
    audioNote: '每期电子报均内置与您在 Kcxu.news 所选语言一致的语音新闻简报。',
    audioDisclosure: '语音由人工智能生成，并由英文原稿机器翻译。',
    previewHeading: '本期电子报内容预览',
    previewSubtitle: '每封邮件均优先列出原始信源链接，并附带您所选语言的语音播报。',
    sourcesLabel: '信源：',
    readMore: '在 Kcxu.news 查看完整证据',
    weatherHeading: '圣何塞天气',
  },
  tl: {
    nav: 'Newsletter',
    heading: 'Mga pangunahing beripikadong balita na may naka-embed na audio, sa inbox mo',
    label: 'Iyong email',
    langLabel: 'Wika ng newsletter at naka-embed na audio',
    button: 'Ipadala ang balita',
    wikiOpt: 'Isama ang mga highlight ng KCXU wiki (may mga source, sa English). I-untick para laktawan.',
    privacy: 'Isang email kada linggo. Libre. May kasamang audio sa iyong wika. Puwedeng huminto anumang oras.',
    placeholder: 'ikaw@halimbawa.com',
    done: 'Nasa listahan ka na.',
    name: 'Pangalan mo (opsyonal)',
    sponsors: 'Mga sponsor na sumusuporta sa KCXU, Inc., ang gumagawa ng balitang ito:',
    ask: 'Piliin ang pangunahing kategorya mo',
    all: 'Lahat ng kategorya',
    error: 'Hindi naipadala. Pakitingnan ang email mo at subukang muli.',
    intro: 'Lokal, pang-estado, pambansa at pandaigdigang balitang beripikado, kasama ang lokal na panahon at naka-embed na audio sa wikang pinili mo.',
    audioBadge: 'Naka-embed na Audio ng Newsletter',
    audioHeading: 'Pakinggan ang edisyong ito sa iyong wika',
    audioNote: 'Bawat newsletter ay may naka-embed na audio sa wikang pinili mo sa Kcxu.news.',
    audioDisclosure: 'Ang pagsasalaysay ay AI-generated at salin ng makina mula sa orihinal na Ingles.',
    previewHeading: 'Nilalaman ng edisyong ito ng newsletter',
    previewSubtitle: 'Nangunguna ang mga sanggunian sa bawat email, kasama ang audio sa iyong wika.',
    sourcesLabel: 'Mga sanggunian:',
    readMore: 'Basahin ang buong patunay sa Kcxu.news',
    weatherHeading: 'Panahon sa San Jose',
  },
};
