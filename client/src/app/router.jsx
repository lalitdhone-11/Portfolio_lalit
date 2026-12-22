import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { PublicLayout } from '../components/layout/PublicLayout';
import { AdminLayout } from '../components/layout/AdminLayout';
import { ProtectedAdminRoute } from '../components/layout/ProtectedAdminRoute';
import { Skeleton } from '../components/ui/Skeleton';

import { Home } from '../pages/public/Home';
import { About } from '../pages/public/About';
import { Skills } from '../pages/public/Skills';
import { Projects } from '../pages/public/Projects';
import { ProjectDetail } from '../pages/public/ProjectDetail';
import { Contact } from '../pages/public/Contact';
import { NotFound } from '../pages/public/NotFound';

const Login = lazy(() => import('../pages/admin/Login').then((m) => ({ default: m.Login })));
const Dashboard = lazy(() => import('../pages/admin/Dashboard').then((m) => ({ default: m.Dashboard })));
const Pages = lazy(() => import('../pages/admin/Pages').then((m) => ({ default: m.Pages })));
const PageEditor = lazy(() => import('../pages/admin/PageEditor').then((m) => ({ default: m.PageEditor })));
const ProjectManagement = lazy(() =>
  import('../pages/admin/ProjectManagement').then((m) => ({ default: m.ProjectManagement }))
);
const SkillsManagement = lazy(() =>
  import('../pages/admin/SkillsManagement').then((m) => ({ default: m.SkillsManagement }))
);
const Messages = lazy(() => import('../pages/admin/Messages').then((m) => ({ default: m.Messages })));
const Analytics = lazy(() => import('../pages/admin/Analytics').then((m) => ({ default: m.Analytics })));
const Settings = lazy(() => import('../pages/admin/Settings').then((m) => ({ default: m.Settings })));

const routeFallback = (
  <div className="p-8 space-y-4" aria-busy="true" aria-label="Loading view">
    <Skeleton className="h-8 w-56" />
    <Skeleton className="h-48 w-full rounded-md" />
  </div>
);

const withSuspense = (element) => <Suspense fallback={routeFallback}>{element}</Suspense>;

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'about', element: <About /> },
      { path: 'skills', element: <Skills /> },
      { path: 'projects', element: <Projects /> },
      { path: 'projects/:slug', element: <ProjectDetail /> },
      { path: 'contact', element: <Contact /> },
      { path: '*', element: <NotFound /> },
    ],
  },
  {
    path: '/admin/login',
    element: withSuspense(<Login />),
  },
  {
    path: '/admin',
    element: (
      <ProtectedAdminRoute>
        <AdminLayout />
      </ProtectedAdminRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/admin/dashboard" replace /> },
      { path: 'dashboard', element: withSuspense(<Dashboard />) },
      { path: 'pages', element: withSuspense(<Pages />) },
      { path: 'pages/:pageKey', element: withSuspense(<PageEditor />) },
      { path: 'projects', element: withSuspense(<ProjectManagement />) },
      { path: 'skills', element: withSuspense(<SkillsManagement />) },
      { path: 'messages', element: withSuspense(<Messages />) },
      { path: 'analytics', element: withSuspense(<Analytics />) },
      { path: 'settings', element: withSuspense(<Settings />) },
    ],
  },
]);
