import { type RouteConfig, index, route } from '@react-router/dev/routes';

export default [
  index('routes/home.tsx', { id: 'home' }),
  route('star/:id', 'routes/home.tsx', { id: 'star' }),
  route('admin', 'routes/admin.tsx'),
  route('admin/login', 'routes/admin-login.tsx'),
  route('admin/logout', 'routes/admin-logout.ts'),
  route('api/stars/random', 'routes/api.stars.random.ts'),
  route('api/stars/:id', 'routes/api.stars.$id.ts'),
  route('api/stars', 'routes/api.stars.ts'),
  route('api/reports', 'routes/api.reports.ts'),
  route('api/challenge', 'routes/api.challenge.ts'),
  route('api/live', 'routes/api.live.ts'),
  route('api/health', 'routes/api.health.ts'),
  route('card/:id', 'routes/card.$id.ts'),
] satisfies RouteConfig;
