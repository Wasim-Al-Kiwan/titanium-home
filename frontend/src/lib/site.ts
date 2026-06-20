export const SITE_NAME = 'TITANIUM HOME';
export const SITE_TAGLINE = 'Furniture and Ceramic';
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.NODE_ENV === 'production'
    ? 'https://titanium.semsbuilder.com'
    : 'http://localhost:3000');
export const SITE_OG_IMAGE = '/logo.png';
export const SITE_PHONE = '0940963799';
export const SITE_PHONE_TEL = '+963940963799';
export const SITE_WHATSAPP = '963940963799';
export const SITE_EMAIL = 'wasimalkiwan@gmail.com';
export const DEVELOPER_URL = 'https://wasimalkiwan.com';

/** Temporary: both branches share the same number until client numbers are ready. */
export const SITE_PHONES = [
  { display: SITE_PHONE, tel: SITE_PHONE_TEL },
  { display: SITE_PHONE, tel: SITE_PHONE_TEL },
] as const;

export const SITE_BRANCHES = [
  {
    id: 'midan',
    mapLink: 'https://maps.app.goo.gl/pBt3KUVKPz7X3dAb8',
    mapEmbed:
      'https://maps.google.com/maps?q=33.4916981,36.3010725&z=17&output=embed',
  },
  {
    id: 'airport',
    mapLink: 'https://maps.app.goo.gl/6BvqLYburHuDkBUb7',
    mapEmbed:
      'https://maps.google.com/maps?q=33.474071,36.358985&z=17&output=embed',
  },
] as const;
