import { createBrowserRouter, redirect, type RouteObject } from 'react-router';
import { Shell } from '@/components/app/Shell';

// /estilo existe só em desenvolvimento e fica fora do site publicado.
const devRoutes: RouteObject[] = import.meta.env.DEV
  ? [{ path: '/estilo', lazy: async () => ({ Component: (await import('./dev/estilo/StylePage')).StylePage }) }]
  : [];

export const router = createBrowserRouter([
  {
    HydrateFallback: () => null,
    children: [
      ...devRoutes,
      {
        path: '/entrar',
        lazy: async () => ({ Component: (await import('./features/settings/LoginPage')).LoginPage }),
      },
      {
        Component: Shell,
        children: [
          { path: '/', loader: () => redirect('/hoje') },
          {
            path: '/hoje',
            lazy: async () => ({ Component: (await import('./features/today/TodayPage')).TodayPage }),
          },
          {
            path: '/ofertas',
            lazy: async () => ({ Component: (await import('./features/offers/OffersPage')).OffersPage }),
          },
          {
            path: '/ofertas/:code',
            lazy: async () => ({ Component: (await import('./features/offers/OfferPage')).OfferPage }),
          },
          {
            path: '/financas',
            lazy: async () => ({ Component: (await import('./features/finance/FinancePage')).FinancePage }),
          },
          {
            path: '/planejamento',
            lazy: async () => ({ Component: (await import('./features/planning/PlanningPage')).PlanningPage }),
          },
          {
            path: '/planejamento/semana/:segunda',
            lazy: async () => ({ Component: (await import('./features/planning/WeekReviewPage')).WeekReviewPage }),
          },
          {
            path: '/ajustes',
            lazy: async () => ({ Component: (await import('./features/settings/SettingsPage')).SettingsPage }),
          },
          {
            path: '/manual',
            lazy: async () => ({ Component: (await import('./features/manual/ManualPage')).ManualPage }),
          },
          { path: '*', element: <p className="p-6">Esta página não existe.</p> },
        ],
      },
    ],
  },
]);
