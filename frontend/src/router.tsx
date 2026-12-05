import { lazy, Suspense, type ReactNode } from "react";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { NotFound } from "./pages/NotFound";
import { createBrowserRouter, Navigate, Outlet } from "react-router";
import { AppShell } from "./components/AppShell";
import { navItems, type Destination } from "./components/navigation";

// Every page loads on its own, so a visitor downloads only the page they open (and the app shell).
const Landing = lazy(async () => ({
  default: (await import("./pages/Landing")).Landing,
}));
const Guide = lazy(async () => ({
  default: (await import("./pages/Guide")).Guide,
}));
const Onboarding = lazy(async () => ({
  default: (await import("./pages/Onboarding")).Onboarding,
}));
const PlacementPage = lazy(async () => ({
  default: (await import("./pages/PlacementPage")).PlacementPage,
}));
const Help = lazy(async () => ({
  default: (await import("./pages/Help")).Help,
}));
const Dashboard = lazy(async () => ({
  default: (await import("./pages/Dashboard")).Dashboard,
}));
const LearnPage = lazy(async () => ({
  default: (await import("./pages/LearnPage")).LearnPage,
}));
const ProgressPage = lazy(async () => ({
  default: (await import("./pages/ProgressPage")).ProgressPage,
}));
const GrammarPage = lazy(async () => ({
  default: (await import("./pages/GrammarPage")).GrammarPage,
}));
const GrammarTopicPage = lazy(async () => ({
  default: (await import("./pages/GrammarTopicPage")).GrammarTopicPage,
}));
const VocabularyPage = lazy(async () => ({
  default: (await import("./pages/vocabulary/VocabularyPage")).VocabularyPage,
}));
const WritingPage = lazy(async () => ({
  default: (await import("./pages/WritingPage")).WritingPage,
}));
const PractisePage = lazy(async () => ({
  default: (await import("./pages/PractisePage")).PractisePage,
}));
const TutorPage = lazy(async () => ({
  default: (await import("./pages/TutorPage")).TutorPage,
}));
const ConversationPage = lazy(async () => ({
  default: (await import("./pages/conversation/ConversationPage"))
    .ConversationPage,
}));
const LessonPage = lazy(async () => ({
  default: (await import("./pages/lesson/LessonPage")).LessonPage,
}));
const Settings = lazy(async () => ({
  default: (await import("./pages/Settings")).Settings,
}));
const RealLifePage = lazy(async () => ({
  default: (await import("./pages/RealLifePage")).RealLifePage,
}));
const OwnKeyPage = lazy(async () => ({
  default: (await import("./pages/OwnKeyPage")).OwnKeyPage,
}));
const ConversationList = lazy(async () => ({
  default: (await import("./pages/ConversationList")).ConversationList,
}));

const pages: Record<Destination, React.ReactElement> = {
  home: <Dashboard />,
  progress: <ProgressPage />,
  conversation: <ConversationList />,
  learn: <LearnPage />,
  grammar: <GrammarPage />,
  help: <Help />,
  settings: <Settings />,
  vocabulary: <VocabularyPage />,
  writing: <WritingPage />,
  practise: <PractisePage />,
  tutor: <TutorPage />,
  ownkey: <OwnKeyPage />,
  reallife: <RealLifePage />,
};

/** Public pages get the same error boundary and loading state as the app shell. */
const publicPage = (page: ReactNode) => (
  <ErrorBoundary>
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl p-6">
          <div className="space-y-3" role="status" aria-label="Loading…">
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
      }
    >
      {page}
    </Suspense>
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
      { path: "/grammar/:topicId", element: <GrammarTopicPage /> },
      { path: "/conversation/:scenarioId", element: <ConversationPage /> },
      { path: "/practice", element: <Navigate replace to="/practise" /> },
      // Speaking & Listening was removed; old links and bookmarks land on Practise.
      { path: "/speaking", element: <Navigate replace to="/practise" /> },
      { path: "/privacy", element: <Navigate replace to="/help#privacy" /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);
