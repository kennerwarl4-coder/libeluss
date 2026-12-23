import '@fontsource/kalam/latin-300.css';
import '@fontsource/kalam/latin-400.css';
import '@fontsource/caveat/latin-600.css';
import './styles/tokens.css';
import { QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { Toasts } from '@/components/ui/Toasts';
import { applyLegible, isLegible } from '@/lib/legible';
import { queryClient } from '@/lib/queries';
import { router } from './router';

applyLegible(isLegible());

const root = document.getElementById('root');
if (!root) throw new Error('Elemento #root não encontrado');

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
    <Toasts />
  </StrictMode>,
);
