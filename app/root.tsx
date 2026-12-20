import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router';
import type { Route } from './+types/root';
import { getProcessServices, servicesContext } from './server/services.server';
import './theme/theme.css';

export const middleware: Route.MiddlewareFunction[] = [
  ({ context }) => {
    context.set(servicesContext, getProcessServices());
  },
];

export const links: Route.LinksFunction = () => [
  { rel: 'icon', href: '/stars/4ptstar.png', type: 'image/png' },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="black" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const lost = isRouteErrorResponse(error) && error.status === 404;
  return (
    <main className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center font-term text-xl">
      <h1 className="font-display text-5xl text-star-cream [text-shadow:3px_3px_0_var(--color-star-blue)]">{lost ? 'Lost in space' : 'Something broke up here'}</h1>
      <p className="max-w-md text-haze">
        {lost ? "There's nothing at this spot in the sky." : 'The stars are realigning. Try again in a moment.'}
      </p>
      <a className="bevel px-3 py-2 font-pixel text-xs" href="/">
        Back to the sky
      </a>
    </main>
  );
}
