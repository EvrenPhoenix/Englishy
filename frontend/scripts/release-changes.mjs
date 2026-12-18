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
  ar: ["استخدم لغات مختلفة للقوائم والشروح، واختر صوتًا، والمزيد.", "استخدم لغات مختلفة للقوائم والشروح، والمزيد."],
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
  hi: ["मेन्यू और व्याख्या के लिए अलग भाषाएँ, आवाज़ चुनना और भी बहुत कुछ।", "मेन्यू और व्याख्या के लिए अलग भाषाएँ और भी बहुत कुछ।"],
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
    "nav.reallife": "الحياة الواقعية",
    "home.realLifeBody": "افهم رسالة وصلتك، ثم اكتب ردّك.",
    "nav.course": "الدورة",
    "nav.exercises": "التمارين",
    "chat.new": "محادثة جديدة",
  },
  bn: {
    "nav.ownkey": "আপনার AI কী",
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
    "nav.ownkey": "Votre clé d’IA",
    "nav.ownKeySection": "Utilisez votre propre clé",
    "nav.reallife": "Vie réelle",
    "home.realLifeBody": "Comprenez un message reçu, puis écrivez votre réponse.",
    "nav.course": "Cours",
    "nav.exercises": "Exercices",
    "chat.new": "Nouvelle discussion",
  },
  hi: {
    "nav.ownkey": "आपकी AI कुंजी",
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
    "nav.reallife": "现实生活",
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
  [li("Speaking practice gives transcription-based feedback. It is not a precise pronunciation score."), null],
  [
    li(
      "Needs internet: the AI tutor, conversation practice, writing feedback, AI explanations and (in most browsers) speech recognition.",
    ),
    li("Needs internet: the AI tutor, conversation practice, writing feedback and AI explanations."),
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
  "today.stepsDone",
  "learn.yourRoad",
  "learn.roadProgress",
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

// The older screens in the learner's language: the messages, labels and errors they showed only in English. The
// learning content itself (lessons, stories, grammar topics, scenarios, help articles) stays in English. They are new
// in every locale; their text is the locale files' own.
const screenKeys = [
  "common.on",
  "common.off",
  "common.clear",
  "common.checking",
  "common.remove",
  "common.category",
  "error.chunk",
  "error.home",
  "chart.dailyGoal",
  "chart.showChart",
  "chart.showTable",
  "chart.caption",
  "chart.day",
  "chart.minutes",
  "chart.activities",
  "chart.summary",
  "chart.activity",
  "chart.activityMany",
  "chart.dayMinutes",
  "exercise.mc",
  "exercise.blank",
  "exercise.order",
  "exercise.match",
  "exercise.translate",
  "exercise.spot",
  "exercise.correct",
  "exercise.recall",
  "exercise.reading",
  "exercise.write",
  "exercise.practiceAttempt",
  "exercise.noExplanation",
  "exercise.asking",
  "exercise.correctAnswer",
  "exercise.yourAnswer",
  "exercise.gap",
  "exercise.yourSentence",
  "exercise.removeWord",
  "exercise.words",
  "exercise.selected",
  "exercise.matchHelp",
  "exercise.mistakes",
  "exercise.matched",
  "exercise.sentenceWords",
  "exercise.correction",
  "exercise.submit",
  "exercise.getFeedback",
  "exercise.corrected",
  "exercise.aiCaution",
  "exercise.example",
  "exercise.wordCount",
  "feedback.optional",
  "feedback.grammar",
  "feedback.spelling",
  "feedback.punctuation",
  "feedback.phrasing",
  "feedback.vocabulary",
  "feedback.tone",
  "feedback.clarity",
  "feedback.structure",
  "feedback.style",
  "ownKey.fallbackNotice",
  "ownKey.settingsLink",
  "ownKey.pausedTitle",
  "ownKey.activeTitle",
  "ownKey.badgePaused",
  "ownKey.badge",
  "ownKey.noteSame",
  "ownKey.noteLargest",
  "ownKey.noteFastest",
  "ownKey.pasteFirst",
  "ownKey.nvidiaKey",
  "ownKey.notOpenRouter",
  "ownKey.incomplete",
  "ownKey.invalidKey",
  "ownKey.noCredits",
  "ownKey.refused",
  "ownKey.privacy",
  "ownKey.modelUnavailable",
  "ownKey.slow",
  "ownKey.dailyLimit",
  "ownKey.minuteLimit",
  "ownKey.modelsBusy",
  "ownKey.badRequest",
  "ownKey.modelsDown",
  "ownKey.offline",
  "ownKey.unreachable",
  "ownKey.notSupported",
  "ownKey.deviceOffline",
  "ownKey.failedChecks",
  "ownKey.requestFailed",
  "ownKey.brokeOff",
  "ownKey.emptyReply",
  "ownKey.intro",
  "ownKey.pasteAgain",
  "ownKey.wentWrong",
  "ownKey.step1",
  "ownKey.step2",
  "ownKey.step3",
  "ownKey.label",
  "ownKey.hide",
  "ownKey.show",
  "ownKey.remember",
  "ownKey.rememberOn",
  "ownKey.rememberOff",
  "ownKey.checkSave",
  "ownKey.justNow",
  "ownKey.until",
  "ownKey.untilCheck",
  "ownKey.checkFailed",
  "ownKey.keyLabel",
  "ownKey.savedDevice",
  "ownKey.tabOnly",
  "ownKey.paused",
  "ownKey.pausedBody",
  "ownKey.inUse",
  "ownKey.inUseBody",
  "ownKey.freeToday",
  "ownKey.left",
  "ownKey.checkingLower",
  "ownKey.unknownOffline",
  "ownKey.lastRequest",
  "ownKey.noneYet",
  "ownKey.answeredOwn",
  "ownKey.answeredSkipped",
  "ownKey.answeredFallback",
  "ownKey.model",
  "ownKey.tryTutor",
  "ownKey.checkKey",
  "ownKey.changeKey",
  "ownKey.removeTitle",
  "ownKey.removeBody",
  "ownKey.freeLimits",
  "ownKey.privacyNote",
  "ownKey.whyNotNvidia",
  "ownKey.whyNotNvidiaBody",
  "lesson.aiExplanation",
  "ai.offline",
  "ai.network",
  "ai.stopped",
  "ai.unavailable",
  "ai.checkUnavailable",
  "ai.checkFailed",
  "ai.checkUnsupported",
  "ai.checkTimeout",
  "ai.timeout",
  "ai.interrupted",
  "ai.noReply",
  "ai.retryAfter",
  "ai.disabled",
  "ai.notConfigured",
  "ai.invalidRequest",
  "ai.rateLimited",
  "ai.dailyLimit",
  "ai.busy",
  "ai.invalidModel",
  "ai.serverTimeout",
  "ai.invalidOutput",
  "ai.forbiddenOrigin",
  "ai.tooLarge",
  "ai.internal",
  "ai.checkRequired",
  "ai.verificationUnavailable",
  "ai.usageUnavailable",
  "ai.checkTitle",
  "ai.checkNote",
  "chat.shortened",
  "chat.notSaved",
  "chat.deleteTitle",
  "chat.deleteBody",
  "settings.notJson",
  "settings.damaged",
  "settings.notBackup",
  "settings.otherLanguage",
  "settings.tooLarge",
  "settings.restored",
  "settings.readyRestore",
  "settings.merge",
  "settings.replace",
  "settings.backupInfo",
  "settings.cleared",
  "settings.replaceTitle",
  "settings.replaceButton",
  "settings.replaceBody",
  "settings.clearBody",
  "settings.clearTitle",
  "practise.grammarTopic",
  "practise.aiNoticeTitle",
  "practise.aiNotice",
  "practise.mixed",
  "practise.mixedBody",
  "practise.mistakes",
  "practise.mistakesOne",
  "practise.mistakesMany",
  "practise.mistakeReview",
  "practise.flashcards",
  "practise.flashcardsBody",
  "practise.topics",
  "practise.accuracy",
  "practise.aiTitle",
  "practise.aiInvalid",
  "practise.custom",
  "practise.customBody",
  "practise.topicLabel",
  "practise.topicPlaceholder",
  "practise.creating",
  "practise.create",
  "practise.lessonsInstead",
  "review.in10min",
  "review.inOneDay",
  "review.inDays",
  "review.emptyTitle",
  "review.emptyBody",
  "review.dueOne",
  "review.dueMany",
  "review.nothingDue",
  "review.cardsBody",
  "review.recall",
  "review.recallBody",
  "review.again",
  "review.hard",
  "review.good",
  "review.easy",
  "review.complete",
  "review.reviewedOne",
  "review.reviewedMany",
  "review.left",
  "review.end",
  "review.whichWord",
  "review.typeWord",
  "review.dontKnow",
  "review.almost",
  "review.theWord",
  "review.showMeaning",
  "review.howWell",
  "review.shortcut",
  "progress.lessonsCompleted",
  "progress.minutesLearned",
  "progress.wordsSaved",
  "progress.experience",
  "progress.activeDays",
  "progress.dayStreak",
  "progress.thisWeek",
  "progress.last14",
  "progress.words",
  "progress.openNotebook",
  "progress.wordsEmpty",
  "progress.masteredRule",
  "progress.earnedCount",
  "progress.earned",
  "badge.first-lesson",
  "badge.first-lesson.about",
  "badge.five-lessons",
  "badge.five-lessons.about",
  "badge.pre-a1",
  "badge.pre-a1.about",
  "badge.a1",
  "badge.a1.about",
  "badge.perfect",
  "badge.perfect.about",
  "badge.words-10",
  "badge.words-10.about",
  "badge.mastered-10",
  "badge.mastered-10.about",
  "badge.conversation",
  "badge.conversation.about",
  "badge.writer",
  "badge.writer.about",
  "badge.hour",
  "badge.hour.about",
  "badge.streak-7",
  "badge.streak-7.about",
  "wordStages.new",
  "wordStages.learning",
  "wordStages.reviewing",
  "wordStages.mastered",
  "wordStage.new",
  "wordStage.learning",
  "wordStage.reviewing",
  "wordStage.mastered",
  "vocab.sections",
  "vocab.myWords",
  "vocab.review",
  "vocab.topics",
  "vocab.emptyTitle",
  "vocab.browseTopics",
  "vocab.addWord",
  "vocab.emptyBody",
  "vocab.searchMine",
  "vocab.ipa",
  "vocab.removeWord",
  "vocab.oftenWith",
  "vocab.similar",
  "vocab.opposite",
  "vocab.myWord",
  "vocab.dueNow",
  "vocab.nextReview",
  "vocab.removeTitle",
  "vocab.removeBody",
  "vocab.searchAll",
  "vocab.searchPlaceholder",
  "vocab.ipaNote",
  "vocab.addTitle",
  "vocab.saveWord",
  "vocab.wordOrPhrase",
  "vocab.partOfSpeech",
  "vocab.meaning",
  "vocab.translationOptional",
  "vocab.exampleOptional",
  "writing.mode.everyday",
  "writing.mode.everyday.hint",
  "writing.mode.email",
  "writing.mode.email.hint",
  "writing.mode.academic",
  "writing.mode.academic.hint",
  "writing.mode.business",
  "writing.mode.business.hint",
  "writing.mode.creative",
  "writing.mode.creative.hint",
  "writing.mode.exam",
  "writing.mode.exam.hint",
  "writing.mode.grammar",
  "writing.mode.grammar.hint",
  "writing.invalid",
  "writing.feedback",
  "writing.errorsOne",
  "writing.errorsMany",
  "writing.optionalCount",
  "writing.aiCaution",
  "writing.yourText",
  "writing.showOptional",
  "writing.suggestionAt",
  "writing.errorAt",
  "writing.legend",
  "writing.noMistakes",
  "writing.error",
  "writing.removeIt",
  "writing.accept",
  "writing.accepted",
  "writing.reject",
  "writing.correctedText",
  "writing.improved",
  "writing.editAgain",
  "writing.backToOriginal",
  "writing.type",
  "writing.task",
  "writing.taskPlaceholder",
  "writing.placeholder",
  "writing.wordsOne",
  "writing.wordsMany",
  "writing.chars",
  "writing.draftKept",
  "writing.improvedLabel",
  "writing.improvedHelp",
  "writing.checking",
  "writing.getFeedback",
  "realLife.invalid",
  "realLife.need",
  "realLife.understand",
  "realLife.reply",
  "realLife.received",
  "realLife.receivedHelp",
  "realLife.textPlaceholder",
  "realLife.tryExample",
  "realLife.example.work",
  "realLife.example.school",
  "realLife.example.delivery",
  "realLife.example.bank",
  "realLife.reading",
  "realLife.explain",
  "realLife.answering",
  "realLife.addAnswering",
  "realLife.say",
  "realLife.sayHelp",
  "realLife.sayPlaceholder",
  "realLife.tone",
  "realLife.tone.friendly",
  "realLife.tone.friendly.hint",
  "realLife.tone.polite",
  "realLife.tone.polite.hint",
  "realLife.tone.formal",
  "realLife.tone.formal.hint",
  "realLife.writing",
  "realLife.again",
  "realLife.write",
  "realLife.privacy",
  "realLife.means",
  "realLife.careful",
  "realLife.todo",
  "realLife.simple",
  "realLife.understandCaution",
  "realLife.yourReply",
  "realLife.says",
  "realLife.correctedTitle",
  "realLife.replyCaution",
  "realLife.saveWord",
  "realLife.wordSaved",
  "realLife.words",
  "realLife.comeBack",
  "realLife.vocabReview",
  "realLife.recent",
  "realLife.clearAll",
  "realLife.notKept",
  "realLife.understood",
  "realLife.replyIcon",
  "realLife.not",
  "conversation.cat.all",
  "conversation.cat.social",
  "conversation.cat.daily",
  "conversation.cat.travel",
  "conversation.cat.work",
  "conversation.cat.health",
  "conversation.from",
  "conversation.challenge",
  "conversation.practised",
  "conversation.allScenarios",
  "conversation.partner",
  "conversation.youAre",
  "conversation.goals",
  "conversation.difficulty",
  "conversation.easy",
  "conversation.standard",
  "conversation.challenging",
  "conversation.corrections",
  "conversation.unavailable",
  "conversation.start",
  "conversation.reportInvalid",
  "conversation.back",
  "conversation.writingReport",
  "conversation.finish",
  "conversation.finishFeedback",
  "conversation.thinking",
  "conversation.youCouldSay",
  "conversation.help",
  "conversation.suggest",
  "conversation.vocab",
  "conversation.starters",
  "conversation.translate",
  "conversation.explain",
  "conversation.yourReply",
  "conversation.replyPlaceholder",
  "conversation.report",
  "conversation.reportNote",
  "conversation.wentWell",
  "conversation.noMistakes",
  "conversation.natural",
  "conversation.usefulVocab",
  "conversation.next",
  "conversation.again",
  "conversation.others",
  "app.brandHome",
  "grammar.cat.all",
  "grammar.cat.words",
  "grammar.cat.verbs",
  "grammar.cat.sentences",
  "grammar.cat.advanced",
  "grammar.search",
  "grammar.noTopics",
  "grammar.noTopicsBody",
  "grammar.library",
  "grammar.simple",
  "grammar.moreDetail",
  "grammar.hideDetails",
  "grammar.examples",
  "grammar.mistakes",
  "grammar.incorrect",
  "grammar.correct",
  "grammar.notes",
  "grammar.practice",
  "grammar.questions",
  "grammar.practise",
  "grammar.related",
  "grammar.askTutor",
  "learn.beyondBody",
  "learn.conversationPractice",
  "learn.levels",
  "learn.goalLine",
  "onboarding.otherHelp",
  "onboarding.min",
  "onboarding.customAria",
  "help.search",
  "help.noMatch",
  "help.resultOne",
  "help.resultMany",
  "help.questions",
  "help.howItWorks",
  "placement.skill.vocabulary",
  "placement.skill.grammar",
  "placement.skill.reading",
  "placement.skill.construction",
  "placement.progress",
  "placement.seeResult",
  "placement.title",
  "placement.heading",
  "placement.intro",
  "placement.time",
  "placement.skills",
  "placement.skipNote",
  "placement.disclaimer",
  "placement.skipForNow",
  "placement.question",
  "placement.stage",
  "placement.suggested",
  "placement.basedOn",
  "placement.whereToStart",
  "placement.startPreA1",
  "placement.startA1",
  "placement.startBeyond",
  "placement.yourLevel",
  "placement.suggestedTag",
  "placement.use",
  "placement.yourSkills",
  "placement.skillScore",
  "placement.weak",
  "placement.balanced",
  "placement.sampleTitle",
  "placement.sampleBody",
  "placement.sampleAria",
  "placement.strengths",
  "today.nextLine",
];

function applyCourseChanges(release, source) {
  assert.equal(release.lessons.length, 43, "lessons in the release");
  assert.equal(release.units.length, 7, "units in the release");
  const releaseLessons = new Map(release.lessons.map((lesson) => [lesson.id, lesson]));
  for (const id of releaseLessons.keys())
    assert.ok(
      source.lessons.some((lesson) => lesson.id === id),
      `${id} is still in the course`,
    );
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
  assert.ok(
    [...releaseUnits.keys()].every((id) => release.units.some((unit) => unit.id === id)),
    "every unit stays",
  );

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
  for (const name of [
    "lessons",
    "units",
    "vocabularyTopics",
    "grammar",
    "placement",
    "placementSkills",
    "catalogues",
    "dictionaries",
    "constants",
  ])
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
  for (const [code, messages] of Object.entries(release.dictionaries)) {
    const own = source.dictionaries[code];
    for (const key of screenKeys) {
      assert.ok(!(key in messages), `${code}.${key} is new`);
      assert.equal(typeof own?.[key], "string", `${code}.${key} is translated`);
      messages[key] = own[key];
    }
  }
  return release;
}
