import { Loader2, Snail, Volume2, VolumeX, type LucideIcon } from "lucide-react";
import { useTranslate } from "../i18n/provider";
import { say, stopSound, useNowPlaying } from "../lib/sound";
import { usePreferences } from "./PreferencesProvider";
import { Button, classes } from "./ui";

/** Says texts in the learner's accent. */
export function useSay() {
  const { prefs } = usePreferences();
  return (text: string, slow = false) => say(text, prefs.variety, slow);
}

/** What the recording of a text is doing now, if it is the one playing. */
export function useSoundOf(text: string) {
  const now = useNowPlaying();
  return now?.text === text ? now : null;
}

export function SpeakerIcon({ text, className }: { text: string; className?: string }) {
  const sound = useSoundOf(text);
  const icon = "size-[1.15em] shrink-0";
  if (sound?.status === "loading") return <Loader2 className={classes(icon, "animate-spin", className)} aria-hidden />;
  if (sound?.status === "failed") return <VolumeX className={classes(icon, "text-danger", className)} aria-hidden />;
  return <Volume2 className={classes(icon, sound && "animate-pulse", className)} aria-hidden />;
}

/** A round button that says a word or sentence, and stops it when pressed again. */
export function ListenButton({
  text,
  size = "md",
  className,
}: {
  text: string;
  size?: "sm" | "md";
  className?: string;
}) {
  const t = useTranslate();
  const sayIt = useSay();
  const sound = useSoundOf(text);
  const playing = sound !== null && sound.status !== "failed";
  const label = playing ? t("sound.stop") : t(sound ? "sound.failed" : "sound.listenTo", { text });
  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        if (playing) stopSound();
        else void sayIt(text);
      }}
      aria-label={label}
      title={sound?.status === "failed" ? label : undefined}
      className={classes(
        "grid shrink-0 place-items-center rounded-full transition-colors",
        size === "sm" ? "size-9 text-base" : "size-11 text-lg",
        playing ? "bg-primary text-on-primary" : "bg-primary-soft text-primary-text hover:brightness-[0.96]",
        className,
      )}
    >
      <SpeakerIcon text={text} />
    </button>
  );
}

/** The two big buttons of a listening question: at normal speed and slowly. */
export function ListenPanel({ text }: { text: string }) {
  const t = useTranslate();
  const sound = useSoundOf(text);
  return (
    <div className="flex flex-col items-center gap-3 rounded-[1.5rem] bg-surface-2 px-5 py-7">
      <div className="flex items-center gap-4">
        <PanelButton text={text} icon={Volume2} label={t("sound.listen")} big />
        <PanelButton text={text} icon={Snail} label={t("sound.slowly")} slow />
      </div>
      {sound?.status === "failed" && (
        <p role="status" className="text-center text-sm text-danger">
          {t("sound.failed")}
        </p>
      )}
    </div>
  );
}

function PanelButton({
  text,
  icon: Icon,
  label,
  big,
  slow = false,
}: {
  text: string;
  icon: LucideIcon;
  label: string;
  big?: boolean;
  slow?: boolean;
}) {
  const sayIt = useSay();
  const sound = useSoundOf(text);
  const mine = sound?.slow === slow && sound.status !== "failed";
  return (
    <button
      type="button"
      onClick={() => (mine ? stopSound() : void sayIt(text, slow))}
      aria-label={label}
      title={label}
      className={classes(
        "grid place-items-center rounded-full transition-colors active:scale-[0.97]",
        big ? "size-20 bg-primary text-on-primary hover:bg-primary-hover" : "size-13 bg-surface text-primary-text ring-1",
        !big && (mine ? "ring-2 ring-primary" : "ring-border hover:ring-border-strong"),
        big && mine && "ring-4 ring-primary/25",
      )}
    >
      {mine && sound.status === "loading" ? (
        <Loader2 className={classes(big ? "size-9" : "size-6", "animate-spin")} aria-hidden />
      ) : (
        <Icon className={classes(big ? "size-9" : "size-6", mine && "animate-pulse")} aria-hidden />
      )}
    </button>
  );
}

/** Says several texts one after another. */
export function ListenAll({ texts, className }: { texts: string[]; className?: string }) {
  const t = useTranslate();
  const sayIt = useSay();
  const now = useNowPlaying();
  const playing = now !== null && now.status !== "failed" && texts.includes(now.text);
  const playAll = async () => {
    for (const text of texts) if (!(await sayIt(text))) return;
  };
  return (
    <Button
      variant="soft"
      size="sm"
      icon={playing ? VolumeX : Volume2}
      className={className}
      onClick={() => (playing ? stopSound() : void playAll())}
    >
      {t(playing ? "sound.stop" : "sound.listenAll")}
    </Button>
  );
}
