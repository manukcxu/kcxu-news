import type { APIRoute, GetStaticPaths } from 'astro';
import { NON_ENGLISH_LANGS, type NonEnglishLang } from '../../lib/i18n';
import { buildNewsRssXml } from '../../lib/feeds';

export const getStaticPaths: GetStaticPaths = () => {
  return NON_ENGLISH_LANGS.map((lang) => ({ params: { lang } }));
};

export const GET: APIRoute = ({ params }) => {
  const lang = params.lang as NonEnglishLang;
  return new Response(buildNewsRssXml(lang), {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
};
