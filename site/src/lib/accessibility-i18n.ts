import type { Lang } from './i18n';

export interface AccessibilityCopy {
  navAccessibility: string;
  navTextOnly: string;
  toolbarLabel: string;
  textSizeGroupLabel: string;
  textNormal: string;
  textLarge: string;
  textXLarge: string;
  textNormalLabel: string;
  textLargeLabel: string;
  textXLargeLabel: string;
  highContrast: string;
  highContrastOn: string;
  highContrastOff: string;
  plainLanguage: string;
  plainLanguageOn: string;
  plainLanguageOff: string;
  plainBadge: string;
  plainToggleSummary: string;
  plainNotAvailableStory: string;
  plainActiveNoticeEmpty: string;
  textOnlyShort: string;
  accessibilityShort: string;
  transcriptHeading: string;
  transcriptDownload: string;
  transcriptNotAvailable: string;
  transcriptPodcastNote: string;
  podcastTranscriptTitle: (n: number) => string;
  statusTextSize: (label: string) => string;
  statusContrast: (on: boolean) => string;
  statusPlain: (on: boolean) => string;
  textPage: {
    title: string;
    subtitle: string;
    fullSiteLink: string;
    accessibilityLink: string;
    standardsLink: string;
    podcastLink: string;
    linksPageLink: string;
    callLink: string;
    listenLink: string;
    lowBandwidthNote: string;
    plainHeading: string;
    sourcesHeading: string;
    factsHeading: string;
    proofPrefix: string;
    transcriptsHeading: string;
    emptyEdition: string;
    emptyCategory: (name: string) => string;
    footerNote: string;
  };
  a11yPage: {
    kicker: string;
    title: string;
    subtitle: string;
    commitmentHeading: string;
    commitmentBody: string;
    supportedHeading: string;
    supportedItems: Array<{ title: string; body: string }>;
    notYetHeading: string;
    notYetItems: Array<{ title: string; body: string }>;
    helpHeading: string;
    helpBody: string;
    emailLabel: string;
    phoneLabel: string;
    showTimesLabel: string;
    quickLinksHeading: string;
    openTextOnly: string;
    openStandards: string;
    openPodcast: string;
  };
}

export const A11Y_COPY: Record<Lang, AccessibilityCopy> = {
  en: {
    navAccessibility: 'Accessibility',
    navTextOnly: 'Text-only',
    toolbarLabel: 'Reading and accessibility tools',
    textSizeGroupLabel: 'Text size',
    textNormal: 'A',
    textLarge: 'A+',
    textXLarge: 'A++',
    textNormalLabel: 'Standard text size',
    textLargeLabel: 'Large text size',
    textXLargeLabel: 'Extra-large text size',
    highContrast: 'High contrast',
    highContrastOn: 'High contrast enabled',
    highContrastOff: 'High contrast disabled',
    plainLanguage: 'Plain language',
    plainLanguageOn: 'Plain language view enabled',
    plainLanguageOff: 'Standard reading view enabled',
    plainBadge: 'Plain language',
    plainToggleSummary: 'Read in plain language',
    plainNotAvailableStory:
      'Plain language summary is not yet available for this story; showing the verified standard summary.',
    plainActiveNoticeEmpty:
      'Plain language mode is on. Plain-language summaries appear automatically whenever the newsroom provides them.',
    textOnlyShort: 'Text-only (/text)',
    accessibilityShort: 'Accessibility',
    transcriptHeading: 'Full text transcript',
    transcriptDownload: 'Download transcript (.txt)',
    transcriptNotAvailable: 'Full text transcript will appear here once captions or transcript text are published.',
    transcriptPodcastNote: 'Every published podcast episode includes a full text transcript below its audio player.',
    podcastTranscriptTitle: (n: number) => `Full text transcript (${n} lines)`,
    statusTextSize: (label: string) => `Text size set to ${label}.`,
    statusContrast: (on: boolean) => (on ? 'High contrast mode turned on.' : 'High contrast mode turned off.'),
    statusPlain: (on: boolean) =>
      on ? 'Plain language view turned on.' : 'Standard reading view turned on.',
    textPage: {
      title: 'Text-Only Edition',
      subtitle: 'Low-bandwidth, zero-script, screen-reader friendly news edition for KCXU 92.7 FM.',
      fullSiteLink: 'Full edition',
      accessibilityLink: 'Accessibility',
      standardsLink: 'Editorial Standards',
      podcastLink: 'Podcast & Transcripts',
      linksPageLink: 'Station Links',
      callLink: 'Call in',
      listenLink: 'Listen live (kcxu.live)',
      lowBandwidthNote:
        'No images, no scripts, no embedded players. Designed for slow connections, screen readers, and braille displays.',
      plainHeading: 'Plain language summary',
      sourcesHeading: 'Original sources (first):',
      factsHeading: 'Verified facts & proof quotes:',
      proofPrefix: 'Proof quote',
      transcriptsHeading: 'Latest broadcast transcripts',
      emptyEdition:
        'No stories met the proof and sign-off rule for today’s edition yet. Kcxu.news never fills space with unverified reports or sample stories.',
      emptyCategory: (name: string) => `No ${name} story met the proof rule today.`,
      footerNote: 'Narration is AI-generated when audio/video is published. Questions or accessibility help: dj@kcxu.live.',
    },
    a11yPage: {
      kicker: 'Access for Everyone · WCAG 2.2 AA',
      title: 'Accessibility at Kcxu.news',
      subtitle:
        'KCXU 92.7 FM builds news for every listener and reader—including people who use screen readers, braille displays, keyboards, captions, transcripts, high contrast, larger text, plain language, or low-bandwidth connections.',
      commitmentHeading: 'Our standard',
      commitmentBody:
        'Kcxu.news is built to meet WCAG 2.2 Level AA. Every page uses clean semantic HTML, logical headings, high contrast, visible keyboard focus, and progressive enhancement so reading never requires JavaScript.',
      supportedHeading: 'What is supported today',
      supportedItems: [
        {
          title: 'Screen readers & braille displays',
          body: 'Semantic landmarks (header, nav, main, footer), a single <h1> per page, skip-to-content links, descriptive link labels, alt text on images, and polite ARIA live announcements when display settings change.',
        },
        {
          title: 'Full keyboard navigation & visible focus',
          body: 'Every link, navigation tab, radio player toggle, transcript, and accessibility control works with Tab, Shift+Tab, Enter, and Space, with clear high-contrast focus outlines and generous target sizes.',
        },
        {
          title: 'Deaf & hard of hearing access',
          body: 'Every daily video briefing includes a WebVTT captions track enabled by default, downloadable .srt captions, and a full text transcript. Every published podcast episode includes a full text transcript alongside its audio player.',
        },
        {
          title: 'Low vision & 200% zoom',
          body: 'Built-in Text Size buttons (A, A+, A++) and a High Contrast toggle appear in the top reading bar on every page and save your preference locally. Pages reflow cleanly at 200% browser zoom without horizontal scrolling and respect system high-contrast / forced-colors settings.',
        },
        {
          title: 'Plain language for reading & learning support',
          body: 'Use the Plain Language button in the reading bar (or open the plain-language panel on any story) to view simplified summaries whenever the newsroom provides plain-language versions in the daily feed.',
        },
        {
          title: 'Reduced motion & zero-JavaScript reading',
          body: 'All animations and smooth scrolling turn off automatically when your device requests reduced motion. Every story, source link, proof quote, transcript, and live radio player can be read or opened without JavaScript.',
        },
        {
          title: 'Low-bandwidth text-only edition (/text)',
          body: 'A dedicated text-only page at /text/ (available in all five languages) delivers the full edition with zero images, zero scripts, and zero embedded iframes for slow connections and text browsers.',
        },
        {
          title: 'Five community languages',
          body: 'Available in English, Español, Tiếng Việt, 中文, and Tagalog with proper HTML lang and hreflang attributes and clear machine-translation disclosures.',
        },
      ],
      notYetHeading: 'What is not yet supported',
      notYetItems: [
        {
          title: 'Sign language interpretation (not yet available)',
          body: 'We do not yet produce American Sign Language (ASL) or other sign-language video interpretations for our daily briefings or live broadcasts. Captions and full text transcripts are provided in the meantime.',
        },
        {
          title: 'Real-time live captions on the Radio.co stream',
          body: 'The embedded live Radio.co broadcast stream does not currently include live real-time captions. Recorded daily news videos include synchronized captions and full transcripts, and podcast episodes include full text transcripts.',
        },
        {
          title: 'Third-party source websites',
          body: 'Kcxu.news links directly to original reporting at outside publishers so you can check every fact. We cannot control the accessibility of external publishers’ websites.',
        },
      ],
      helpHeading: 'Ask for help or report an accessibility barrier',
      helpBody:
        'If any part of Kcxu.news, our video briefings, or our podcast is hard to read, hear, or navigate—or if you need a story or transcript in another accessible format—please contact us.',
      emailLabel: 'Email for accessibility help',
      phoneLabel: 'Call the station',
      showTimesLabel: 'Live broadcast hours',
      quickLinksHeading: 'Accessible reading links',
      openTextOnly: 'Open text-only edition (/text)',
      openStandards: 'Read Editorial Standards',
      openPodcast: 'Open Podcast & Transcripts',
    },
  },
  es: {
    navAccessibility: 'Accesibilidad',
    navTextOnly: 'Solo texto',
    toolbarLabel: 'Herramientas de lectura y accesibilidad',
    textSizeGroupLabel: 'Tamaño de texto',
    textNormal: 'A',
    textLarge: 'A+',
    textXLarge: 'A++',
    textNormalLabel: 'Tamaño de texto normal',
    textLargeLabel: 'Tamaño de texto grande',
    textXLargeLabel: 'Tamaño de texto muy grande',
    highContrast: 'Alto contraste',
    highContrastOn: 'Alto contraste activado',
    highContrastOff: 'Alto contraste desactivado',
    plainLanguage: 'Lenguaje sencillo',
    plainLanguageOn: 'Vista de lenguaje sencillo activada',
    plainLanguageOff: 'Vista estándar activada',
    plainBadge: 'Lenguaje sencillo',
    plainToggleSummary: 'Leer en lenguaje sencillo',
    plainNotAvailableStory:
      'El resumen en lenguaje sencillo aún no está disponible para esta noticia; se muestra el resumen estándar.',
    plainActiveNoticeEmpty:
      'El modo de lenguaje sencillo está activado. Los resúmenes simplificados aparecen automáticamente cuando la redacción los publica.',
    textOnlyShort: 'Solo texto (/es/text)',
    accessibilityShort: 'Accesibilidad',
    transcriptHeading: 'Transcripción completa',
    transcriptDownload: 'Descargar transcripción (.txt)',
    transcriptNotAvailable: 'La transcripción completa aparecerá aquí cuando se publiquen los subtítulos o el texto.',
    transcriptPodcastNote: 'Cada episodio de podcast publicado incluye una transcripción completa debajo del reproductor.',
    podcastTranscriptTitle: (n: number) => `Transcripción completa (${n} líneas)`,
    statusTextSize: (label: string) => `Tamaño de texto cambiado a ${label}.`,
    statusContrast: (on: boolean) => (on ? 'Alto contraste activado.' : 'Alto contraste desactivado.'),
    statusPlain: (on: boolean) =>
      on ? 'Vista de lenguaje sencillo activada.' : 'Vista de lectura estándar activada.',
    textPage: {
      title: 'Edición de Solo Texto',
      subtitle: 'Edición de bajo ancho de banda, sin scripts y compatible con lectores de pantalla para KCXU 92.7 FM.',
      fullSiteLink: 'Edición completa',
      accessibilityLink: 'Accesibilidad',
      standardsLink: 'Estándares Editoriales',
      podcastLink: 'Podcast y Transcripciones',
      linksPageLink: 'Enlaces de la estación',
      callLink: 'Llamar',
      listenLink: 'Escuchar en vivo (kcxu.live)',
      lowBandwidthNote:
        'Sin imágenes, sin scripts y sin reproductores incrustados. Diseñada para conexiones lentas, lectores de pantalla y líneas braille.',
      plainHeading: 'Resumen en lenguaje sencillo',
      sourcesHeading: 'Fuentes originales (primero):',
      factsHeading: 'Hechos verificados y citas de prueba:',
      proofPrefix: 'Cita de prueba',
      transcriptsHeading: 'Últimas transcripciones',
      emptyEdition:
        'Ninguna noticia ha cumplido todavía la regla de verificación al 100 % y aprobación doble para la edición de hoy.',
      emptyCategory: (name: string) => `Ninguna noticia de ${name} cumplió hoy la regla de prueba.`,
      footerNote: 'La narración es generada por IA cuando se publica audio o video. Ayuda de accesibilidad: dj@kcxu.live.',
    },
    a11yPage: {
      kicker: 'Acceso para Todos · WCAG 2.2 AA',
      title: 'Accesibilidad en Kcxu.news',
      subtitle:
        'KCXU 92.7 FM crea noticias para todas las personas: lectores de pantalla, líneas braille, navegación por teclado, subtítulos, transcripciones, alto contraste, texto grande, lenguaje sencillo y conexiones lentas.',
      commitmentHeading: 'Nuestro estándar',
      commitmentBody:
        'Kcxu.news está diseñado para cumplir con WCAG 2.2 nivel AA, con HTML semántico limpio, contraste accesible, foco de teclado visible y lectura completa sin necesidad de JavaScript.',
      supportedHeading: 'Qué está disponible hoy',
      supportedItems: [
        {
          title: 'Lectores de pantalla y pantallas braille',
          body: 'Regiones semánticas (header, nav, main, footer), un solo encabezado <h1> por página, enlace para saltar al contenido, texto alternativo en imágenes y avisos ARIA.',
        },
        {
          title: 'Uso completo con teclado y foco visible',
          body: 'Todos los enlaces, botones de tamaño de texto, alto contraste, reproductor de radio y transcripciones funcionan con teclado y muestran un contorno de foco claro.',
        },
        {
          title: 'Personas sordas o con dificultad auditiva',
          body: 'Cada video informativo diario incluye subtítulos WebVTT activados por defecto, archivo .srt descargable y transcripción completa. Cada episodio de podcast incluye su transcripción completa.',
        },
        {
          title: 'Baja visión y zoom al 200 %',
          body: 'Botones de tamaño de texto (A, A+, A++) y modo de alto contraste en todas las páginas, además de diseño adaptable al 200 % de zoom sin desplazamiento horizontal.',
        },
        {
          title: 'Lenguaje sencillo',
          body: 'Botón de lenguaje sencillo en la barra superior para mostrar resúmenes claros cuando la redacción proporciona la versión plain en el boletín diario.',
        },
        {
          title: 'Movimiento reducido y edición sin JavaScript',
          body: 'Respetamos la preferencia del sistema de movimiento reducido y toda la lectura funciona incluso con JavaScript desactivado.',
        },
        {
          title: 'Edición de solo texto (/es/text)',
          body: 'Una versión ultraligera de solo texto sin imágenes ni scripts para conexiones lentas y navegadores asistivos.',
        },
      ],
      notYetHeading: 'Qué aún no está disponible',
      notYetItems: [
        {
          title: 'Interpretación en lengua de señas (aún no disponible)',
          body: 'Todavía no ofrecemos interpretación en lengua de señas (ASL o LSM) en video para los boletines diarios ni transmisiones en vivo. Mientras tanto ofrecemos subtítulos y transcripciones completas.',
        },
        {
          title: 'Subtítulos en tiempo real en la transmisión en vivo Radio.co',
          body: 'La señal de audio en vivo de Radio.co aún no cuenta con subtítulos en tiempo real. Los videos diarios grabados y los episodios de podcast sí incluyen transcripciones.',
        },
        {
          title: 'Sitios web de fuentes externas',
          body: 'Enlazamos directamente a medios externos para verificar cada hecho; no controlamos la accesibilidad de esos sitios.',
        },
      ],
      helpHeading: 'Pedir ayuda o reportar una barrera',
      helpBody:
        'Si alguna página, video o podcast resulta difícil de usar o necesitas una noticia en otro formato accesible, escríbenos o llámanos.',
      emailLabel: 'Correo de ayuda de accesibilidad',
      phoneLabel: 'Teléfono de la estación',
      showTimesLabel: 'Horarios en vivo',
      quickLinksHeading: 'Enlaces de lectura accesible',
      openTextOnly: 'Abrir edición de solo texto',
      openStandards: 'Leer Estándares Editoriales',
      openPodcast: 'Abrir Podcast y Transcripciones',
    },
  },
  vi: {
    navAccessibility: 'Trợ năng',
    navTextOnly: 'Chỉ văn bản',
    toolbarLabel: 'Công cụ đọc và trợ năng',
    textSizeGroupLabel: 'Cỡ chữ',
    textNormal: 'A',
    textLarge: 'A+',
    textXLarge: 'A++',
    textNormalLabel: 'Cỡ chữ tiêu chuẩn',
    textLargeLabel: 'Cỡ chữ lớn',
    textXLargeLabel: 'Cỡ chữ rất lớn',
    highContrast: 'Tương phản cao',
    highContrastOn: 'Đã bật tương phản cao',
    highContrastOff: 'Đã tắt tương phản cao',
    plainLanguage: 'Ngôn ngữ dễ hiểu',
    plainLanguageOn: 'Đã bật chế độ ngôn ngữ dễ hiểu',
    plainLanguageOff: 'Đã bật chế độ đọc tiêu chuẩn',
    plainBadge: 'Ngôn ngữ dễ hiểu',
    plainToggleSummary: 'Đọc bằng ngôn ngữ dễ hiểu',
    plainNotAvailableStory:
      'Bản tóm tắt ngôn ngữ dễ hiểu chưa có cho tin này; đang hiển thị bản tóm tắt chuẩn.',
    plainActiveNoticeEmpty:
      'Chế độ ngôn ngữ dễ hiểu đang bật. Bản tóm tắt dễ hiểu sẽ tự động hiển thị khi tòa soạn cung cấp.',
    textOnlyShort: 'Chỉ văn bản (/vi/text)',
    accessibilityShort: 'Trợ năng',
    transcriptHeading: 'Bản chép lời đầy đủ',
    transcriptDownload: 'Tải bản chép lời (.txt)',
    transcriptNotAvailable: 'Bản chép lời đầy đủ sẽ hiển thị tại đây khi phụ đề hoặc văn bản được xuất bản.',
    transcriptPodcastNote: 'Mỗi tập podcast được xuất bản đều kèm bản chép lời đầy đủ ngay dưới trình phát âm thanh.',
    podcastTranscriptTitle: (n: number) => `Bản chép lời đầy đủ (${n} dòng)`,
    statusTextSize: (label: string) => `Đã đặt cỡ chữ thành ${label}.`,
    statusContrast: (on: boolean) => (on ? 'Đã bật chế độ tương phản cao.' : 'Đã tắt chế độ tương phản cao.'),
    statusPlain: (on: boolean) =>
      on ? 'Đã bật chế độ ngôn ngữ dễ hiểu.' : 'Đã quay lại chế độ đọc chuẩn.',
    textPage: {
      title: 'Phiên Bản Chỉ Văn Bản',
      subtitle: 'Phiên bản tiết kiệm băng thông, không script, thân thiện với trình đọc màn hình cho KCXU 92.7 FM.',
      fullSiteLink: 'Phiên bản đầy đủ',
      accessibilityLink: 'Trợ năng',
      standardsLink: 'Chuẩn Mực Biên Tập',
      podcastLink: 'Podcast & Bản chép lời',
      linksPageLink: 'Liên kết đài',
      callLink: 'Gọi điện',
      listenLink: 'Nghe trực tiếp (kcxu.live)',
      lowBandwidthNote:
        'Không hình ảnh, không script, không khung nhúng. Thiết kế cho mạng chậm, trình đọc màn hình và màn hình chữ nổi Braille.',
      plainHeading: 'Tóm tắt ngôn ngữ dễ hiểu',
      sourcesHeading: 'Nguồn gốc (ưu tiên đầu tiên):',
      factsHeading: 'Dữ kiện xác minh & trích dẫn chứng cứ:',
      proofPrefix: 'Trích dẫn chứng cứ',
      transcriptsHeading: 'Bản chép lời mới nhất',
      emptyEdition:
        'Hôm nay chưa có tin nào vượt qua quy tắc chứng cứ 100% và phê duyệt của hai bàn biên tập.',
      emptyCategory: (name: string) => `Hôm nay chưa có tin ${name} nào đạt quy tắc chứng cứ.`,
      footerNote: 'Giọng đọc được tạo bằng AI khi có âm thanh/video. Hỗ trợ trợ năng: dj@kcxu.live.',
    },
    a11yPage: {
      kicker: 'Tiếp Cận Cho Mọi Người · WCAG 2.2 AA',
      title: 'Trợ Năng Tại Kcxu.news',
      subtitle:
        'KCXU 92.7 FM xây dựng bản tin cho mọi người — gồm người dùng trình đọc màn hình, màn hình chữ nổi Braille, bàn phím, phụ đề, bản chép lời, tương phản cao, chữ lớn, ngôn ngữ dễ hiểu và mạng chậm.',
      commitmentHeading: 'Tiêu chuẩn của chúng tôi',
      commitmentBody:
        'Kcxu.news hướng tới chuẩn WCAG 2.2 mức AA với HTML ngữ nghĩa rõ ràng, độ tương phản cao, tiêu điểm bàn phím dễ thấy và có thể đọc hoàn toàn không cần JavaScript.',
      supportedHeading: 'Những gì đã được hỗ trợ',
      supportedItems: [
        {
          title: 'Trình đọc màn hình & chữ nổi Braille',
          body: 'Cấu trúc vùng ngữ nghĩa rõ ràng, một thẻ <h1> duy nhất mỗi trang, liên kết bỏ qua để vào nội dung chính, văn bản thay thế cho hình ảnh và thông báo ARIA.',
        },
        {
          title: 'Điều hướng hoàn toàn bằng bàn phím',
          body: 'Mọi liên kết, nút cỡ chữ, tương phản cao, trình phát radio và bản chép lời đều dùng được bằng bàn phím với viền tiêu điểm rõ nét.',
        },
        {
          title: 'Người khiếm thính & nghe kém',
          body: 'Mọi video bản tin hàng ngày đều có phụ đề WebVTT mặc định, tệp .srt tải về và bản chép lời đầy đủ. Mọi tập podcast đều có bản chép lời đầy đủ.',
        },
        {
          title: 'Thị lực kém & phóng to 200%',
          body: 'Nút chỉnh cỡ chữ (A, A+, A++) và nút Tương phản cao có trên mọi trang, hiển thị tốt khi phóng to 200% không bị tràn ngang.',
        },
        {
          title: 'Ngôn ngữ dễ hiểu',
          body: 'Chế độ ngôn ngữ dễ hiểu hiển thị bản tóm tắt ngắn gọn khi tòa soạn cung cấp mục plain trong nguồn dữ liệu hàng ngày.',
        },
        {
          title: 'Giảm chuyển động & phiên bản chỉ văn bản (/vi/text)',
          body: 'Tôn trọng cài đặt giảm chuyển động của thiết bị và cung cấp trang chỉ văn bản siêu nhẹ cho kết nối băng thông thấp.',
        },
      ],
      notYetHeading: 'Những gì chưa được hỗ trợ',
      notYetItems: [
        {
          title: 'Ngôn ngữ ký hiệu (chưa có)',
          body: 'Chúng tôi chưa có phiên dịch ngôn ngữ ký hiệu (ASL hoặc ngôn ngữ ký hiệu khác) cho bản tin video hay phát sóng trực tiếp. Hiện đã có phụ đề và bản chép lời đầy đủ.',
        },
        {
          title: 'Phụ đề trực tiếp theo thời gian thực trên Radio.co',
          body: 'Luồng phát thanh trực tiếp Radio.co hiện chưa có phụ đề trực tiếp. Bản tin video ghi sẵn và podcast đều đi kèm bản chép lời đầy đủ.',
        },
        {
          title: 'Trang web của cơ quan báo chí bên ngoài',
          body: 'Chúng tôi dẫn thẳng tới nguồn tin gốc của các báo bên ngoài để kiểm chứng, và không thể kiểm soát tính trợ năng của các trang web đó.',
        },
      ],
      helpHeading: 'Yêu cầu hỗ trợ hoặc báo cáo trở ngại',
      helpBody:
        'Nếu bất kỳ phần nào của Kcxu.news khó đọc, khó nghe hoặc khó điều hướng, hãy liên hệ để chúng tôi hỗ trợ.',
      emailLabel: 'Email hỗ trợ trợ năng',
      phoneLabel: 'Gọi điện tới đài',
      showTimesLabel: 'Giờ phát sóng trực tiếp',
      quickLinksHeading: 'Liên kết đọc dễ tiếp cận',
      openTextOnly: 'Mở phiên bản chỉ văn bản',
      openStandards: 'Đọc Chuẩn Mực Biên Tập',
      openPodcast: 'Mở Podcast & Bản chép lời',
    },
  },
  zh: {
    navAccessibility: '无障碍',
    navTextOnly: '纯文本版',
    toolbarLabel: '阅读与无障碍工具',
    textSizeGroupLabel: '字体大小',
    textNormal: 'A',
    textLarge: 'A+',
    textXLarge: 'A++',
    textNormalLabel: '标准字体',
    textLargeLabel: '大号字体',
    textXLargeLabel: '超大号字体',
    highContrast: '高对比度',
    highContrastOn: '高对比度已开启',
    highContrastOff: '高对比度已关闭',
    plainLanguage: '简明语言',
    plainLanguageOn: '简明语言模式已开启',
    plainLanguageOff: '标准阅读模式已开启',
    plainBadge: '简明语言',
    plainToggleSummary: '阅读简明语言摘要',
    plainNotAvailableStory: '本报道暂未提供简明语言版本，当前显示核实后的标准摘要。',
    plainActiveNoticeEmpty: '简明语言模式已开启。编辑部提供简明语言摘要时将自动显示。',
    textOnlyShort: '纯文本 (/zh/text)',
    accessibilityShort: '无障碍',
    transcriptHeading: '完整文字稿',
    transcriptDownload: '下载文字稿 (.txt)',
    transcriptNotAvailable: '字幕或文字稿发布后，完整文字稿将显示在此处。',
    transcriptPodcastNote: '每期发布的播客节目在播放器下方均提供完整文字稿。',
    podcastTranscriptTitle: (n: number) => `完整文字稿（${n} 行）`,
    statusTextSize: (label: string) => `字体大小已设为${label}。`,
    statusContrast: (on: boolean) => (on ? '已开启高对比度模式。' : '已关闭高对比度模式。'),
    statusPlain: (on: boolean) => (on ? '已开启简明语言视图。' : '已恢复标准阅读视图。'),
    textPage: {
      title: '纯文本版',
      subtitle: '适用于低带宽、零脚本、屏幕阅读器和盲文显示器的 KCXU 92.7 FM 简明新闻版。',
      fullSiteLink: '完整版',
      accessibilityLink: '无障碍说明',
      standardsLink: '编辑准则',
      podcastLink: '播客与文字稿',
      linksPageLink: '电台链接',
      callLink: '致电电台',
      listenLink: '在线收听 (kcxu.live)',
      lowBandwidthNote: '无图片、无脚本、无嵌入播放器，专为低速网络、屏幕阅读器与盲文显示器优化。',
      plainHeading: '简明语言摘要',
      sourcesHeading: '原始信源（优先展示）：',
      factsHeading: '核实事实与证据引文：',
      proofPrefix: '证据引文',
      transcriptsHeading: '最新节目文字稿',
      emptyEdition: '今日尚无报道通过 100% 证据校验与双编辑台签核。Kcxu.news 绝不刊登未经核实的报道或示例新闻。',
      emptyCategory: (name: string) => `今日暂无通过证据标准的${name}报道。`,
      footerNote: '音视频播报采用 AI 语音生成。无障碍协助请联系：dj@kcxu.live。',
    },
    a11yPage: {
      kicker: '全民无障碍 · WCAG 2.2 AA',
      title: 'Kcxu.news 无障碍说明',
      subtitle:
        'KCXU 92.7 FM 致力于让每一位听众与读者都能平等获取新闻，支持屏幕阅读器、盲文显示器、纯键盘操作、字幕、完整文字稿、高对比度、大字体、简明语言以及低带宽纯文本浏览。',
      commitmentHeading: '我们的标准',
      commitmentBody:
        'Kcxu.news 按照 WCAG 2.2 AA 标准构建，采用清晰的语义化 HTML、可读对比度、醒目的键盘焦点轮廓，并在关闭 JavaScript 的情况下仍可完整阅读。',
      supportedHeading: '目前支持的功能',
      supportedItems: [
        {
          title: '屏幕阅读器与盲文显示器',
          body: '提供语义化地标、每页唯一 <h1> 标题、跳转至正文链接、图片替代文本及设置更改的 ARIA 实时语音提示。',
        },
        {
          title: '完整键盘导航与清晰焦点',
          body: '所有链接、阅读工具栏按钮、直播播放器与文字稿均可使用键盘操作并显示高对比度焦点框。',
        },
        {
          title: '听障与重听读者支持',
          body: '每日视频简报默认开启 WebVTT 字幕轨并提供 .srt 下载和完整文字稿；每期播客节目均配有完整文字稿。',
        },
        {
          title: '低视力支持与 200% 缩放',
          body: '每页顶部提供字号调整（A、A+、A++）和高对比度切换按钮；在 200% 浏览器缩放下自动换行，不产生水平滚动。',
        },
        {
          title: '简明语言支持',
          body: '当编辑部在每日数据中提供 plain 简明摘要时，点击“简明语言”即可切换为更易理解的表述。',
        },
        {
          title: '减弱动态效果与纯文本版 (/zh/text)',
          body: '自动遵循系统的“减少动态效果”设置，并提供无图无脚本的 /zh/text 纯文本版以适应低带宽环境。',
        },
      ],
      notYetHeading: '尚未支持的功能',
      notYetItems: [
        {
          title: '手语翻译（暂未提供）',
          body: '目前每日简报与电台直播尚未配备美国手语（ASL）或其他手语视频翻译。现阶段我们提供同步字幕与完整文字稿。',
        },
        {
          title: 'Radio.co 电台直播实时字幕',
          body: '嵌入的 Radio.co 实时音频流暂不支持实时字幕。录制的每日新闻视频和播客节目均附有完整文字稿。',
        },
        {
          title: '外部信源网站',
          body: '为方便核查事实，本站直接链接至外部新闻媒体原报道，我们无法控制第三方网站的无障碍合规情况。',
        },
      ],
      helpHeading: '寻求帮助或反馈障碍',
      helpBody: '如果您在阅读、收听或浏览 Kcxu.news 时遇到任何障碍，或需要其他无障碍格式的内容，请联系我们。',
      emailLabel: '无障碍协助邮箱',
      phoneLabel: '电台热线',
      showTimesLabel: '直播时段',
      quickLinksHeading: '无障碍快捷入口',
      openTextOnly: '打开纯文本版',
      openStandards: '阅读编辑准则',
      openPodcast: '打开播客与文字稿',
    },
  },
  tl: {
    navAccessibility: 'Accessibility',
    navTextOnly: 'Teksto lamang',
    toolbarLabel: 'Mga tool sa pagbabasa at accessibility',
    textSizeGroupLabel: 'Laki ng teksto',
    textNormal: 'A',
    textLarge: 'A+',
    textXLarge: 'A++',
    textNormalLabel: 'Karaniwang laki ng teksto',
    textLargeLabel: 'Malaking teksto',
    textXLargeLabel: 'Mas malaking teksto',
    highContrast: 'High contrast',
    highContrastOn: 'Naka-on ang high contrast',
    highContrastOff: 'Naka-off ang high contrast',
    plainLanguage: 'Payak na wika',
    plainLanguageOn: 'Naka-on ang payak na wika',
    plainLanguageOff: 'Naka-on ang karaniwang pagbabasa',
    plainBadge: 'Payak na wika',
    plainToggleSummary: 'Basahin sa payak na wika',
    plainNotAvailableStory:
      'Wala pang buod sa payak na wika para sa balitang ito; ipinapakita ang karaniwang napatunayang buod.',
    plainActiveNoticeEmpty:
      'Naka-on ang payak na wika. Awtomatikong lalabas ang pinasimpleng buod kapag ibinigay ito ng newsroom.',
    textOnlyShort: 'Teksto lang (/tl/text)',
    accessibilityShort: 'Accessibility',
    transcriptHeading: 'Buong transcript ng teksto',
    transcriptDownload: 'I-download ang transcript (.txt)',
    transcriptNotAvailable: 'Lalabas dito ang buong transcript kapag nailathala ang mga caption o teksto.',
    transcriptPodcastNote: 'Bawat nailathalang podcast episode ay may buong transcript sa ibaba ng audio player.',
    podcastTranscriptTitle: (n: number) => `Buong transcript (${n} linya)`,
    statusTextSize: (label: string) => `Itinakda ang laki ng teksto sa ${label}.`,
    statusContrast: (on: boolean) => (on ? 'Naka-on na ang high contrast.' : 'Naka-off na ang high contrast.'),
    statusPlain: (on: boolean) =>
      on ? 'Naka-on ang payak na wika.' : 'Ibinalik sa karaniwang pagbabasa.',
    textPage: {
      title: 'Edisyong Teksto Lamang',
      subtitle: 'Magaan sa internet, walang script, at akma sa screen reader para sa KCXU 92.7 FM.',
      fullSiteLink: 'Buong edisyon',
      accessibilityLink: 'Accessibility',
      standardsLink: 'Pamantayang Editoryal',
      podcastLink: 'Podcast at Transcripts',
      linksPageLink: 'Mga Link ng Estasyon',
      callLink: 'Tumawag',
      listenLink: 'Makinig live (kcxu.live)',
      lowBandwidthNote:
        'Walang larawan, walang script, at walang naka-embed na player. Dinisenyo para sa mabagal na koneksyon, screen reader, at braille display.',
      plainHeading: 'Buod sa payak na wika',
      sourcesHeading: 'Orihinal na mga sanggunian (una):',
      factsHeading: 'Mga napatunayang katotohanan at sipi ng patunay:',
      proofPrefix: 'Sipi ng patunay',
      transcriptsHeading: 'Pinakabagong mga transcript',
      emptyEdition:
        'Wala pang balitang pumasa sa 100% patunay at dalawang desk sign-off para sa edisyon ngayong araw.',
      emptyCategory: (name: string) => `Walang balita sa ${name} na pumasa sa patakaran ng patunay ngayon.`,
      footerNote: 'AI-generated ang pagsasalaysay kapag may audio o video. Tulong sa accessibility: dj@kcxu.live.',
    },
    a11yPage: {
      kicker: 'Access Para sa Lahat · WCAG 2.2 AA',
      title: 'Accessibility sa Kcxu.news',
      subtitle:
        'Gumagawa ang KCXU 92.7 FM ng balita para sa lahat—kabilang ang mga gumagamit ng screen reader, braille display, keyboard, caption, transcript, high contrast, malaking teksto, payak na wika, at mabagal na internet.',
      commitmentHeading: 'Ang aming pamantayan',
      commitmentBody:
        'Dinisenyo ang Kcxu.news upang tumugon sa WCAG 2.2 Level AA gamit ang malinis na semantic HTML, malinaw na contrast, kita ang keyboard focus, at nababasa kahit walang JavaScript.',
      supportedHeading: 'Ano ang suportado ngayon',
      supportedItems: [
        {
          title: 'Mga screen reader at braille display',
          body: 'Malinaw na landmarks, iisang <h1> bawat pahina, skip-to-content link, alt text sa larawan, at ARIA live announcements.',
        },
        {
          title: 'Buong paggamit ng keyboard at malinaw na focus',
          body: 'Lahat ng link, control ng laki ng teksto, high contrast, radio player, at transcript ay magagamit gamit ang keyboard na may malinaw na focus outline.',
        },
        {
          title: 'Para sa bingi at mahina ang pandinig',
          body: 'Bawat pang-araw-araw na video briefing ay may WebVTT captions, mada-download na .srt file, at buong transcript. Bawat podcast episode ay may buong transcript din.',
        },
        {
          title: 'Mahinang paningin at 200% zoom',
          body: 'May mga button para sa laki ng teksto (A, A+, A++) at High Contrast sa bawat pahina, at gumagana nang maayos sa 200% zoom nang walang horizontal scroll.',
        },
        {
          title: 'Payak na wika',
          body: 'Gamitin ang button na Payak na wika upang makita ang pinasimpleng buod kapag may plain-language summary mula sa newsroom.',
        },
        {
          title: 'Reduced motion at edisyong teksto lamang (/tl/text)',
          body: 'Iginalang ang setting ng reduced motion at may magaan na pahinang teksto lamang para sa mababang bandwidth.',
        },
      ],
      notYetHeading: 'Ano ang hindi pa suportado',
      notYetItems: [
        {
          title: 'Sign language (hindi pa magagamit)',
          body: 'Wala pa kaming video interpretation sa sign language (tulad ng ASL) para sa mga briefing o live broadcast. May mga caption at buong transcript habang wala pa ito.',
        },
        {
          title: 'Live captions sa Radio.co stream',
          body: 'Walang real-time live captions sa ngayon ang live audio stream ng Radio.co. Ang mga naka-record na video at podcast ay may buong transcript.',
        },
        {
          title: 'Mga panlabas na website ng sanggunian',
          body: 'Direktang naka-link ang mga orihinal na ulat sa ibang publisher upang masuri mo ang bawat katotohanan; hindi namin kontrolado ang accessibility ng kanilang mga site.',
        },
      ],
      helpHeading: 'Humingi ng tulong o mag-ulat ng hadlang',
      helpBody:
        'Kung may bahagi ng Kcxu.news, video, o podcast na mahirap basahin, pakinggan, o gamitin, makipag-ugnayan sa amin.',
      emailLabel: 'Email para sa tulong sa accessibility',
      phoneLabel: 'Tumawag sa estasyon',
      showTimesLabel: 'Oras ng live broadcast',
      quickLinksHeading: 'Mga link para sa madaling pagbabasa',
      openTextOnly: 'Buksan ang edisyong teksto lamang',
      openStandards: 'Basahin ang Pamantayang Editoryal',
      openPodcast: 'Buksan ang Podcast at Transcripts',
    },
  },
};
