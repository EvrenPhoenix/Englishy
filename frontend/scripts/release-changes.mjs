// Intended changes since the recovered release. check-data.mjs applies them to the
// reference before comparing, so the source must still match the release exactly apart
// from what is listed here. Every change first checks that the release really has the old
// content, so a change can't hide a difference it doesn't describe.
import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";

// Read aloud, speaking and dictation were removed: the Web Speech API features, the
// Speaking & Listening page and every question that needed audio or a microphone.
const audioTypes = new Set(["listen", "dictation", "speak"]);
const removedKeys = [
  "nav.speaking",
  "common.listen",
  "settings.audio",
  "chat.listen",
  "settings.sound",
  "settings.speed",
  "settings.slower",
  "settings.normal",
  "settings.faster",
  "settings.testVoice",
  "settings.voice",
];
// settings.moreHelp no longer offers to choose a voice.
const moreHelp = {
  ar: [
    "استخدم لغات مختلفة للقوائم والشروح، واختر صوتًا، والمزيد.",
    "استخدم لغات مختلفة للقوائم والشروح، والمزيد.",
  ],
  bn: [
    "মেনু ও ব্যাখ্যার জন্য আলাদা ভাষা, কণ্ঠস্বর বাছাই এবং আরও অনেক কিছু।",
    "মেনু ও ব্যাখ্যার জন্য আলাদা ভাষা এবং আরও অনেক কিছু।",
  ],
  en: [
    "Use different languages for menus and explanations, choose a voice and more.",
    "Use different languages for menus and explanations, and more.",
  ],
  es: [
    "Usa idiomas distintos para menús y explicaciones, elige una voz y más.",
    "Usa idiomas distintos para menús y explicaciones, y más.",
  ],
  fr: [
    "Utilisez des langues différentes pour les menus et les explications, choisissez une voix, etc.",
    "Utilisez des langues différentes pour les menus et les explications, etc.",
  ],
  hi: [
    "मेन्यू और व्याख्या के लिए अलग भाषाएँ, आवाज़ चुनना और भी बहुत कुछ।",
    "मेन्यू और व्याख्या के लिए अलग भाषाएँ और भी बहुत कुछ।",
  ],
  pt: [
    "Use idiomas diferentes para menus e explicações, escolha uma voz e mais.",
    "Use idiomas diferentes para menus e explicações, e mais.",
  ],
  zh: ["为菜单和讲解使用不同语言、选择声音等。", "为菜单和讲解使用不同语言等。"],
};
const li = (children) => ({ tag: "li", children });
const helpEdits = [
  [
    li(
      "Speaking practice gives transcription-based feedback. It is not a precise pronunciation score.",
    ),
    null,
  ],
  [
    li(
      "Needs internet: the AI tutor, conversation practice, writing feedback, AI explanations and (in most browsers) speech recognition.",
    ),
    li(
      "Needs internet: the AI tutor, conversation practice, writing feedback and AI explanations.",
    ),
  ],
  [
    {
      tag: "p",
      children: [
        { tag: "strong", children: "Microphone" },
        ": speaking practice only starts after you agree and your browser grants permission. It uses your browser's speech recognition, which in some browsers (such as Chrome) sends audio to the browser maker for transcription. ",
        "Englishy",
        " never records or stores audio.",
      ],
    },
    null,
  ],
  [
    li(
      "No timed exercises. Audio and speaking exercises always have a text alternative or can be skipped without affecting your score.",
    ),
    li("No timed exercises."),
  ],
];

// Replace (or, with `to` null, remove) the one array item anywhere in `tree` equal to `from`.
function editItem(tree, from, to) {
  const found = [];
  (function visit(node) {
    if (Array.isArray(node))
      node.forEach((item, index) => {
        if (isDeepStrictEqual(item, from)) found.push([node, index]);
        else visit(item);
      });
    else if (node && typeof node === "object") Object.values(node).forEach(visit);
  })(tree);
  assert.equal(found.length, 1, `expected one ${JSON.stringify(from)}`);
  const [list, index] = found[0];
  if (to) list[index] = to;
  else list.splice(index, 1);
}

function setField(record, field, from, to) {
  assert.equal(record[field], from, `${field} in the release`);
  record[field] = to;
}

function dropAudio(rows, field) {
  let removed = 0;
  for (const row of rows) {
    const kept = row[field].filter((item) => !audioTypes.has(item.type));
    removed += row[field].length - kept.length;
    row[field] = kept;
  }
  return removed;
}

export function applyReleaseChanges(release) {
  // Clone into this realm, so the edits compare and change plain objects.
  for (const name of ["lessons", "grammar", "placement", "placementSkills", "catalogues", "dictionaries"])
    release[name] = structuredClone(release[name]);

  // 66 lesson questions and 1 level-check question needed audio; grammar had none.
  assert.equal(dropAudio(release.lessons, "exercises"), 66, "audio lesson questions");
  assert.equal(dropAudio(release.grammar, "exercises"), 0, "audio grammar questions");
  assert.equal(dropAudio(release.placement, "questions"), 1, "audio level-check questions");
  assert.equal(release.placementSkills.listening, "Listening");
  delete release.placementSkills.listening;

  const { catalogues } = release;
  const feature = (title) => catalogues.features.find((item) => item.title === title);
  setField(
    feature("Practice that explains"),
    "text",
    "Thirteen exercise types with instant, kind feedback. Mistakes come with an explanation, never a penalty.",
    "Ten exercise types with instant, kind feedback. Mistakes come with an explanation, never a penalty.",
  );
  setField(feature("Real-life conversations"), "icon", "Mic", "MessagesSquare");
  // The landing page's fourth "Learning that adapts to you" tile now describes mistake review.
  editItem(
    catalogues.learningFeatures,
    {
      icon: "Mic",
      t: "Speaking when you are ready",
      d: "Optional listening and speaking practice with your browser’s speech features. Every accent is welcome.",
    },
    {
      icon: "RotateCcw",
      t: "Mistakes come back",
      d: "Questions you get wrong wait in your review list until you answer them correctly.",
    },
  );
  for (const [from, to] of helpEdits) editItem(catalogues.helpArticles, from, to);
  assert.equal(catalogues.speakingActivities.length, 5);
  delete catalogues.speakingActivities;

  for (const [code, messages] of Object.entries(release.dictionaries)) {
    for (const key of removedKeys) {
      assert.ok(key in messages, `${code}.${key} in the release`);
      delete messages[key];
    }
    assert.ok(moreHelp[code], `settings.moreHelp change for ${code}`);
    setField(messages, "settings.moreHelp", ...moreHelp[code]);
  }
  return release;
}
