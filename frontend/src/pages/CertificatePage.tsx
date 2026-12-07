import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, Download, Share2 } from "lucide-react";
import { BRAND } from "../../../shared/brand";
import { LEVEL_LABELS } from "../../../shared/constants";
import { useTranslate } from "../i18n/provider";
import { usePageMeta } from "../lib/use-page-meta";
import { useStoredValue } from "../lib/use-stored-value";
import { learnerDatabase } from "../lib/storage-keys";
import { readLessonProgress } from "../lib/database";
import { lessonsForLevel, levelComplete, unitsForLevel } from "../lib/course";
import { availableLevels } from "../data/course-metadata";
import type { CourseLevel } from "../data/types";
import { Button, ButtonLink } from "../components/ui";
import { NotFound } from "./NotFound";

const WIDTH = 1600;
const HEIGHT = 1130;
const FONT = '"Lexend Variable", ui-sans-serif, system-ui, sans-serif';

interface CertificateText {
  name: string;
  level: string;
  skills: string[];
  date: string;
}

/** Englishy's icon, drawn at (x, y) with side `size`. */
function drawLogo(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 64, size / 64);
  const gradient = ctx.createLinearGradient(0, 0, 64, 64);
  gradient.addColorStop(0, "#14b8a6");
  gradient.addColorStop(0.55, "#0f766e");
  gradient.addColorStop(1, "#4338ca");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.roundRect(0, 0, 64, 64, 18);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.fill(new Path2D("M19 15h26a8 8 0 0 1 8 8v13a8 8 0 0 1-8 8H31l-9 7v-7h-3a8 8 0 0 1-8-8V23a8 8 0 0 1 8-8Z"));
  ctx.fillStyle = "#0f766e";
  [20, 14, 20].forEach((width, i) => {
    ctx.beginPath();
    ctx.roundRect(22, 21.5 + i * 6.4, width, 4.2, 2.1);
    ctx.fill();
  });
  ctx.restore();
}

/** Draws the certificate: a calm card in Englishy's colours with the level, the name and what the learner can do. */
function drawCertificate(canvas: HTMLCanvasElement, text: CertificateText) {
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#e1f0ec";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(48, 48, WIDTH - 96, HEIGHT - 96, 40);
  ctx.fill();
  ctx.strokeStyle = "#0f6e66";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(72, 72, WIDTH - 144, HEIGHT - 144, 28);
  ctx.stroke();

  drawLogo(ctx, 140, 136, 72);
  ctx.fillStyle = "#1a1c1b";
  ctx.textBaseline = "middle";
  ctx.font = `600 40px ${FONT}`;
  ctx.fillText(BRAND.name, 232, 174);

  // What the learner can do: one column for a short list, two for a long one. A short list moves the whole text
  // down, so it sits in the middle of the card.
  const columns = text.skills.length > 4 ? 2 : 1;
  const perColumn = Math.ceil(text.skills.length / columns);
  const top = Math.max(0, 5 - perColumn) * 29;

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#0f6e66";
  ctx.font = `600 34px ${FONT}`;
  ctx.fillText(`CERTIFICATE · ${text.level}`, WIDTH / 2, top + 330);
  ctx.fillStyle = "#1a1c1b";
  ctx.font = `600 ${text.name ? 84 : 72}px ${FONT}`;
  ctx.fillText(text.name || "English learner", WIDTH / 2, top + 450, WIDTH - 360);
  ctx.fillStyle = "#5b605e";
  ctx.font = `400 34px ${FONT}`;
  ctx.fillText(`has completed ${text.level} on ${BRAND.name} and can:`, WIDTH / 2, top + 530, WIDTH - 320);

  ctx.textAlign = "left";
  ctx.font = `400 29px ${FONT}`;
  const columnWidth = columns === 2 ? 600 : 900;
  const left = (WIDTH - columns * columnWidth - (columns - 1) * 80) / 2;
  text.skills.forEach((skill, i) => {
    const column = Math.floor(i / perColumn);
    const x = left + column * (columnWidth + 80);
    const y = top + 620 + (i % perColumn) * 58;
    ctx.fillStyle = "#116232";
    ctx.beginPath();
    ctx.arc(x + 12, y - 10, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x + 6, y - 10);
    ctx.lineTo(x + 10.5, y - 5.5);
    ctx.lineTo(x + 18.5, y - 14.5);
    ctx.stroke();
    ctx.fillStyle = "#1a1c1b";
    ctx.fillText(skill, x + 40, y, columnWidth - 44);
  });

  ctx.textAlign = "center";
  ctx.fillStyle = "#5b605e";
  ctx.font = `400 26px ${FONT}`;
  ctx.fillText(
    `${text.date} · ${BRAND.defaultSiteUrl.replace(/^https:\/\//, "")}`,
    WIDTH / 2,
    HEIGHT - 132,
  );
}

const isLevel = (value: string): value is CourseLevel =>
  availableLevels.some((level) => level === value);

/** A level's certificate, to save as a picture or share. The name is optional and never leaves the page. */
export function CertificatePage() {
  const { level = "" } = useParams();
  return isLevel(level) ? <Certificate level={level} /> : <NotFound />;
}

function Certificate({ level }: { level: CourseLevel }) {
  const t = useTranslate();
  const code = LEVEL_LABELS[level].code;
  usePageMeta({ title: t("certificate.title", { level: code }), noindex: true });
  const records = useStoredValue(learnerDatabase.stores.lessons, readLessonProgress, undefined);
  const done = useMemo(
    () =>
      new Set(
        (records ?? [])
          .filter((row) => row.status === "completed")
          .map((row) => row.lessonId),
      ),
    [records],
  );
  const complete = records ? levelComplete(level, done) : false;
  // The day the level was finished: the latest completion among its lessons.
  const finishedOn = useMemo(() => {
    const ids = new Set(lessonsForLevel(level).map((lesson) => lesson.id));
    const dates = (records ?? [])
      .filter((row) => row.completedAt && ids.has(row.lessonId))
      .map((row) => row.completedAt as string)
      .sort();
    return dates.length ? new Date(dates[dates.length - 1]) : new Date();
  }, [records, level]);
  const [name, setName] = useState("");
  const [image, setImage] = useState<string>();
  const [file, setFile] = useState<File>();
  useEffect(() => {
    if (!complete) return;
    let active = true;
    const canvas = document.createElement("canvas");
    // Draw once the font is ready, so the card uses Englishy's typeface.
    void Promise.all([
      document.fonts.load(`600 40px ${FONT}`),
      document.fonts.load(`400 30px ${FONT}`),
    ])
      .catch(() => {})
      .then(() => {
        if (!active) return;
        drawCertificate(canvas, {
          name: name.trim(),
          level: code,
          skills: unitsForLevel(level).map((unit) => unit.canDo),
          date: finishedOn.toLocaleDateString("en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric",
          }),
        });
        setImage(canvas.toDataURL("image/png"));
        canvas.toBlob((blob) => {
          if (active && blob)
            setFile(new File([blob], `${BRAND.name}-${code}-certificate.png`, { type: "image/png" }));
        }, "image/png");
      });
    return () => {
      active = false;
    };
  }, [complete, name, code, level, finishedOn]);
  const canShare =
    !!file && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });
  return (
    <div className="mx-auto max-w-3xl">
      <Link
        to="/progress"
        className="-ms-2 mb-6 inline-flex h-11 items-center gap-1.5 rounded-full px-2 text-sm text-muted hover:text-text"
      >
        <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden />
        {t("nav.progress")}
      </Link>
      <h1 className="text-[2rem] leading-tight font-semibold tracking-[-0.02em]">
        {t("certificate.title", { level: code })}
      </h1>
      {!records ? null : !complete ? (
        <div className="mt-4">
          <p className="text-muted">{t("certificate.locked", { level: code })}</p>
          <ButtonLink to="/learn" className="mt-5">
            {t("nav.learn")}
          </ButtonLink>
        </div>
      ) : (
        <>
          <label className="mt-6 block max-w-sm">
            <span className="block text-sm font-medium">{t("certificate.name")}</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={40}
              autoComplete="name"
              className="field mt-1.5 h-11 w-full px-3.5"
            />
            <span className="mt-1 block text-sm text-muted">{t("certificate.nameHelp")}</span>
          </label>
          <div className="mt-6 overflow-hidden rounded-[1.25rem] shadow-card ring-1 ring-border">
            {image ? (
              <img
                src={image}
                alt={`${t("certificate.title", { level: code })}${name.trim() ? `: ${name.trim()}` : ""}`}
                className="block h-auto w-full"
                width={WIDTH}
                height={HEIGHT}
              />
            ) : (
              <div className="aspect-[1600/1130] animate-pulse bg-surface-2" />
            )}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <a
              href={image}
              download={`${BRAND.name}-${code}-certificate.png`}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 py-2 text-[0.95rem] font-medium text-on-primary hover:bg-primary-hover"
            >
              <Download className="size-[1.1em]" aria-hidden />
              {t("certificate.save")}
            </a>
            {canShare && (
              <Button
                variant="secondary"
                icon={Share2}
                onClick={() =>
                  void navigator
                    .share({ files: [file!], title: t("certificate.title", { level: code }) })
                    .catch(() => {})
                }
              >
                {t("certificate.share")}
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
