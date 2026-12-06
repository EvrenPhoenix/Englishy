import { useState } from "react";
import { Link, useParams } from "react-router";
import {
  ArrowLeft,
  Bot,
  ChevronDown,
  CircleCheck,
  CircleX,
  Dumbbell,
} from "lucide-react";
import { LEVEL_LABELS } from "../../../shared/constants";
import { grammar } from "../data/grammar";
import { Button, ButtonLink } from "../components/ui";
import { RichText } from "../components/RichText";
import { PracticeSession } from "../components/PracticeSession";
import { usePageMeta } from "../lib/use-page-meta";
import { pageMeta } from "../data/page-meta";
import { NotFound } from "./NotFound";

export const findGrammarTopic = (id: string) =>
  grammar.find((topic) => topic.id === id);

export function GrammarTopicPage() {
  const { topicId = "" } = useParams();
  const topic = findGrammarTopic(topicId);
  usePageMeta({
    ...(pageMeta(`/grammar/${topicId}`) ?? { title: "Grammar" }),
    path: `/grammar/${topicId}`,
    noindex: !topic,
  });
  const [details, setDetails] = useState(false);
  const [practising, setPractising] = useState(false);
  if (!topic) return <NotFound />;
  return (
    <article className="mx-auto max-w-2xl">
      <Link
        to="/grammar"
        className="-ms-2 inline-flex h-11 items-center gap-1.5 rounded-full px-2 text-sm text-muted hover:text-text"
      >
        <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden />
        {" Grammar library"}
      </Link>
      <header className="mt-4">
        <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted">
          <span className="font-medium text-primary-text">
            {LEVEL_LABELS[topic.level].code}
          </span>
          <span aria-hidden>·</span>
          <span>{topic.category}</span>
        </p>
        <h1 className="mt-2 text-[2rem] leading-tight font-semibold tracking-[-0.02em] text-balance sm:text-[2.5rem]">
          {topic.title}
        </h1>
        <p className="mt-3 text-[1.0625rem] leading-relaxed text-muted">
          {topic.summary}
        </p>
      </header>
      <section className="mt-10" aria-labelledby="grammar-simple">
        <h2 id="grammar-simple" className={heading}>
          In simple words
        </h2>
        <div className="mt-4 space-y-4 text-[1.0625rem] leading-[1.75]">
          {topic.simple.map((line) => (
            <p key={line}>
              <RichText text={line} />
            </p>
          ))}
        </div>
        <button
          type="button"
          aria-expanded={details}
          onClick={() => setDetails(!details)}
          className="-ms-2 mt-3 inline-flex h-11 items-center gap-1 rounded-full px-2 font-medium text-primary-text hover:bg-primary-soft/60"
        >
          {details ? "Hide details" : "More detail"}{" "}
          <ChevronDown
            className={`size-4 transition-transform ${details ? "rotate-180" : ""}`}
            aria-hidden
          />
        </button>
        {details && (
          <div className="tint mt-3 space-y-3 p-5 leading-relaxed">
            {topic.detailed.map((line) => (
              <p key={line}>
                <RichText text={line} />
              </p>
            ))}
          </div>
        )}
      </section>
      <section className="mt-12" aria-labelledby="grammar-examples">
        <h2 id="grammar-examples" className={heading}>
          Examples
        </h2>
        <ul className="mt-4 space-y-3">
          {topic.examples.map((example) => (
            <li
              key={example}
              className="border-s-2 border-primary/40 ps-4 text-[1.0625rem]"
            >
              <RichText text={example} />
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-12" aria-labelledby="grammar-mistakes">
        <h2 id="grammar-mistakes" className={heading}>
          Common mistakes
        </h2>
        <ul className="mt-4 space-y-3">
          {topic.mistakes.map((mistake) => (
            <li key={mistake.wrong} className="card p-5">
              <p className="flex items-start gap-2.5 text-muted">
                <CircleX
                  className="mt-0.5 size-5 shrink-0 text-danger"
                  aria-label="Incorrect"
                />
                <span className="line-through decoration-danger/60">
                  {mistake.wrong}
                </span>
              </p>
              <p className="mt-1.5 flex items-start gap-2.5 text-[1.0625rem] font-medium">
                <CircleCheck
                  className="mt-0.5 size-5 shrink-0 text-success"
                  aria-label="Correct"
                />
                {mistake.right}
              </p>
              <p className="mt-2 ps-7.5 text-muted">{mistake.why}</p>
            </li>
          ))}
        </ul>
      </section>
      {(topic.notes?.length ?? 0) > 0 && (
        <section className="mt-12" aria-labelledby="grammar-notes">
          <h2 id="grammar-notes" className={heading}>
            Usage notes
          </h2>
          <ul className="mt-4 list-disc space-y-2 ps-5 text-[1.0625rem] leading-relaxed marker:text-primary">
            {topic.notes?.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </section>
      )}
      <section className="mt-12" aria-labelledby="practice-h">
        <h2 id="practice-h" className={heading}>
          Practice
        </h2>
        {practising ? (
          <div className="mt-5">
            <PracticeSession
              exercises={topic.exercises}
              title={topic.title}
              activityType="grammar"
              refId={`grammar:${topic.id}`}
            />
          </div>
        ) : (
          <div className="tint mt-4 flex flex-wrap items-center justify-between gap-4 p-5">
            <p className="text-muted">
              {topic.exercises.length}
              {" questions to check you have it."}
            </p>
            <Button icon={Dumbbell} onClick={() => setPractising(true)}>
              Practise
            </Button>
          </div>
        )}
      </section>
      <section className="mt-12" aria-labelledby="grammar-related">
        <h2 id="grammar-related" className={heading}>
          Related topics
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {topic.related.map((id) => {
            const related = findGrammarTopic(id);
            return related ? (
              <Link
                key={id}
                to={`/grammar/${id}`}
                className="inline-flex h-10 items-center rounded-full bg-surface px-4 text-[0.95rem] ring-1 ring-border hover:ring-border-strong"
              >
                {related.title}
              </Link>
            ) : null;
          })}
        </div>
        <ButtonLink
          className="mt-6"
          to={`/tutor?q=${encodeURIComponent(`Can you explain ${topic.title.toLowerCase()} with more examples?`)}`}
          variant="soft"
          icon={Bot}
        >
          Ask the tutor
        </ButtonLink>
      </section>
    </article>
  );
}

const heading = "text-[1.3rem] font-semibold tracking-[-0.01em]";
