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
  { rel: 'preload', href: '/fonts/TechnaSans-Regular.otf', as: 'font', type: 'font/otf', crossOrigin: 'anonymous' },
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
    <main className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center font-techna">
      <h1 className="font-display text-4xl">{lost ? 'Lost in space' : 'Something broke up here'}</h1>
      <p className="max-w-md text-haze">
        {lost ? "There's nothing at this spot in the sky." : 'The stars are realigning. Try again in a moment.'}
      </p>
      <a className="text-star-blue hover:text-snow" href="/">
        Back to the sky
      </a>
    </main>
  );
}
