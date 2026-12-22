import type { Config } from '@react-router/dev/config';

export default {
  ssr: true,
  // Traefik ends TLS and forwards plain HTTP, and react-router-serve does not trust its forwarded
  // headers, so the server sees an http:// request while browsers send an https:// Origin. React
  // Router then refuses every form post on a page route as cross-site unless the host is listed.
  allowedActionOrigins: ['strboard.icdtea.com'],
} satisfies Config;
