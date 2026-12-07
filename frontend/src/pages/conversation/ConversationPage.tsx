import { useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, CircleCheck, Sparkles } from "lucide-react";
import {
  LEVEL_LABELS,
  type CorrectionMode,
} from "../../../../shared/constants";
import { getScenario } from "../../../../shared/scenarios";
import { useTranslate } from "../../i18n/provider";
import { usePreferences } from "../../components/PreferencesProvider";
import { Interpolate } from "../../components/Interpolate";
import { Button, ChoiceCard, Notice, Segmented } from "../../components/ui";
import { TutorMark } from "../../components/ChatMessages";
import { contentIcon } from "../../components/content-icons";
import { usePageMeta } from "../../lib/use-page-meta";
import { pageMeta } from "../../data/page-meta";
import { useAiStatus } from "../../lib/use-ai-status";
import { NotFound } from "../NotFound";
import { partnerName } from "./helpers";
import { ScrollPage } from "./helpers";
import { RolePlay } from "./RolePlay";

export type Difficulty = "easy" | "standard" | "challenging";

export function ConversationPage() {
  const t = useTranslate();
  const { scenarioId = "" } = useParams();
  const scenario = getScenario(scenarioId);
  usePageMeta({
    ...(pageMeta(`/conversation/${scenarioId}`) ?? { title: "Conversation" }),
    path: `/conversation/${scenarioId}`,
    noindex: !scenario,
  });
  const { prefs } = usePreferences();
  const [started, setStarted] = useState<{
    difficulty: Difficulty;
    correction: CorrectionMode;
  } | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>(
    ["pre-a1", "a1"].includes(prefs.level) ? "easy" : "standard",
  );
  const [correction, setCorrection] = useState<CorrectionMode>(
    prefs.correctionMode,
  );
  const status = useAiStatus();
  if (!scenario)
    return (
      <ScrollPage>
        <NotFound />
      </ScrollPage>
    );
  const Icon = contentIcon(scenario.icon);
  if (started)
    return (
      <RolePlay
        key={`${started.difficulty}-${started.correction}`}
        scenario={scenario}
        {...started}
        onRestart={() => setStarted(null)}
      />
    );
  const name = partnerName(scenario);
  return (
    <ScrollPage>
      <Link
        to="/conversation"
        className="-ms-2 inline-flex h-11 items-center gap-1.5 rounded-full px-2 text-sm text-muted hover:text-text"
      >
        <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden />
        {t("conversation.allScenarios")}
      </Link>
      <header className="mt-4">
        <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5 font-medium text-primary-text">
            <Icon className="size-4" aria-hidden />
            {t("conversation.from", {
              level: LEVEL_LABELS[scenario.minLevel].code,
            })}
          </span>
          <span aria-hidden>·</span>
          <span>{t("nav.conversation")}</span>
        </p>
        <h1
          className="mt-2 text-[2rem] leading-tight font-semibold tracking-[-0.02em] text-balance sm:text-[2.5rem]"
          lang="en"
        >
          {scenario.title}
        </h1>
        <p
          className="mt-3 text-[1.0625rem] leading-relaxed text-muted"
          lang="en"
        >
          {scenario.setting}
        </p>
      </header>
      <div className="card mt-8 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <TutorMark className="size-9" />
          <p className="min-w-0">
            <strong className="font-semibold">
              {name ?? t("conversation.partner")}
            </strong>
            <span className="text-muted">
              {" · "}
              <span lang="en">
                {name
                  ? scenario.aiRole.slice(name.length + 1).trim()
                  : scenario.aiRole}
              </span>
            </span>
            <br />
            <span className="text-muted">
              <Interpolate
                text={t("conversation.youAre")}
                values={{
                  role: (
                    <span className="text-text" lang="en">
                      {scenario.learnerRole}
                    </span>
                  ),
                }}
              />
            </span>
          </p>
        </div>
        <h2 className="mt-6 text-sm font-medium text-muted">
          {t("conversation.goals")}
        </h2>
        <ul className="mt-2.5 space-y-2" lang="en">
          {scenario.objectives.map((goal) => (
            <li key={goal} className="flex gap-2.5">
              <CircleCheck
                className="mt-1 size-4 shrink-0 text-primary"
                aria-hidden
              />
              {goal}
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-10 space-y-8">
        <div>
          <p className="mb-3 font-semibold" id="difficulty">
            {t("conversation.difficulty")}
          </p>
          <Segmented
            label={t("conversation.difficulty")}
            value={difficulty}
            onChange={setDifficulty}
            className="w-full"
            options={[
              { value: "easy", label: t("conversation.easy") },
              { value: "standard", label: t("conversation.standard") },
              { value: "challenging", label: t("conversation.challenging") },
            ]}
          />
        </div>
        <fieldset>
          <legend className="mb-3 font-semibold">
            {t("conversation.corrections")}
          </legend>
          <div
            className="grid gap-2"
            role="radiogroup"
            aria-label={t("conversation.corrections")}
          >
            {(
              [
                [
                  "major",
                  t("settings.correctMajor"),
                  t("settings.correctMajorHelp"),
                ],
                [
                  "immediate",
                  t("settings.correctAll"),
                  t("settings.correctAllHelp"),
                ],
                [
                  "end",
                  t("settings.correctNone"),
                  t("settings.correctNoneHelp"),
                ],
              ] as const
            ).map(([mode, title, description]) => (
              <ChoiceCard
                key={mode}
                selected={correction === mode}
                onClick={() => setCorrection(mode)}
                title={title}
                description={description}
              />
            ))}
          </div>
        </fieldset>
        {status && !status.available && (
          <Notice tone="warning">{t("conversation.unavailable")}</Notice>
        )}
        <Button
          size="lg"
          className="w-full"
          icon={Sparkles}
          disabled={status?.available === false}
          onClick={() => setStarted({ difficulty, correction })}
        >
          {t("conversation.start")}
        </Button>
      </div>
    </ScrollPage>
  );
}
