import { createBrowserRouter, redirect, type RouteObject } from 'react-router';

// /estilo existe só em desenvolvimento e fica fora do site publicado.
const devRoutes: RouteObject[] = import.meta.env.DEV
  ? [
      { path: '/', loader: () => redirect('/estilo') },
      {
        path: '/estilo',
        lazy: async () => ({ Component: (await import('./dev/estilo/StylePage')).StylePage }),
        HydrateFallback: () => null,
      },
    ]
  : [];

export const router = createBrowserRouter([
  ...devRoutes,
  { path: '*', element: <p className="p-6">Esta página não existe.</p> },
]);
