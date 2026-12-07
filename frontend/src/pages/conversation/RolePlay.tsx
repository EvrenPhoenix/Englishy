import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  BookOpen,
  ClipboardList,
  Languages,
  Lightbulb,
  MessageSquareQuote,
  RefreshCw,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { LIMITS, type CorrectionMode } from "../../../../shared/constants";
import { type Scenario } from "../../../../shared/scenarios";
import {
  conversationReportSchema,
  type ConversationReport,
} from "../../../../shared/schemas";
import { useTranslate } from "../../i18n/provider";
import { usePreferences } from "../../components/PreferencesProvider";
import { classes, Button, Notice } from "../../components/ui";
import {
  LearnerBubble,
  TutorMessage,
  TypingIndicator,
} from "../../components/ChatMessages";
import { Composer } from "../../components/Composer";
import { Markdown } from "../../components/Markdown";
import { useAiProfile } from "../../lib/use-ai-profile";
import { recentMessages } from "../../lib/chat-history";
import { useOnline } from "../../lib/use-online";
import { useActiveTime } from "../../lib/use-active-time";
import { useChat, type ChatMessage } from "../../lib/use-chat";
import { logActivity, newId } from "../../lib/activity";
import { saveConversation } from "../../lib/conversations";
import { aiErrorMessage, postJson } from "../../lib/ai";
import { Difficulty } from "./ConversationPage";
import { partnerName } from "./helpers";
import { ReportView } from "./ReportView";

type Assist =
  | { kind: "error"; text: string }
  | {
      kind: "replies" | "translate" | "explain";
      list?: string[];
      text?: string;
    };

export function RolePlay({
  scenario,
  difficulty,
  correction,
  onRestart,
}: {
  scenario: Scenario;
  difficulty: Difficulty;
  correction: CorrectionMode;
  onRestart: () => void;
}) {
  const t = useTranslate();
  const profile = useAiProfile();
  const { prefs } = usePreferences();
  const online = useOnline();
  const activeTime = useActiveTime();
  const [draft, setDraft] = useState("");
  const [focusSignal, setFocusSignal] = useState(0);
  const [panel, setPanel] = useState<"vocab" | "starters" | null>(null);
  const [assist, setAssist] = useState<Assist | null>(null);
  const [thinking, setThinking] = useState(false);
  const [report, setReport] = useState<ConversationReport | null>(null);
  const [reporting, setReporting] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const id = useRef(newId("conv_"));
  const startedAt = useRef(new Date().toISOString());
  const scroller = useRef<HTMLDivElement>(null);
  const name = partnerName(scenario);

  const opening: ChatMessage = {
    role: "assistant",
    content: scenario.opening,
    at: startedAt.current,
  };
  const save = (messages: ChatMessage[], result?: ConversationReport) => {
    if (!prefs.saveConversations) return;
    void saveConversation({
      id: id.current,
      kind: "scenario",
      scenarioId: scenario.id,
      title: scenario.title,
      messages,
      createdAt: startedAt.current,
      updatedAt: new Date().toISOString(),
      report: result,
    });
  };
  const chat = useChat(
    "/api/ai/conversation",
    (messages) => ({
      profile,
      scenarioId: scenario.id,
      difficulty,
      correctionMode: correction,
      messages: recentMessages("conversation", messages).map(
        ({ role, content }) => ({ role, content }),
      ),
    }),
    [opening],
    (messages) => save(messages),
  );
  useEffect(() => {
    scroller.current?.scrollTo({
      top: scroller.current.scrollHeight,
      behavior: "smooth",
    });
  }, [chat.messages.length, chat.streaming, assist, panel]);

  const turns = chat.messages.filter((m) => m.role === "user").length;
  const send = (text = draft) => {
    const trimmed = text.trim();
    if (!trimmed || chat.busy || trimmed.length > LIMITS.messageChars) return;
    setAssist(null);
    chat.send(trimmed);
    setDraft("");
  };
  const fillDraft = (text: string) => {
    setDraft(text);
    setFocusSignal((n) => n + 1);
  };
  const help = async (kind: "replies" | "translate" | "explain") => {
    setThinking(true);
    setAssist(null);
    setPanel(null);
    try {
      const reply = await postJson<{ suggestions?: string[]; text?: string }>(
        "/api/ai/assist",
        {
          profile,
          scenarioId: scenario.id,
          kind,
          messages: recentMessages("assist", chat.messages).map(
            ({ role, content }) => ({ role, content }),
          ),
        },
      );
      setAssist({ kind, list: reply.suggestions, text: reply.text });
    } catch (err) {
      setAssist({ kind: "error", text: aiErrorMessage(err) });
    } finally {
      setThinking(false);
    }
  };
  const finish = async () => {
    setReporting(true);
    setReportError(null);
    try {
      const raw = await postJson("/api/ai/report", {
        profile,
        scenarioId: scenario.id,
        messages: recentMessages("report", chat.messages).map(
          ({ role, content }) => ({ role, content }),
        ),
      });
      const parsed = conversationReportSchema.safeParse(raw);
      if (!parsed.success) throw Error("invalid");
      setReport(parsed.data);
      save(chat.messages, parsed.data);
      await logActivity({
        type: "conversation",
        title: scenario.title,
        refId: scenario.id,
        durationSec: Math.min(activeTime.take(), 3600),
        xp: 15,
      });
    } catch (err) {
      setReportError(
        err instanceof Error && err.message === "invalid"
          ? t("conversation.reportInvalid")
          : aiErrorMessage(err),
      );
    } finally {
      setReporting(false);
    }
  };

  if (report)
    return (
      <ReportView scenario={scenario} report={report} onRestart={onRestart} />
    );
  const helpBlocked = thinking || chat.busy || !online;
  const correctionLabel = t(
    correction === "immediate"
      ? "settings.correctAll"
      : correction === "major"
        ? "settings.correctMajor"
        : "settings.correctNone",
  );

  return (
    <section className="flex h-full flex-col" aria-labelledby="conv-title">
      <header className="shrink-0 px-4 pt-2 sm:px-6 lg:pt-5">
        <div className="mx-auto flex min-h-14 max-w-3xl items-center justify-between gap-2 border-b border-border pb-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onRestart}
              className="-ms-2.5 grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-text"
              aria-label={t("conversation.back")}
            >
              <ArrowLeft className="size-5 rtl:-scale-x-100" aria-hidden />
            </button>
            <div className="min-w-0">
              <h1
                id="conv-title"
                className="truncate leading-tight font-semibold"
                lang="en"
              >
                {scenario.title}
              </h1>
              <p className="truncate text-sm text-muted">
                {t(`conversation.${difficulty}`)}
                {" · "}
                {correctionLabel}
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="secondary"
            icon={ClipboardList}
            disabled={turns < 1 || chat.busy || reporting || !online}
            onClick={() => void finish()}
          >
            {reporting ? (
              t("conversation.writingReport")
            ) : (
              <>
                <span className="sm:hidden">{t("conversation.finish")}</span>
                <span className="hidden sm:inline">
                  {t("conversation.finishFeedback")}
                </span>
              </>
            )}
          </Button>
        </div>
      </header>
      <div
        ref={scroller}
        className="min-h-0 flex-1 overflow-y-auto"
        aria-busy={chat.busy}
      >
        <div className="mx-auto w-full max-w-3xl space-y-7 px-4 pt-4 pb-6 sm:px-6">
          {chat.messages.map((message, i) =>
            message.role === "user" ? (
              <LearnerBubble key={i}>{message.content}</LearnerBubble>
            ) : (
              <TutorMessage key={i} name={name}>
                <Markdown text={message.content} />
              </TutorMessage>
            ),
          )}
          {chat.streaming !== null && (
            <TutorMessage name={name}>
              {chat.streaming ? (
                <Markdown text={chat.streaming} />
              ) : (
                <TypingIndicator />
              )}
            </TutorMessage>
          )}
          {chat.error && (
            <Notice
              tone="danger"
              action={
                <Button
                  size="sm"
                  variant="secondary"
                  icon={RefreshCw}
                  onClick={chat.retry}
                >
                  {t("common.retry")}
                </Button>
              }
            >
              {chat.error}
            </Notice>
          )}
          {reportError && <Notice tone="danger">{reportError}</Notice>}
          {thinking && (
            <p
              className="flex items-center gap-2 text-sm text-muted"
              role="status"
            >
              <Sparkles className="size-4 animate-pulse" aria-hidden />
              {t("conversation.thinking")}
            </p>
          )}
          {assist && (
            <div
              className="animate-fade-up rounded-3xl bg-indigo-soft p-4 text-sm"
              role="status"
            >
              {assist.kind === "error" ? (
                <p>{assist.text}</p>
              ) : assist.list ? (
                <>
                  <p className="mb-2.5 font-medium">
                    {t("conversation.youCouldSay")}
                  </p>
                  <div className="flex flex-col gap-2">
                    {assist.list.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => fillDraft(suggestion)}
                        lang="en"
                        className="rounded-2xl bg-surface px-4 py-2.5 text-start transition-colors hover:bg-surface-2"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <p
                  className="whitespace-pre-wrap"
                  lang={
                    assist.kind === "translate"
                      ? prefs.explanationLanguage
                      : undefined
                  }
                >
                  {assist.text}
                </p>
              )}
            </div>
          )}
          {panel && (
            <div className="animate-fade-up rounded-3xl bg-surface-2 p-4 text-sm">
              {panel === "vocab" ? (
                <ul className="grid gap-1.5 sm:grid-cols-2">
                  {scenario.vocabulary.map((item) => (
                    <li key={item.word}>
                      <strong lang="en">{item.word}</strong>{" "}
                      <span className="text-muted" lang="en">
                        {"— "}
                        {item.meaning}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {scenario.starters.map((starter) => (
                    <button
                      key={starter}
                      type="button"
                      lang="en"
                      onClick={() =>
                        fillDraft(starter.replace("…", "").trimEnd() + " ")
                      }
                      className="rounded-full bg-surface px-3.5 py-1.5 transition-colors hover:bg-surface-3"
                    >
                      {starter}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="shrink-0 px-4 pb-3 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <div
            className="-mx-1 mb-2 flex gap-1.5 overflow-x-auto px-1 pb-1"
            role="group"
            aria-label={t("conversation.help")}
          >
            <HelpChip
              icon={MessageSquareQuote}
              disabled={helpBlocked}
              onClick={() => void help("replies")}
            >
              {t("conversation.suggest")}
            </HelpChip>
            <HelpChip
              icon={BookOpen}
              active={panel === "vocab"}
              onClick={() => setPanel(panel === "vocab" ? null : "vocab")}
            >
              {t("conversation.vocab")}
            </HelpChip>
            <HelpChip
              icon={Lightbulb}
              active={panel === "starters"}
              onClick={() => setPanel(panel === "starters" ? null : "starters")}
            >
              {t("conversation.starters")}
            </HelpChip>
            {prefs.explanationLanguage !== "en" && (
              <HelpChip
                icon={Languages}
                disabled={helpBlocked}
                onClick={() => void help("translate")}
              >
                {t("conversation.translate")}
              </HelpChip>
            )}
            <HelpChip
              icon={Sparkles}
              disabled={helpBlocked}
              onClick={() => void help("explain")}
            >
              {t("conversation.explain")}
            </HelpChip>
          </div>
          <Composer
            value={draft}
            onChange={setDraft}
            onSubmit={() => send()}
            onStop={chat.stop}
            busy={chat.busy}
            disabled={!online}
            label={t("conversation.yourReply")}
            placeholder={
              online ? t("conversation.replyPlaceholder") : t("chat.offlineTitle")
            }
            maxLength={LIMITS.messageChars}
            focusSignal={focusSignal}
            autoFocus
            inputLang="en"
          />
        </div>
      </div>
    </section>
  );
}

function HelpChip({
  icon: Icon,
  children,
  onClick,
  disabled,
  active,
}: {
  icon: LucideIcon;
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={classes(
        "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm whitespace-nowrap transition-colors disabled:opacity-45",
        active
          ? "border-primary bg-primary-soft text-primary-text"
          : "border-border bg-surface hover:bg-surface-2",
      )}
    >
      <Icon className="size-4" aria-hidden />
      {children}
    </button>
  );
}
