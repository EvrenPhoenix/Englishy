import { Suspense, type ReactNode } from "react";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { useTranslate } from "./i18n/provider";
import { NotFound } from "./pages/NotFound";
import { createBrowserRouter, Navigate, Outlet } from "react-router";
import { AppShell } from "./components/AppShell";
import { navItems, type Destination } from "./components/navigation";
import {
  appPages,
  CertificatePage,
  CheckpointPage,
  ConversationPage,
  GrammarTopicPage,
  Guide,
  Landing,
  LessonPage,
  Onboarding,
  PlacementPage,
  StoryPage,
} from "./page-loaders";

const pages: Record<Destination, React.ReactElement> = Object.fromEntries(
  Object.entries(appPages).map(([id, Page]) => [id, <Page />]),
) as Record<Destination, React.ReactElement>;

function PublicLoading() {
  const t = useTranslate();
  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="space-y-3" role="status" aria-label={t("app.loading")}>
        <div
          className="animate-pulse rounded-2xl bg-surface-2 h-9 w-1/2"
          aria-hidden
        />
        <div
          className="animate-pulse rounded-2xl bg-surface-2 h-28 w-full"
          aria-hidden
        />
        <div
          className="animate-pulse rounded-2xl bg-surface-2 h-28 w-full"
          aria-hidden
        />
      </div>
    </div>
  );
}

/** Public pages get the same error boundary and loading state as the app shell. */
const publicPage = (page: ReactNode) => (
  <ErrorBoundary>
    <Suspense fallback={<PublicLoading />}>{page}</Suspense>
  </ErrorBoundary>
);

export const router = createBrowserRouter([
  { path: "/", element: publicPage(<Landing />) },
  { path: "/guides/:slug", element: publicPage(<Guide />) },
  {
    element: <Outlet />,
    children: [
      { path: "/start", element: publicPage(<Onboarding />) },
      { path: "/placement", element: publicPage(<PlacementPage />) },
    ],
  },
  {
    element: <AppShell />,
    children: [
      ...(Object.keys(navItems) as Destination[]).map((id) => ({
        path: `/${id}`,
        element: pages[id],
      })),
      { path: "/learn/:lessonId", element: <LessonPage /> },
      { path: "/learn/:unitId/story", element: <StoryPage /> },
      { path: "/learn/:unitId/checkpoint", element: <CheckpointPage /> },
      { path: "/grammar/:topicId", element: <GrammarTopicPage /> },
      { path: "/progress/certificate/:level", element: <CertificatePage /> },
      { path: "/conversation/:scenarioId", element: <ConversationPage /> },
      { path: "/practice", element: <Navigate replace to="/practise" /> },
      // Speaking & Listening was removed; old links and bookmarks land on Practise.
      { path: "/speaking", element: <Navigate replace to="/practise" /> },
      { path: "/privacy", element: <Navigate replace to="/help#privacy" /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);
