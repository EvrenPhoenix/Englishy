import { lazyPage } from "./lib/lazy-page";
import type { Destination } from "./components/navigation";

// Every page downloads on its own, so a visitor first downloads only the page they open (and the app shell). The
// rest then download while the phone is idle, and a page starts downloading as soon as a link to it is touched, so
// switching pages doesn't wait for the network.
export const Landing = lazyPage(() => import("./pages/Landing"), "Landing");
export const Guide = lazyPage(() => import("./pages/Guide"), "Guide");
export const Onboarding = lazyPage(
  () => import("./pages/Onboarding"),
  "Onboarding",
);
export const PlacementPage = lazyPage(
  () => import("./pages/PlacementPage"),
  "PlacementPage",
);
export const Help = lazyPage(() => import("./pages/Help"), "Help");
export const Dashboard = lazyPage(
  () => import("./pages/Dashboard"),
  "Dashboard",
);
export const LearnPage = lazyPage(
  () => import("./pages/LearnPage"),
  "LearnPage",
);
export const ProgressPage = lazyPage(
  () => import("./pages/ProgressPage"),
  "ProgressPage",
);
export const GrammarPage = lazyPage(
  () => import("./pages/GrammarPage"),
  "GrammarPage",
);
export const GrammarTopicPage = lazyPage(
  () => import("./pages/GrammarTopicPage"),
  "GrammarTopicPage",
);
export const VocabularyPage = lazyPage(
  () => import("./pages/vocabulary/VocabularyPage"),
  "VocabularyPage",
);
export const WritingPage = lazyPage(
  () => import("./pages/WritingPage"),
  "WritingPage",
);
export const PractisePage = lazyPage(
  () => import("./pages/PractisePage"),
  "PractisePage",
);
export const TutorPage = lazyPage(
  () => import("./pages/TutorPage"),
  "TutorPage",
);
export const ConversationPage = lazyPage(
  () => import("./pages/conversation/ConversationPage"),
  "ConversationPage",
);
export const LessonPage = lazyPage(
  () => import("./pages/lesson/LessonPage"),
  "LessonPage",
);
export const StoryPage = lazyPage(
  () => import("./pages/lesson/StoryPage"),
  "StoryPage",
);
export const CheckpointPage = lazyPage(
  () => import("./pages/lesson/CheckpointPage"),
  "CheckpointPage",
);
export const Settings = lazyPage(() => import("./pages/Settings"), "Settings");
export const CertificatePage = lazyPage(
  () => import("./pages/CertificatePage"),
  "CertificatePage",
);
export const RealLifePage = lazyPage(
  () => import("./pages/RealLifePage"),
  "RealLifePage",
);
export const OwnKeyPage = lazyPage(
  () => import("./pages/OwnKeyPage"),
  "OwnKeyPage",
);
export const ConversationList = lazyPage(
  () => import("./pages/ConversationList"),
  "ConversationList",
);

/** The page at each address in the app shell. */
export const appPages = {
  home: Dashboard,
  progress: ProgressPage,
  conversation: ConversationList,
  learn: LearnPage,
  grammar: GrammarPage,
  help: Help,
  settings: Settings,
  vocabulary: VocabularyPage,
  writing: WritingPage,
  practise: PractisePage,
  tutor: TutorPage,
  ownkey: OwnKeyPage,
  reallife: RealLifePage,
} satisfies Record<Destination, { preload: () => Promise<unknown> }>;

/** The page a same-site path shows, if it is one that downloads on its own. */
function pageAt(path: string) {
  const [, section = "", inner, part] = path.split(/[/?#]/);
  if (section === "") return Landing;
  if (section === "start") return Onboarding;
  if (section === "placement") return PlacementPage;
  if (section === "guides") return inner ? Guide : undefined;
  if (inner && section === "learn")
    return part === "story" ? StoryPage : part === "checkpoint" ? CheckpointPage : LessonPage;
  if (inner && section === "grammar") return GrammarTopicPage;
  if (inner && section === "conversation") return ConversationPage;
  if (inner && section === "progress") return CertificatePage;
  return Object.hasOwn(appPages, section)
    ? appPages[section as Destination]
    : undefined;
}

/** Starts downloading the page at `path` (a same-site link the learner is about to follow), and for a lesson, story
 * or checkpoint the unit's content too. */
export function preloadPath(path: string) {
  void pageAt(path)
    ?.preload()
    .catch(() => {});
  const [, section, inner] = path.split(/[/?#]/);
  if (section === "learn" && inner)
    void import("./lib/unit-content")
      .then((content) => content.preloadUnitOf(inner))
      .catch(() => {});
}

/** Preloads a same-site link's page as soon as a finger or pointer is on it, or it gets keyboard focus. */
export function preloadLinksOnIntent() {
  const intent = (event: Event) => {
    const link = (event.target as Element | null)?.closest?.("a[href]");
    if (link instanceof HTMLAnchorElement && link.origin === location.origin)
      preloadPath(link.pathname);
  };
  for (const name of ["pointerdown", "mouseover", "focusin"])
    document.addEventListener(name, intent, { capture: true, passive: true });
}

/**
 * Downloads the other pages one at a time while the phone is idle: the five places and setup first, then the rest.
 * On a first visit it waits for the service worker, which is already downloading every file into its cache, so
 * nothing downloads twice. It pauses while the device is offline. Skipped when the browser asks to save data or the
 * connection is very slow; links still preload when touched.
 */
export function preloadPagesWhenIdle() {
  const connection = (
    navigator as { connection?: { saveData?: boolean; effectiveType?: string } }
  ).connection;
  if (connection?.saveData || /2g/.test(connection?.effectiveType ?? ""))
    return;
  const queue = [
    Dashboard,
    LearnPage,
    PractisePage,
    RealLifePage,
    TutorPage,
    Onboarding,
    LessonPage,
    StoryPage,
    CheckpointPage,
    GrammarPage,
    VocabularyPage,
    ConversationList,
    WritingPage,
    ProgressPage,
    Settings,
    GrammarTopicPage,
    ConversationPage,
    Help,
    OwnKeyPage,
    PlacementPage,
  ];
  const idle = (next: () => void) =>
    "requestIdleCallback" in window
      ? requestIdleCallback(next, { timeout: 4000 })
      : setTimeout(next, 200);
  const step = () => {
    // Offline, a download could only fail: carry on once the connection is back.
    if (!navigator.onLine) {
      addEventListener("online", () => idle(step), { once: true });
      return;
    }
    const page = queue.shift();
    if (page)
      void page
        .preload()
        .catch(() => {
          // The connection dropped on the way: try this page again when it is back.
          if (!navigator.onLine) queue.unshift(page);
        })
        .then(() => idle(step));
  };
  const worker = "serviceWorker" in navigator ? navigator.serviceWorker : null;
  if (!worker || worker.controller) idle(step);
  else
    void Promise.race([
      worker.ready,
      new Promise((resolve) => setTimeout(resolve, 15_000)),
    ]).then(() => idle(step));
}
