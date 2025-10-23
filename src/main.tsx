import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import './index.css';
import Landing from '@/pages/Landing';
import AppShell from '@/pages/App';
import Sandbox from '@/pages/Sandbox';
import Tools from '@/pages/Tools';
import Settings from '@/pages/Settings';

const router = createBrowserRouter([
  { path: '/', element: <Landing /> },
  { path: '/app', element: <AppShell /> },
  { path: '/app/sandbox/:id', element: <Sandbox /> },
  { path: '/app/tools', element: <Tools /> },
  { path: '/app/settings', element: <Settings /> },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
