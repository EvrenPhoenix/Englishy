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
// The simpler pages no longer show these: Home's four suggested questions (the tutor has its own), the recent activity
// list on Progress, the locked levels on Learn (a learner above A1 sees one note instead) and Learn's subtitle.
const simplifiedKeys = [
  "home.chip1",
  "home.chip2",
  "home.chip2Prompt",
  "home.chip3",
  "home.chip4",
  "dashboard.recent",
  "dashboard.noActivity",
  "lesson.locked",
  "learn.subtitle",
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
// New labels: "Your AI key", where a learner adds their own AI key, and its old sidebar section; "Real life" (its
// place in the navigation and its card on Home); the tabs inside Learn (Course) and Practise (Exercises); and the
// AI tutor's New chat button.
const addedKeys = {
  ar: {
    "nav.ownkey": "مفتاح الذكاء الاصطناعي الخاص بك",
    "nav.ownKeySection": "استخدم مفتاحك الخاص",
    "nav.reallife": "الحياة اليومية",
    "home.realLifeBody": "افهم رسالة وصلتك، ثم اكتب ردّك.",
    "nav.course": "الدورة",
    "nav.exercises": "التمارين",
    "chat.new": "محادثة جديدة",
  },
  bn: {
    "nav.ownkey": "আপনার এআই কী",
    "nav.ownKeySection": "নিজের কী ব্যবহার করুন",
    "nav.reallife": "বাস্তব জীবন",
    "home.realLifeBody": "পাওয়া কোনো বার্তা বুঝুন, তারপর আপনার উত্তর লিখুন।",
    "nav.course": "কোর্স",
    "nav.exercises": "অনুশীলনী",
    "chat.new": "নতুন চ্যাট",
  },
  en: {
    "nav.ownkey": "Your AI key",
    "nav.ownKeySection": "Use your own key",
    "nav.reallife": "Real life",
    "home.realLifeBody": "Understand a message you got, then write your reply.",
    "nav.course": "Course",
    "nav.exercises": "Exercises",
    "chat.new": "New chat",
  },
  es: {
    "nav.ownkey": "Tu clave de IA",
    "nav.ownKeySection": "Usa tu propia clave",
    "nav.reallife": "Vida real",
    "home.realLifeBody": "Entiende un mensaje que recibiste y escribe tu respuesta.",
    "nav.course": "Curso",
    "nav.exercises": "Ejercicios",
    "chat.new": "Nuevo chat",
  },
  fr: {
    "nav.ownkey": "Votre clé d'IA",
    "nav.ownKeySection": "Utilisez votre propre clé",
    "nav.reallife": "Vie quotidienne",
    "home.realLifeBody": "Comprenez un message reçu, puis écrivez votre réponse.",
    "nav.course": "Cours",
    "nav.exercises": "Exercices",
    "chat.new": "Nouvelle discussion",
  },
  hi: {
    "nav.ownkey": "आपकी एआई कुंजी",
    "nav.ownKeySection": "अपनी कुंजी इस्तेमाल करें",
    "nav.reallife": "असल ज़िंदगी",
    "home.realLifeBody": "मिला हुआ संदेश समझें, फिर अपना जवाब लिखें।",
    "nav.course": "कोर्स",
    "nav.exercises": "अभ्यास प्रश्न",
    "chat.new": "नई चैट",
  },
  pt: {
    "nav.ownkey": "Sua chave de IA",
    "nav.ownKeySection": "Use sua própria chave",
    "nav.reallife": "Vida real",
    "home.realLifeBody": "Entenda uma mensagem que você recebeu e escreva sua resposta.",
    "nav.course": "Curso",
    "nav.exercises": "Exercícios",
    "chat.new": "Nova conversa",
  },
  zh: {
    "nav.ownkey": "你的 AI 密钥",
    "nav.ownKeySection": "使用你自己的密钥",
    "nav.reallife": "日常生活",
    "home.realLifeBody": "看懂收到的消息，然后写出你的回复。",
    "nav.course": "课程",
    "nav.exercises": "习题",
    "chat.new": "新对话",
  },
};
// Privacy: with the learner's own key, AI requests go from the browser to OpenRouter first.
const ownKeyFaq = {
  from: "Messages to the AI are sent from our server to NVIDIA’s API to generate a reply. We do not sell your data or use advertising trackers. Your saved chats stay in your browser. See Help & About for full details.",
  to: "Messages to the AI are sent from our server to NVIDIA’s API to generate a reply. If you add your own OpenRouter key, they go from your browser to OpenRouter first, and through our server only if your key fails. We do not sell your data or use advertising trackers. Your saved chats stay in your browser. See Help & About for full details.",
};
const ownKeyPrivacy = {
  tag: "p",
  children: [
    { tag: "strong", children: "Sent to OpenRouter" },
    " only if you add your own key under ",
    { tag: "link", to: "/ownkey", children: "Your AI key" },
    ": the same request then goes from your browser straight to OpenRouter with your key, and through our server only if your key fails. OpenRouter and the company running the model process it under their own terms. Your key stays in this browser and is sent only to OpenRouter; it is never in a backup, and deleting your data removes it.",
  ],
};
const li = (children) => ({ tag: "li", children });
const helpEdits = [
  [
    'The AI tutor, conversation practice, writing feedback and "Explain in my language" use large language models provided by NVIDIA. Status on this server:',
    'The AI tutor, conversation practice, writing feedback, Real life and "Explain in my language" use large language models provided by NVIDIA. Status on this server:',
  ],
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

// Insert `item` right after the one array item anywhere in `tree` whose strong heading is `heading`.
function insertAfterHeading(tree, heading, item) {
  const found = [];
  (function visit(node) {
    if (Array.isArray(node))
      node.forEach((child, index) => {
        if (child?.tag === "p" && isDeepStrictEqual(child.children?.[0], { tag: "strong", children: heading }))
          found.push([node, index]);
        else visit(child);
      });
    else if (node && typeof node === "object") Object.values(node).forEach(visit);
  })(tree);
  assert.equal(found.length, 1, `expected one paragraph headed ${heading}`);
  const [list, index] = found[0];
  list.splice(index + 1, 0, item);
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


// The full Pre-A1 and A1 course: 13 units of 8 lessons (104 lessons, from 43 in 7 units). Every lesson of the release
// keeps its id and content. What may differ is listed here:
// - nine lessons moved to the unit that now teaches their topic (moves below), and old unit 7 ("Moving forward")
//   became "Food and shopping";
// - lessons gained a can-do line (`canDo`) and the order they teach in, card by card (`cards`);
// - lessons' word lists only grow: words a lesson teaches join the learner's review when it is done;
// - units gained a goal (`canDo`) and a role-play to use it (`scenario`); four titles or descriptions changed;
// - new lessons, units and vocabulary topics, taken from the source as they are new content.
const moves = {
  "a1-shopping": ["a1-u6", "a1-u7"],
  "a1-present-continuous": ["a1-u7", "a1-u9"],
  "a1-questions": ["a1-u7", "a1-u9"],
  "a1-negatives": ["a1-u7", "a1-u10"],
  "a1-reading": ["a1-u7", "a1-u10"],
  "a1-past-be": ["a1-u7", "a1-u12"],
  "a1-past-simple": ["a1-u7", "a1-u12"],
  "a1-future": ["a1-u7", "a1-u13"],
  "a1-everyday-conversation": ["a1-u7", "a1-u13"],
};
const unitEdits = {
  "pa1-u2": {
    title: ["Numbers and colours", "Numbers, colours and things"],
    description: [
      "Count, say prices and describe everyday things.",
      "Count, say prices, ages and phone numbers, and name colours, things and animals.",
    ],
  },
  "a1-u4": {
    description: [
      "The verbs be and have, articles, plurals and adjectives.",
      "The verbs be and have, countries, articles, plurals and adjectives.",
    ],
  },
  "a1-u6": {
    description: [
      "Places, prepositions, directions, transport and shopping.",
      "Places, directions, transport, tickets and signs.",
    ],
  },
  "a1-u7": {
    title: ["Moving forward", "Food and shopping"],
    description: [
      "Present continuous, questions, the past, the future and real conversations.",
      "Meals, ordering at a café, quantities, shops and paying.",
    ],
  },
};

function addFields(record, source, fields) {
  for (const field of fields) {
    assert.ok(!(field in record), `${record.id}.${field} is new`);
    if (field in source) record[field] = source[field];
  }
}

// Part 1's new labels: Today's plan, card lessons, the road, stories, checkpoints, "What you can do" and the level
// certificate. They are new in every locale; their text is the locale files' own.
const courseKeys = [
  "lesson.new",
  "lesson.cardOf",
  "lesson.gotIt",
  "lesson.progress",
  "lesson.comesBack",
  "lesson.inARow",
  "lesson.oneMoreLook",
  "lesson.toGo",
  "lesson.youCanNow",
  "lesson.rightFirstTime",
  "lesson.wordsAdded",
  "lesson.allFixed",
  "lesson.loadFailed",
  "lesson.words",
  "lesson.grammarMore",
  "lesson.levelUp",
  "today.plan",
  "today.about",
  "today.reviewWords",
  "today.reviewed",
  "today.lesson",
  "today.story",
  "today.checkpoint",
  "today.useIt",
  "today.mixedReview",
  "today.done",
  "today.where",
  "today.whereUnit",
  "today.rolePlay",
  "today.quickQuestions",
  "today.allDone",
  "today.keepGoing",
  "today.next",
  "today.stepsDone",
  "learn.yourRoad",
  "learn.roadProgress",
  "learn.goal",
  "learn.story",
  "learn.checkpoint",
  "learn.checkpointPassed",
  "learn.unitShape",
  "learn.testOut",
  "learn.lessonOf",
  "learn.storyNext",
  "learn.checkpointNext",
  "learn.nextLevel",
  "story.label",
  "story.intro",
  "story.done",
  "story.start",
  "story.readAgain",
  "checkpoint.intro",
  "checkpoint.testOut",
  "checkpoint.passed",
  "checkpoint.notYet",
  "checkpoint.notYetBody",
  "progress.canDo",
  "progress.levelComplete",
  "progress.levelInProgress",
  "progress.wordsLearned",
  "progress.reviewTomorrow",
  "progress.reviewToday",
  "progress.certificateHint",
  "progress.certificateReady",
  "certificate.title",
  "certificate.name",
  "certificate.nameHelp",
  "certificate.save",
  "certificate.share",
  "certificate.locked",
];

function applyCourseChanges(release, source) {
  assert.equal(release.lessons.length, 43, "lessons in the release");
  assert.equal(release.units.length, 7, "units in the release");
  const releaseLessons = new Map(release.lessons.map((lesson) => [lesson.id, lesson]));
  for (const id of releaseLessons.keys())
    assert.ok(source.lessons.some((lesson) => lesson.id === id), `${id} is still in the course`);
  release.lessons = source.lessons.map((lesson) => {
    const old = releaseLessons.get(lesson.id);
    if (!old) return lesson;
    const row = { ...old };
    if (moves[row.id]) setField(row, "unitId", ...moves[row.id]);
    addFields(row, lesson, ["canDo", "cards"]);
    if (lesson.vocab) {
      for (const word of old.vocab ?? []) assert.ok(lesson.vocab.includes(word), `${row.id} still teaches ${word}`);
      row.vocab = lesson.vocab;
    }
    return row;
  });
  for (const [id, [from]] of Object.entries(moves))
    assert.equal(releaseLessons.get(id)?.unitId, from, `${id} was in ${from}`);

  const releaseUnits = new Map(release.units.map((unit) => [unit.id, unit]));
  release.units = source.units.map((unit) => {
    const old = releaseUnits.get(unit.id);
    if (!old) return unit;
    const row = { ...old };
    for (const [field, [from, to]] of Object.entries(unitEdits[row.id] ?? {})) setField(row, field, from, to);
    addFields(row, unit, ["canDo", "scenario"]);
    return row;
  });
  assert.ok([...releaseUnits.keys()].every((id) => release.units.some((unit) => unit.id === id)), "every unit stays");

  const topics = new Set(release.vocabularyTopics.map((topic) => topic.id));
  assert.equal(topics.size, 11, "vocabulary topics in the release");
  release.vocabularyTopics = [
    ...release.vocabularyTopics,
    ...source.vocabularyTopics.filter((topic) => !topics.has(topic.id)),
  ];

  for (const [code, messages] of Object.entries(release.dictionaries)) {
    const own = source.dictionaries[code];
    for (const key of courseKeys) {
      assert.ok(!(key in messages), `${code}.${key} is new`);
      assert.equal(typeof own?.[key], "string", `${code}.${key} is translated`);
      messages[key] = own[key];
    }
  }
}

export function applyReleaseChanges(release, source) {
  // Clone into this realm, so the edits compare and change plain objects.
  for (const name of ["lessons", "units", "vocabularyTopics", "grammar", "placement", "placementSkills", "catalogues", "dictionaries", "constants"])
    release[name] = structuredClone(release[name]);

  // 66 lesson questions and 1 level-check question needed audio; grammar had none.
  assert.equal(dropAudio(release.lessons, "exercises"), 66, "audio lesson questions");
  assert.equal(dropAudio(release.grammar, "exercises"), 0, "audio grammar questions");
  assert.equal(dropAudio(release.placement, "questions"), 1, "audio level-check questions");
  assert.equal(release.placementSkills.listening, "Listening");
  delete release.placementSkills.listening;

  // "Real life": the tones a reply can take, and the length limit for its texts.
  const { constants } = release;
  assert.ok(!("REPLY_TONES" in constants) && !("realLifeChars" in constants.LIMITS), "Real life constants are new");
  constants.REPLY_TONES = ["friendly", "polite", "formal"];
  constants.LIMITS.realLifeChars = 2000;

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
  const faq = catalogues.faq.find((item) => item.q === "What happens to what I type to the AI?");
  setField(faq, "a", ownKeyFaq.from, ownKeyFaq.to);
  insertAfterHeading(catalogues.helpArticles, "Sent to NVIDIA", ownKeyPrivacy);
  assert.equal(catalogues.speakingActivities.length, 5);
  delete catalogues.speakingActivities;
  // Progress no longer lists recent activity, so the names of activity types went with it.
  assert.equal(catalogues.activityLabels.lesson, "Lesson", "activity labels in the release");
  delete catalogues.activityLabels;

  for (const [code, messages] of Object.entries(release.dictionaries)) {
    for (const key of [...removedKeys, ...simplifiedKeys]) {
      assert.ok(key in messages, `${code}.${key} in the release`);
      delete messages[key];
    }
    assert.ok(moreHelp[code], `settings.moreHelp change for ${code}`);
    setField(messages, "settings.moreHelp", ...moreHelp[code]);
    assert.ok(addedKeys[code], `new labels for ${code}`);
    for (const [key, text] of Object.entries(addedKeys[code])) {
      assert.ok(!(key in messages), `${code}.${key} is new`);
      messages[key] = text;
    }
  }
  applyCourseChanges(release, source);
  return release;
}
