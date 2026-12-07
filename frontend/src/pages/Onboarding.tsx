import * as React from "react";
import { Fragment } from "react";
import { Link, useNavigate } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Compass,
  GraduationCap,
  HeartHandshake,
  MessagesSquare,
  Star,
  Plane,
  Users,
  Target,
  Briefcase,
  School,
  Sprout,
} from "lucide-react";
import {
  GOALS,
  LANGUAGE_NAMES,
  UI_LANGUAGES,
  NATIVE_LANGUAGES,
} from "../../../shared/constants";
import { usePageMeta } from "../lib/use-page-meta";
import { useTranslate } from "../i18n/provider";
import { usePreferences } from "../components/PreferencesProvider";
import { ProgressBar } from "../components/ProgressIndicators";
import { Brand } from "../components/Brand";
import { classes, Button, ChoiceCard, SelectField } from "../components/ui";
// Five short steps: the language for menus, the learner's first language, their English, their goals, and a daily
// routine. Explanations, British or American English and the daily goal are asked alongside the questions they
// belong to, with sensible answers already chosen.
const steps = ["interface", "native", "level", "goals", "routine"];
const skippable = ["goals", "routine"];
const dailyGoals = [5, 10, 15, 20, 30];
const goalIcons = {
  everyday: MessagesSquare,
  travel: Plane,
  education: School,
  employment: Briefcase,
  interviews: Users,
  business: Target,
  academic: GraduationCap,
  exams: Star,
  personal: HeartHandshake,
};
type Experience = "none" | "few" | "some" | "unsure";
export function Onboarding() {
  const translate = useTranslate();
  const navigate = useNavigate();
  const { prefs, update, ready } = usePreferences();
  usePageMeta({
    title: translate("onboarding.title"),
    noindex: true,
  });
  const [stepIndex, setStep] = React.useState(0);
  const [experience, setExperience] = React.useState<Experience | null>(null);
  const [customGoal, setCustomGoal] = React.useState("");
  React.useEffect(() => {
    if (ready && !prefs.onboarding.completed) {
      setStep(Math.min(prefs.onboarding.step, steps.length - 1));
    }
  }, [ready]);
  const goToStep = (index: number) => {
    const clamped = Math.max(0, Math.min(steps.length - 1, index));
    setStep(clamped);
    update((current) => ({
      onboarding: {
        ...current.onboarding,
        step: clamped,
      },
    }));
  };
  const finish = async (placement = false) => {
    await update((current) => ({
      onboarding: {
        ...current.onboarding,
        completed: true,
        step: steps.length,
      },
    }));
    navigate(placement ? "/placement" : "/home");
  };
  const step = steps[stepIndex];
  const isLast = stepIndex === steps.length - 1;
  const suggestPlacement = experience === "some" || experience === "unsure";
  const chooseExperience = (choice: Experience) => {
    setExperience(choice);
    update({
      level:
        choice === "none"
          ? "pre-a1"
          : choice === "few"
            ? "a1"
            : choice === "some"
              ? "a2"
              : "pre-a1",
    });
  };
  let content;
  switch (step) {
    case "interface":
      content = (
        <Step title={translate("onboarding.interfaceLanguage")}>
          <div role="radiogroup" className="grid gap-2 sm:grid-cols-2">
            {UI_LANGUAGES.map((language) => (
              <ChoiceCard
                key={language}
                selected={prefs.uiLanguage === language}
                onClick={() =>
                  void update({
                    uiLanguage: language,
                    // Until the next step is answered, the first language follows the menus.
                    nativeLanguage:
                      prefs.onboarding.step <= 1
                        ? language
                        : prefs.nativeLanguage,
                    explanationLanguage: language,
                  })
                }
                title={LANGUAGE_NAMES[language].native}
                description={LANGUAGE_NAMES[language].english}
                lang={language}
                descriptionLang="en"
              />
            ))}
          </div>
        </Step>
      );
      break;
    case "native":
      content = (
        <Step
          title={translate("onboarding.nativeLanguage")}
          help={translate("onboarding.nativeHelp")}
        >
          <div role="radiogroup" className="grid gap-2 sm:grid-cols-2">
            {NATIVE_LANGUAGES.map((language) => (
              <ChoiceCard
                key={language}
                selected={prefs.nativeLanguage === language}
                onClick={() =>
                  void update({
                    nativeLanguage: language,
                    explanationLanguage: language === "other" ? "en" : language,
                  })
                }
                title={LANGUAGE_NAMES[language].native}
                description={
                  language === "other"
                    ? translate("onboarding.otherHelp")
                    : LANGUAGE_NAMES[language].english
                }
                lang={language === "other" ? undefined : language}
                descriptionLang={language === "other" ? undefined : "en"}
              />
            ))}
          </div>
          {prefs.nativeLanguage !== "en" &&
            prefs.nativeLanguage !== "other" && (
              <div className="mt-6 border-t border-border pt-2">
                <SelectField
                  label={translate("onboarding.explanationLanguage")}
                  value={prefs.explanationLanguage}
                  onChange={(language) =>
                    void update({ explanationLanguage: language })
                  }
                  options={[prefs.nativeLanguage, "en" as const].map(
                    (language) => ({
                      value: language,
                      label: LANGUAGE_NAMES[language].native,
                    }),
                  )}
                />
              </div>
            )}
        </Step>
      );
      break;
    case "level":
      content = (
        <Step title={translate("onboarding.level")}>
          <div role="radiogroup" className="grid gap-2">
            <ChoiceCard
              selected={experience === "none"}
              onClick={() => chooseExperience("none")}
              icon={Sprout}
              title={translate("onboarding.levelNone")}
              description={translate("onboarding.levelNoneHelp")}
            />
            <ChoiceCard
              selected={experience === "few"}
              onClick={() => chooseExperience("few")}
              icon={BookOpen}
              title={translate("onboarding.levelFew")}
              description={translate("onboarding.levelFewHelp")}
            />
            <ChoiceCard
              selected={experience === "some"}
              onClick={() => chooseExperience("some")}
              icon={MessagesSquare}
              title={translate("onboarding.levelSome")}
              description={translate("onboarding.levelSomeHelp")}
            />
            <ChoiceCard
              selected={experience === "unsure"}
              onClick={() => chooseExperience("unsure")}
              icon={Compass}
              title={translate("onboarding.levelUnsure")}
              description={translate("onboarding.levelUnsureHelp")}
            />
          </div>
        </Step>
      );
      break;
    case "goals":
      content = (
        <Step
          title={translate("onboarding.goals")}
          help={translate("onboarding.goalsHelp")}
        >
          <div className="grid gap-2 sm:grid-cols-2">
            {GOALS.map((goal) => {
              const selected = prefs.goals.includes(goal);
              return (
                <ChoiceCard
                  key={goal}
                  multi={true}
                  selected={selected}
                  icon={goalIcons[goal]}
                  onClick={() =>
                    void update((current) => ({
                      goals: selected
                        ? current.goals.filter((item) => item !== goal)
                        : [...current.goals, goal],
                    }))
                  }
                  title={translate(`goal.${goal}`)}
                />
              );
            })}
          </div>
        </Step>
      );
      break;
    case "routine":
      content = (
        <Step
          title={translate("onboarding.dailyGoal")}
          help={translate("onboarding.dailyGoalHelp")}
        >
          <div
            role="radiogroup"
            aria-label={translate("onboarding.dailyGoal")}
            className="grid grid-cols-3 gap-2 sm:grid-cols-6"
          >
            {dailyGoals.map((minutes) => (
              <button
                key={minutes}
                type="button"
                role="radio"
                aria-checked={prefs.dailyGoalMinutes === minutes}
                onClick={() =>
                  void update({
                    dailyGoalMinutes: minutes,
                  })
                }
                className={classes(
                  "rounded-2xl px-3 py-3.5 text-center text-[1.15rem] font-semibold transition-shadow",
                  prefs.dailyGoalMinutes === minutes
                    ? "bg-primary-soft text-primary-text ring-2 ring-primary"
                    : "bg-surface shadow-[0_1px_2px_#1a1c1b0a] ring-1 ring-border hover:ring-border-strong",
                )}
              >
                {minutes}
                <span className="block text-sm font-normal text-muted">
                  {translate("onboarding.min")}
                </span>
              </button>
            ))}
            <label
              className={classes(
                "rounded-2xl px-2 py-2 text-center",
                dailyGoals.includes(prefs.dailyGoalMinutes)
                  ? "bg-surface ring-1 ring-border"
                  : "bg-primary-soft ring-2 ring-primary",
              )}
            >
              <span className="block text-sm text-muted">
                {translate("onboarding.custom")}
              </span>
              <input
                type="number"
                min={1}
                max={240}
                inputMode="numeric"
                value={customGoal}
                onChange={(event) => {
                  setCustomGoal(event.target.value);
                  const minutes = Number.parseInt(event.target.value, 10);
                  if (minutes >= 1 && minutes <= 240) {
                    update({
                      dailyGoalMinutes: minutes,
                    });
                  }
                }}
                className="field mt-1 h-9 w-full px-1 text-center font-semibold"
                aria-label={translate("onboarding.customAria")}
              />
            </label>
          </div>
          <div className="mt-8 border-t border-border pt-6">
            <p className="font-medium" id="variety-label">
              {translate("onboarding.variety")}
            </p>
            <p className="mt-0.5 text-sm text-muted">
              {translate("onboarding.varietyHelp")}
            </p>
            <div
              role="radiogroup"
              aria-labelledby="variety-label"
              className="mt-3 grid gap-2 sm:grid-cols-2"
            >
              <ChoiceCard
                selected={prefs.variety === "british"}
                onClick={() => void update({ variety: "british" })}
                title={translate("onboarding.british")}
                description="colour · flat · holiday · lift"
                descriptionLang="en"
              />
              <ChoiceCard
                selected={prefs.variety === "american"}
                onClick={() => void update({ variety: "american" })}
                title={translate("onboarding.american")}
                description="color · apartment · vacation · elevator"
                descriptionLang="en"
              />
            </div>
          </div>
        </Step>
      );
  }
  return (
    <div className="min-h-dvh bg-bg">
      <header className="mx-auto flex h-16 max-w-2xl items-center px-5 sm:px-8">
        <Link
          to="/"
          className="inline-flex items-center rounded-lg"
          aria-label={translate("app.brandHome")}
        >
          <Brand small />
        </Link>
      </header>
      <main className="mx-auto max-w-2xl px-5 pb-16 sm:px-8">
        <div className="pt-4 sm:pt-8">
          <p className="mb-2 text-sm text-muted">
            {translate("onboarding.step", {
              current: stepIndex + 1,
              total: steps.length,
            })}
          </p>
          <ProgressBar
            value={(stepIndex + 1) / steps.length}
            label={translate("onboarding.step", {
              current: stepIndex + 1,
              total: steps.length,
            })}
          />
        </div>
        {stepIndex === 0 && (
          <div className="mt-8">
            <h1 className="text-[1.85rem] leading-tight font-semibold tracking-[-0.02em] sm:text-[2.2rem]">
              {translate("onboarding.title")}
            </h1>
            <p className="mt-2 text-[1.0625rem] text-muted">
              {translate("onboarding.subtitle")}
            </p>
          </div>
        )}
        {stepIndex > 0 && (
          <h1 className="sr-only">{translate("onboarding.title")}</h1>
        )}
        <div key={step} className="mt-8">
          {content}
        </div>
        <div className="sticky bottom-0 -mx-5 mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 bg-bg px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:-mx-8 sm:px-8">
          <Button
            variant="ghost"
            icon={ArrowLeft}
            onClick={() => goToStep(stepIndex - 1)}
            disabled={stepIndex === 0}
          >
            {translate("common.back")}
          </Button>
          <div className="flex flex-wrap gap-2">
            {skippable.includes(step) && !isLast && (
              <Button variant="ghost" onClick={() => goToStep(stepIndex + 1)}>
                {translate("common.skip")}
              </Button>
            )}
            {isLast ? (
              <Fragment>
                {suggestPlacement && (
                  <Button variant="secondary" onClick={() => void finish(true)}>
                    {translate("onboarding.takePlacement")}
                  </Button>
                )}
                <Button onClick={() => void finish(false)} iconEnd={ArrowRight}>
                  {translate("onboarding.finish")}
                </Button>
              </Fragment>
            ) : (
              <Button
                onClick={() => goToStep(stepIndex + 1)}
                iconEnd={ArrowRight}
              >
                {translate("common.next")}
              </Button>
            )}
          </div>
        </div>
        <p className="mt-6 text-center text-sm">
          <button
            type="button"
            className="inline-flex min-h-11 items-center px-2 text-muted underline-offset-2 hover:underline"
            onClick={() => void finish(false)}
          >
            {translate("onboarding.skipAll")}
          </button>
        </p>
      </main>
    </div>
  );
}
function Step({
  title,
  help,
  children,
}: {
  title: string;
  help?: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset>
      <legend className="text-[1.35rem] leading-snug font-semibold tracking-[-0.01em]">
        {title}
      </legend>
      {help && <p className="mt-1.5 text-muted">{help}</p>}
      <div className="mt-6">{children}</div>
    </fieldset>
  );
}
