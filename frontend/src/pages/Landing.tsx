import { Link } from "react-router";
import {
  ArrowRight,
  ArrowUp,
  Check,
  ChevronDown,
  Lock,
  Sparkles,
  GraduationCap,
  BookBookmark,
  PenLine,
  MessageCircle,
  MessagesSquare,
  Languages,
  Accessibility,
  ShieldCheck,
  WifiOff,
  RotateCcw,
  MailOpen,
} from "lucide-react";
import { BRAND } from "../../../shared/brand";
import { LEVELS, LEVEL_LABELS } from "../../../shared/constants";
import { Brand } from "../components/Brand";
import { ButtonLink } from "../components/ui";
import { ThemeToggle } from "../components/ThemeToggle";
import {
  TutorMark,
  TutorMessage,
  LearnerBubble,
} from "../components/ChatMessages";
import {
  badges,
  steps,
  features,
  trustFeatures,
  faq,
} from "../data/catalogues";
import { availableLevels } from "../data/course-metadata";
import { scenarios } from "../data/scenarios";
import { guides } from "../data/guides";
import { usePageMeta } from "../lib/use-page-meta";
const iconMap = {
  GraduationCap,
  Sparkles,
  MessageCircle,
  MessagesSquare,
  BookBookmark,
  PenLine,
  Languages,
  Accessibility,
  ShieldCheck,
  WifiOff,
  RotateCcw,
};
const featureCards = features.map((item) => ({
  ...item,
  icon: iconMap[item.icon],
}));
const trustCards = trustFeatures.map((item) => ({
  ...item,
  icon: iconMap[item.icon],
}));
export function Landing() {
  usePageMeta({ description: BRAND.description, path: "/" });
  return (
    <div className="min-h-dvh bg-bg">
      <SiteHeader />
      <main id="main">
        <Hero />
        <FirstSteps />
        <Features />
        <RealLife />
        <Levels />
        <TrustFeatures />
        <FrequentlyAskedQuestions />
      </main>
      <SiteFooter />
    </div>
  );
}
function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link to="/" aria-label={`${BRAND.name} home`} className="rounded-lg">
          <Brand />
        </Link>
        <nav
          aria-label="Site"
          className="hidden items-center gap-1 text-[0.95rem] text-muted md:flex"
        >
          {[
            [`#features`, `Features`],
            [`#levels`, `Levels`],
            [`#privacy`, `Privacy`],
            [`#faq`, `FAQ`],
          ].map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="rounded-full px-3.5 py-2 hover:bg-surface-2 hover:text-text"
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>
          <ButtonLink to="/home" variant="secondary" size="sm">
            Open app
          </ButtonLink>
        </div>
      </div>
    </header>
  );
}
function Hero() {
  return (
    <section className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-10 px-5 pt-9 pb-12 sm:px-8 sm:pt-12 sm:pb-16 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pt-24 lg:pb-24">
      <div>
        <p className="text-[0.95rem] font-medium text-primary-text">
          Free · No account needed
        </p>
        <h1 className="mt-3 text-[2.35rem] leading-[1.08] font-semibold tracking-[-0.03em] text-balance sm:mt-4 sm:text-[3.4rem] lg:text-[3.75rem]">
          Learn English from your very first word.
        </h1>
        <p className="mt-5 max-w-xl text-[1.125rem] leading-relaxed text-pretty text-muted sm:text-[1.2rem]">
          {BRAND.tagline}
          {
            " Clear lessons, friendly practice and a patient AI tutor that explains things at your level."
          }
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink to="/start" size="lg" iconEnd={ArrowRight}>
            Start learning
          </ButtonLink>
          <ButtonLink
            to="/tutor"
            size="lg"
            variant="secondary"
            icon={MessageCircle}
          >
            Try the AI tutor
          </ButtonLink>
        </div>
        <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[0.95rem] text-muted sm:mt-8 sm:grid sm:grid-cols-2 sm:gap-x-6">
          {badges.map((badge) => (
            <li key={badge} className="flex items-center gap-2">
              <Check
                className="size-4 shrink-0 text-primary"
                aria-hidden={true}
              />
              {badge}
            </li>
          ))}
        </ul>
      </div>
      <TutorPreview />
    </section>
  );
}
function FirstSteps() {
  return (
    <section className="border-y border-border/70 bg-surface-2/50">
      <ol className="mx-auto grid max-w-6xl gap-6 px-5 py-10 sm:px-8 sm:py-12 md:grid-cols-3 md:gap-10">
        {steps.map((step, index) => (
          <li key={step.t} className="flex gap-4">
            <span
              className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-[0.95rem] font-semibold text-on-primary"
              aria-hidden={true}
            >
              {index + 1}
            </span>
            <div>
              <h2 className="text-[1.0625rem] font-semibold">{step.t}</h2>
              <p className="mt-1 text-muted">{step.d}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
function Features() {
  return (
    <section
      id="features"
      className="mx-auto max-w-6xl scroll-mt-20 px-5 py-14 sm:px-8 sm:py-20 lg:py-28"
    >
      <div className="max-w-2xl">
        <h2 className="text-[1.85rem] leading-tight font-semibold tracking-[-0.02em] text-balance sm:text-[2.5rem]">
          Everything you need to start speaking
        </h2>
        <p className="mt-4 text-[1.125rem] text-muted">
          A real course, not just a chatbot. AI helps where it adds value; the
          core lessons work without it.
        </p>
      </div>
      <ul className="mt-10 grid gap-x-10 gap-y-7 sm:mt-12 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-3">
        {featureCards.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-4 sm:block">
            <span
              className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary-text"
              aria-hidden={true}
            >
              <Icon className="size-5" />
            </span>
            <div>
              <h3 className="text-[1.0625rem] font-semibold sm:mt-4">
                {title}
              </h3>
              <p className="mt-1 text-muted sm:mt-1.5">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
function RealLife() {
  return (
    <section className="mx-auto max-w-6xl px-5 sm:px-8">
      <div className="card grid items-center gap-7 p-6 sm:p-10 lg:grid-cols-[1fr_auto] lg:gap-16">
        <div>
          <p className="flex items-center gap-2 text-[0.95rem] font-medium text-primary-text">
            <MailOpen className="size-4.5" aria-hidden={true} />
            Real life
          </p>
          <h2 className="mt-3 text-[1.6rem] leading-tight font-semibold tracking-[-0.02em] text-balance sm:text-[2.1rem]">
            Got an English message you don’t fully understand?
          </h2>
          <p className="mt-4 max-w-2xl text-[1.0625rem] text-muted">
            {"Paste a message from work, a school letter or a delivery note. "}
            {BRAND.name}
            {
              " explains it in your language, tells you what to do, warns you about scams, and helps you write a polite reply. The useful words go into your review."
            }
          </p>
        </div>
        <div className="flex flex-col gap-3 lg:min-w-56">
          <ButtonLink to="/reallife" size="lg" iconEnd={ArrowRight}>
            Try Real life
          </ButtonLink>
          <ButtonLink to="/conversation" size="lg" variant="secondary">
            {scenarios.length}
            {" practice conversations"}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
function Levels() {
  return (
    <section
      id="levels"
      className="mx-auto max-w-6xl scroll-mt-20 px-5 py-14 sm:px-8 sm:py-20 lg:py-28"
    >
      <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <div>
          <h2 className="text-[1.85rem] leading-tight font-semibold tracking-[-0.02em] sm:text-[2.5rem]">
            Levels
          </h2>
          <p className="mt-4 text-[1.125rem] text-muted">
            Lessons follow the Common European Framework of Reference (CEFR).
            This is a learning structure, not an official certificate.
          </p>
        </div>
        <div className="self-start">
          <ol className="grid grid-cols-4 gap-2 sm:gap-2.5">
            {LEVELS.map((level) => {
              const available = availableLevels.some(
                (availableLevel) => availableLevel === level,
              );
              return (
                <li
                  key={level}
                  className={
                    available
                      ? "rounded-2xl bg-primary-soft px-3 py-3 sm:px-4 sm:py-3.5"
                      : "rounded-2xl px-3 py-3 ring-1 ring-border sm:px-4 sm:py-3.5"
                  }
                >
                  <p className="flex items-center justify-between gap-2">
                    <span className="text-[1rem] font-semibold sm:text-[1.15rem]">
                      {LEVEL_LABELS[level].code}
                    </span>
                    {available ? (
                      <Check
                        className="hidden size-4.5 text-primary-text sm:block"
                        aria-hidden={true}
                      />
                    ) : (
                      <Lock
                        className="hidden size-3.5 text-muted sm:block"
                        aria-hidden={true}
                      />
                    )}
                    <span className="sr-only">
                      {available ? "Available" : "Planned"}
                    </span>
                  </p>
                  <p className="mt-0.5 hidden text-sm text-muted sm:block">
                    {LEVEL_LABELS[level].name}
                  </p>
                </li>
              );
            })}
          </ol>
          <p
            className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted"
            aria-hidden={true}
          >
            <span className="inline-flex items-center gap-1.5">
              <span className="size-3 rounded-full bg-primary-soft ring-1 ring-primary/30" />
              Available now
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-3 rounded-full ring-1 ring-border-strong" />
              Planned
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
function TrustFeatures() {
  return (
    <section
      id="privacy"
      className="scroll-mt-20 border-y border-border/70 bg-surface-2/50"
    >
      <ul className="mx-auto grid max-w-6xl gap-7 px-5 py-12 sm:px-8 sm:py-16 md:grid-cols-3 md:gap-10">
        {trustCards.map(({ icon: Icon, t: title, d: description }) => (
          <li key={title} className="flex gap-4 md:block">
            <Icon
              className="mt-0.5 size-6 shrink-0 text-primary"
              aria-hidden={true}
            />
            <div>
              <h2 className="text-[1.0625rem] font-semibold md:mt-4">
                {title}
              </h2>
              <p className="mt-1 text-muted md:mt-1.5">{description}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
function FrequentlyAskedQuestions() {
  return (
    <section
      id="faq"
      className="mx-auto max-w-3xl scroll-mt-20 px-5 py-14 sm:px-8 sm:py-20 lg:py-28"
    >
      <h2 className="text-[1.85rem] leading-tight font-semibold tracking-[-0.02em] sm:text-[2.5rem]">
        Frequently asked questions
      </h2>
      <div className="card mt-8 divide-y divide-border overflow-hidden">
        {faq.map((entry) => (
          <details key={entry.q} className="group">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3.5 font-medium sm:px-6 sm:py-4 hover:bg-surface-2/60 [&::-webkit-details-marker]:hidden">
              {entry.q}
              <ChevronDown
                className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180"
                aria-hidden={true}
              />
            </summary>
            <p className="px-5 pb-5 text-muted sm:px-6">{entry.a}</p>
          </details>
        ))}
      </div>
      <div className="mt-14 text-center sm:mt-20">
        <h2 className="text-[1.75rem] font-semibold tracking-[-0.02em]">
          Ready for your first lesson?
        </h2>
        <p className="mt-2 text-[1.0625rem] text-muted">
          It takes about a minute to set up. You can skip every question.
        </p>
        <ButtonLink to="/start" size="lg" iconEnd={ArrowRight} className="mt-7">
          Start learning
        </ButtonLink>
      </div>
    </section>
  );
}
function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-8 px-5 py-12 sm:px-8 sm:py-14 md:grid-cols-4">
        <div className="col-span-2 md:col-span-1">
          <Brand />
          <p className="mt-3 text-sm text-muted">{BRAND.tagline}</p>
        </div>
        <nav aria-label="Learn">
          <h2 className="text-sm font-semibold">Learn</h2>
          <ul className="mt-3 space-y-1 text-[0.95rem] text-muted">
            {(
              [
                ["/learn", "Course"],
                ["/grammar", "Grammar library"],
                ["/vocabulary", "Vocabulary"],
                ["/conversation", "Conversation practice"],
                ["/reallife", "Real life"],
              ] as const
            ).map(([to, label]) => (
              <li key={to}>
                <Link className={footerLink} to={to}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Guides" className="row-span-2 md:row-span-1">
          <h2 className="text-sm font-semibold">Guides</h2>
          <ul className="mt-3 space-y-1 text-[0.95rem] text-muted">
            {guides.map((guide) => (
              <li key={guide.slug}>
                <Link className={footerLink} to={`/guides/${guide.slug}`}>
                  {guide.short}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="About">
          <h2 className="text-sm font-semibold">About</h2>
          <ul className="mt-3 space-y-1 text-[0.95rem] text-muted">
            {(
              [
                ["/help", "Help & About"],
                ["/help#privacy", "Privacy"],
                ["/help#accessibility", "Accessibility"],
                ["/settings", "Settings"],
              ] as const
            ).map(([to, label]) => (
              <li key={to}>
                <Link className={footerLink} to={to}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="border-t border-border px-5 py-6 text-center text-sm text-muted">
        {BRAND.name}
        {
          " is a free learning project. AI features are powered by NVIDIA models. Not affiliated with any examination board."
        }
      </p>
    </footer>
  );
}
const footerLink = "inline-flex min-h-9 items-center hover:text-text";
function TutorPreview() {
  return (
    <div
      className="relative"
      role="img"
      aria-label={`Example: ${BRAND.tutorName} corrects “I am go to market yesterday.” and explains why.`}
    >
      <div className="card overflow-hidden rounded-[1.75rem] text-start shadow-raised">
        <div className="flex items-center gap-3 border-b border-border px-5 py-3.5">
          <TutorMark className="size-8" />
          <div className="min-w-0">
            <p className="text-sm font-semibold">
              {BRAND.tutorName}
              {" · AI tutor"}
            </p>
            <p className="text-sm text-muted">Level A1 · explains in Spanish</p>
          </div>
        </div>
        <div className="space-y-6 px-5 py-6 text-[0.97rem]">
          <LearnerBubble>I am go to market yesterday.</LearnerBubble>
          <TutorMessage>
            <p>Good try! I understood what you meant. 😊</p>
            <p className="mt-2">
              {"A more natural sentence is: "}
              <strong className="text-primary-text">
                I went to the market yesterday.
              </strong>
            </p>
            <p className="mt-2">
              {"We use "}
              <em>went</em>
              {" because the action happened in the past. "}
              <span className="text-muted">(“went” = “fui”)</span>
            </p>
            <p className="mt-2">
              Can you tell me something else you did yesterday?
            </p>
          </TutorMessage>
        </div>
        <div className="px-4 pb-4" aria-hidden={true}>
          <div className="flex items-center justify-between gap-3 rounded-full bg-surface-2 py-1.5 ps-5 pe-1.5 text-muted">
            <span className="truncate text-sm">
              {"Ask "}
              {BRAND.tutorName}
              {" anything about English…"}
            </span>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-on-primary">
              <ArrowUp className="size-4.5" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
