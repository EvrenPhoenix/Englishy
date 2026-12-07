import { blank, fix, lesson, match, mc, order, reading, recall, spot, story as unitStory, translate, write } from "../lesson-kit.ts";
import type { Lesson } from "../types";

export const lessons: Lesson[] = [
  lesson({
    id: "a1-jobs",
    level: "a1",
    unitId: "a1-u10",
    title: "Jobs",
    minutes: 8,
    skill: "vocabulary",
    icon: "HardHat",
    objectives: ["Name jobs", "Ask and answer: What do you do?", "Use a or an with jobs"],
    canDo: "Say what job you do and where you work",
    cards: [
      {
        explain: [
          "Jobs: a **nurse**, a doctor, a teacher, a **farmer**, a **driver**, a **pilot**, a **police officer**, a **shop assistant**, a **receptionist** and a **manager**.",
          "Use **a** or **an** with a **job**: *She's **a** nurse. He's **an** engineer.*",
        ],
        examples: [{ en: "My mother is a nurse, and my father is a bus driver." }, { en: "I'm a receptionist at a big hotel." }],
        ask: [
          match(
            [
              ["a nurse", "works in a hospital"],
              ["a farmer", "works with animals and plants"],
              ["a pilot", "flies a plane"],
              ["a receptionist", "welcomes people at a hotel"],
            ],
            "Who does what?",
          ),
          mc("He's ___ engineer.", ["an", "a", "the"], 0),
          recall("👮 A person who works for the police", ["police officer", "a police officer", "policeman", "policewoman"]),
        ],
      },
      {
        explain: [
          "Ask about someone's job: **What do you do?** = **What's your job?** — *I'm a driver.* **Where do you work?** — *I work in a hospital / in a shop / at a school.*",
          "No job at the moment? Say *I'm a student.* or *I'm looking for a job.*",
        ],
        examples: [{ en: "What do you do? — I'm a shop assistant. I work in a clothes shop." }],
        ask: [
          mc("What do you do?", ["I'm a teacher.", "I'm fine, thanks.", "I do my homework."], 0),
          order("Where do you work ?"),
          fix("She is nurse.", ["She is a nurse.", "She's a nurse."], "Jobs need a or an: She's a nurse."),
          translate(
            {
              hi: "मेरा भाई किसान है।",
              bn: "আমার ভাই একজন কৃষক।",
              es: "Mi hermano es agricultor.",
              fr: "Mon frère est agriculteur.",
              pt: "Meu irmão é agricultor.",
              ar: "أخي مزارع.",
              zh: "我哥哥是农民。",
            },
            "Say that your brother is a farmer.",
            "my brother is a farmer",
          ),
        ],
      },
    ],
    review: [
      "nurse · farmer · driver · pilot · police officer · shop assistant · receptionist · manager",
      "She's a nurse. He's an engineer. (a / an with jobs)",
      "What do you do? · Where do you work?",
    ],
    vocab: ["job", "nurse", "farmer", "driver", "pilot", "police-officer", "shop-assistant", "receptionist", "manager"],
  }),
  lesson({
    id: "a1-workplace",
    level: "a1",
    unitId: "a1-u10",
    title: "At work",
    minutes: 8,
    skill: "vocabulary",
    icon: "Building",
    objectives: ["Name people and places at work", "Talk about your working day", "Use full-time and part-time"],
    canDo: "Talk about your workplace and your working day",
    cards: [
      {
        explain: [
          "People at work: your **boss** (the person who tells you what to do) and your **colleagues** (the people you work with).",
          "Places: an **office**, a **factory** (where people make things), a shop, a hospital. You can work **for** a **company**: *I work for a car company.*",
        ],
        examples: [{ en: "I work in an office with ten colleagues." }, { en: "My boss is friendly, but she's very busy." }],
        ask: [
          match(
            [
              ["boss", "tells you what to do"],
              ["colleague", "a person you work with"],
              ["factory", "people make things here"],
              ["company", "a business"],
            ],
            "Match the word to its meaning.",
          ),
          mc("I work ___ a big company.", ["for", "at", "of"], 0),
        ],
      },
      {
        explain: [
          "Your working day: *I start at nine and finish at five. I have a lunch **break** at one. On Mondays we have a **meeting**.*",
          "A **full-time** job is about 35 to 40 hours a week. A **part-time** job is fewer hours.",
        ],
        examples: [{ en: "We have a team meeting every Monday morning." }, { en: "She has a part-time job in a café." }],
        ask: [
          blank("I only work three days a week. I have a ___ job.", ["part-time", "part time"]),
          mc("When do you have a break?", ["At eleven, for fifteen minutes.", "In the office.", "With my boss."], 0),
          reading(
            "Monday at Bright Books\n9:00 Start\n10:00 Team meeting with the boss\n12:30 Lunch break\n17:30 Finish",
            "When is the meeting?",
            ["at ten o'clock", "at nine o'clock", "at half past twelve"],
            0,
            undefined,
            "My working day",
          ),
          translate(
            {
              hi: "मेरी दस बजे एक मीटिंग है।",
              bn: "দশটায় আমার একটা মিটিং আছে।",
              es: "Tengo una reunión a las diez.",
              fr: "J’ai une réunion à dix heures.",
              pt: "Eu tenho uma reunião às dez.",
              ar: "عندي اجتماع في الساعة العاشرة.",
              zh: "我十点有个会。",
            },
            "Say that you have a meeting at ten.",
            ["i have a meeting at ten", "i have a meeting at ten o'clock", "i have a meeting at 10", "i've got a meeting at ten", "i've got a meeting at ten o'clock"],
          ),
        ],
      },
    ],
    review: [
      "boss · colleague · office · factory · company (work for a company)",
      "start · finish · a break · a meeting",
      "a full-time job · a part-time job",
    ],
    vocab: ["office", "meeting", "boss", "colleague", "company", "factory", "break", "full-time", "part-time"],
  }),
  lesson({
    id: "a1-school",
    level: "a1",
    unitId: "a1-u10",
    title: "School and studies",
    minutes: 8,
    skill: "vocabulary",
    icon: "NotebookPen",
    objectives: ["Name school subjects", "Talk about classes, homework and exams", "Say what you're good at"],
    canDo: "Talk about what you study",
    cards: [
      {
        explain: [
          "School **subjects**: **maths** (US: *math*), **science**, **history**, **art**, English and music.",
          "Say what you like: *My favourite subject is history.* · *I'm good at maths.* · *I'm not very good at art.*",
        ],
        examples: [{ en: "What's your favourite subject? — Science. It's really interesting." }],
        ask: [
          match(
            [
              ["maths", "numbers"],
              ["history", "the past"],
              ["art", "drawing and painting"],
              ["science", "plants, animals and stars"],
            ],
            "What do you study in each subject?",
          ),
          mc("I'm good ___ maths.", ["at", "in", "on"], 0),
          blank("My favourite ___ is English.", ["subject", "class", "lesson"]),
        ],
      },
      {
        explain: [
          "You **study** in a **class** with other students, and after school you do **homework**.",
          "An **exam** is an important test. If you do well, you **pass**.",
        ],
        examples: [{ en: "I study English at a language school. There are twelve students in my class." }, { en: "I have a maths exam on Friday. I want to pass!" }],
        ask: [
          mc("I do my ___ after dinner.", ["homework", "exam", "subject"], 0),
          recall("An important test at school", ["exam", "an exam", "examination"]),
          spot("I do my homeworks every evening.", "homeworks", "homework", "Homework is uncountable: no -s."),
          translate(
            {
              hi: "मैं विश्वविद्यालय में इतिहास पढ़ता हूँ।",
              bn: "আমি বিশ্ববিদ্যালয়ে ইতিহাস পড়ি।",
              es: "Estudio historia en la universidad.",
              fr: "J’étudie l’histoire à l’université.",
              pt: "Eu estudo história na universidade.",
              ar: "أدرس التاريخ في الجامعة.",
              zh: "我在大学学历史。",
            },
            "Say that you study history at university.",
            ["i study history at university", "i study history at the university", "i'm studying history at university"],
          ),
        ],
      },
    ],
    review: [
      "subjects: maths · science · history · art",
      "I'm good at … · My favourite subject is …",
      "study · class · homework · exam · pass",
    ],
    vocab: ["study", "homework", "subject", "maths", "science", "history", "art", "class", "exam", "pass"],
  }),
  {
    id: "a1-negatives",
    canDo: "Say what isn't true and what you don't do",
    cards: [
      { explain: [0], examples: [0], ask: [1] },
      { explain: [1, 2], examples: [1, 2], ask: [0, 2, 4, 5, 6] },
      { explain: [3], ask: [3] },
    ],
    vocab: ["not", "yet"],
    level: "a1",
    unitId: "a1-u10",
    title: "Negative sentences",
    minutes: 8,
    skill: "grammar",
    icon: "Ban",
    objectives: [
      "Make negatives with be, do and can",
      "Avoid double negatives",
      "Use short negative forms",
    ],
    explanation: [
      "**be**: *I'm not · she isn't · they aren't* (also *she's not, they're not*).",
      "**other verbs (present simple)**: *I don't work · he doesn't work*.",
      "**can**: *I can't swim* (= cannot). **present continuous**: *I'm not working.*",
      "In standard English, use only one negative: *I don't have **any** money.* (not \"I don't have no money\"). You can also say *I have **no** money.*",
    ],
    examples: [
      { en: "I'm not ready yet." },
      { en: "He doesn't eat meat." },
      { en: "We can't come tomorrow." },
    ],
    exercises: [
      {
        type: "blank",
        prompt: "She ___ (not / like) horror films.",
        answers: ["doesn't like", "does not like"],
        explanation: undefined,
        hint: undefined,
        id: "a1-negatives:1",
      },
      {
        type: "blank",
        prompt: "I ___ (not / be) tired.",
        answers: ["'m not", "am not"],
        explanation: undefined,
        hint: undefined,
        id: "a1-negatives:2",
      },
      {
        type: "blank",
        prompt: "They ___ (not / can) come to the party.",
        answers: ["can't", "cannot", "can not"],
        explanation: undefined,
        hint: undefined,
        id: "a1-negatives:3",
      },
      {
        type: "mc",
        prompt: "Choose the standard English sentence.",
        options: [
          "I don't have no time.",
          "I don't have any time.",
          "I not have time.",
        ],
        answer: 1,
        explanation: undefined,
        hint: undefined,
        id: "a1-negatives:4",
      },
      {
        type: "spot",
        sentence: "He don't work on Fridays.",
        wrongIndex: 1,
        correction: "doesn't",
        explanation: "With he/she/it we use doesn't.",
        id: "a1-negatives:5",
      },
      {
        type: "correct",
        sentence: "I no understand.",
        answers: ["I don't understand.", "I do not understand."],
        explanation: "Make negatives with don't + verb.",
        caseSensitive: undefined,
        id: "a1-negatives:6",
      },
      {
        type: "order",
        words: ["We", "aren't", "going", "out", "tonight", "."],
        explanation: undefined,
        alternatives: ["We're not going out tonight ."],
        id: "a1-negatives:7",
      },
    ],
    review: [
      "be + not · don't/doesn't + verb · can't + verb",
      "One negative: I don't have any…",
      "Short forms: isn't, aren't, don't, doesn't, can't",
    ],
    grammarTopic: "common-mistakes",
  },
  lesson({
    id: "a1-forms",
    level: "a1",
    unitId: "a1-u10",
    title: "Filling in a form",
    minutes: 8,
    skill: "reading",
    icon: "ClipboardPen",
    grammarTopic: "punctuation",
    objectives: ["Understand the words on a form", "Write dates and capital letters correctly", "Sign your name"],
    canDo: "Fill in a form with your personal details",
    cards: [
      {
        explain: [
          "A **form** asks for your details: first name, surname, **date of birth**, nationality, address, **postcode** (US: *zip code*), phone number and email. Some forms ask **Male** or **Female**?",
          "In the UK, dates are day/month/year: *02/10/1999* = 2 October 1999. In the US, the month comes first.",
        ],
        examples: [{ en: "My date of birth is 14 March 2001." }, { en: "What's your postcode? — It's M1 4BT." }],
        ask: [
          match(
            [
              ["Surname", "García"],
              ["Date of birth", "05/09/1998"],
              ["Postcode", "M1 4BT"],
              ["Nationality", "Mexican"],
            ],
            "Match the word on the form to the answer.",
          ),
          recall("The letters and numbers at the end of an address", ["postcode", "a postcode", "post code", "zip code"]),
          translate(
            {
              hi: "आपकी जन्म तिथि क्या है?",
              bn: "আপনার জন্ম তারিখ কী?",
              es: "¿Cuál es su fecha de nacimiento?",
              fr: "Quelle est votre date de naissance ?",
              pt: "Qual é a sua data de nascimento?",
              ar: "ما تاريخ ميلادك؟",
              zh: "您的出生日期是什么？",
            },
            "Ask someone their date of birth.",
            ["what's your date of birth", "when were you born"],
          ),
        ],
      },
      {
        explain: [
          "Start names, cities and countries with a **capital letter**: *Ana García, Madrid, Spain*. Some forms ask for CAPITAL LETTERS: *ANA GARCÍA*.",
          "At the end, **sign** the form: write your **signature** (your name in your own way) and the date.",
        ],
        examples: [{ en: "Please write in capital letters and sign at the bottom." }],
        ask: [
          fix("my name is ana and i live in rome.", "My name is Ana and I live in Rome.", "Capital letters for the first word, I, names and places.", true),
          blank("Please ___ here. — OK, here's my signature.", "sign"),
          reading(
            "LANGUAGE SCHOOL · REGISTRATION FORM\nFirst name: Kenji\nSurname: TANAKA\nDate of birth: 02/10/1999\nNationality: Japanese\nAddress: 12 Hill Road, Leeds\nPostcode: LS6 2QT\nSignature: K. Tanaka",
            "When was Kenji born?",
            ["on 2 October 1999", "on 10 February 1999", "in Leeds"],
            0,
            "In the UK the day comes first: 02/10 is 2 October.",
            "Registration form",
          ),
        ],
      },
    ],
    review: [
      "first name · surname · date of birth · nationality · address · postcode",
      "UK dates: day/month/year · male / female",
      "capital letters · sign · signature",
    ],
    vocab: ["form", "date-of-birth", "postcode", "male", "female", "capital-letter", "sign", "signature"],
  }),
  lesson({
    id: "a1-emails",
    level: "a1",
    unitId: "a1-u10",
    title: "A short email at work",
    minutes: 9,
    skill: "writing",
    icon: "Send",
    objectives: ["Send, receive, reply to and attach", "Start and end a work email", "Write a short, polite email"],
    canDo: "Write a short, polite email at work",
    cards: [
      {
        explain: [
          "Email verbs: **send** an email, **receive** an email, **reply** to an email, **attach** a file or a photo. Today a lot of people work **online**.",
          "At work, start with **Dear** + name or **Hello** + name. End with **Best regards,** or **Kind regards,** and your name.",
        ],
        examples: [{ en: "Thanks for your email. I attach the photos." }, { en: "Kind regards, Tom Baker" }],
        ask: [
          match(
            [
              ["send", "make an email go to someone"],
              ["receive", "get an email"],
              ["reply", "answer an email"],
              ["attach", "add a file to an email"],
            ],
            "Match the verb to its meaning.",
          ),
          mc("How do you end an email to your boss?", ["Best regards, Tom", "Love and kisses, Tom", "Bye!"], 0),
        ],
      },
      {
        explain:
          "Useful sentences: **Thanks for your email.** · **I'm writing about** the meeting on Friday. · **I attach** the plan. · **Can you reply by** Thursday? · **See you on** Monday.",
        ask: [
          reading(
            "To: tom.baker@example.com\nSubject: Meeting on Friday\nDear Tom,\nThanks for your email. I'm writing about the meeting on Friday. Can we start at 11:00, not 10:00? I'm very busy in the morning.\nI attach the plan for the meeting.\nKind regards,\nMaria",
            "Why is Maria writing?",
            ["to change the time of a meeting", "to invite Tom to a party", "to send Tom a photo"],
            0,
            undefined,
            "Email",
          ),
          order("Thanks for your email ."),
          write(
            "Write a short email to a colleague. Ask to move a meeting from Monday to Tuesday.",
            20,
            "Dear Sam, I'm writing about our meeting on Monday. I'm very busy on Monday. Can we meet on Tuesday at ten? Best regards, Ana",
          ),
        ],
      },
    ],
    review: [
      "send · receive · reply · attach · online",
      "Dear … / Hello … · Best regards, / Kind regards,",
      "Thanks for your email. · I'm writing about … · I attach …",
    ],
    vocab: ["send", "receive", "reply", "attach", "online", "regards"],
  }),
  {
    id: "a1-reading",
    canDo: "Read a short text about someone's life and find details",
    cards: [
      { explain: [0], examples: [0], ask: [0] },
      { explain: [1], examples: [1], ask: [1, 2, 4] },
      { explain: [2], ask: [3, 5] },
    ],
    vocab: ["move", "miss", "market", "fresh", "different"],
    level: "a1",
    unitId: "a1-u10",
    title: "Reading: a new life in a new city",
    minutes: 10,
    skill: "reading",
    icon: "BookOpen",
    objectives: [
      "Read a short text for the main idea",
      "Find specific information",
      "Guess the meaning of new words from context",
    ],
    explanation: [
      "When you read, first look for the **main idea**: what is the text about?",
      "Then read again for **details**: names, places, times and numbers.",
      "You do not need to understand every word. Look at the words around a new word to **guess its meaning**.",
    ],
    examples: [
      { en: "Main idea: What is the text about?" },
      { en: "Details: Who? Where? When? How many?" },
    ],
    exercises: [
      {
        type: "reading",
        passage:
          "My name is Thandi and I'm from Durban, in South Africa. Six months ago, I moved to Manchester for a new job. I work in a hospital as a nurse. The city is very different from my home. It rains a lot, and in winter it gets dark at four o'clock! But the people are friendly and there are lots of parks. At the weekend, I usually go to a market near my flat and buy fresh vegetables. I miss my family, but we talk on the phone every Sunday.",
        prompt: "What is the main idea of the text?",
        options: [
          "Thandi's new life in Manchester",
          "How to become a nurse",
          "The weather in South Africa",
        ],
        answer: 0,
        explanation: undefined,
        title: "A new life",
        id: "a1-reading:1",
      },
      {
        type: "reading",
        passage:
          "My name is Thandi and I'm from Durban, in South Africa. Six months ago, I moved to Manchester for a new job. I work in a hospital as a nurse. The city is very different from my home. It rains a lot, and in winter it gets dark at four o'clock! But the people are friendly and there are lots of parks. At the weekend, I usually go to a market near my flat and buy fresh vegetables. I miss my family, but we talk on the phone every Sunday.",
        prompt: "When did Thandi move to Manchester?",
        options: ["six years ago", "six months ago", "last Sunday"],
        answer: 1,
        explanation: undefined,
        title: "A new life",
        id: "a1-reading:2",
      },
      {
        type: "reading",
        passage:
          "My name is Thandi and I'm from Durban, in South Africa. Six months ago, I moved to Manchester for a new job. I work in a hospital as a nurse. The city is very different from my home. It rains a lot, and in winter it gets dark at four o'clock! But the people are friendly and there are lots of parks. At the weekend, I usually go to a market near my flat and buy fresh vegetables. I miss my family, but we talk on the phone every Sunday.",
        prompt: "What does Thandi do at the weekend?",
        options: [
          "She works at the hospital.",
          "She goes to a market.",
          "She visits her family.",
        ],
        answer: 1,
        explanation: undefined,
        title: "A new life",
        id: "a1-reading:3",
      },
      {
        type: "reading",
        passage:
          "My name is Thandi and I'm from Durban, in South Africa. Six months ago, I moved to Manchester for a new job. I work in a hospital as a nurse. The city is very different from my home. It rains a lot, and in winter it gets dark at four o'clock! But the people are friendly and there are lots of parks. At the weekend, I usually go to a market near my flat and buy fresh vegetables. I miss my family, but we talk on the phone every Sunday.",
        prompt: '"I miss my family" means…',
        options: [
          "I feel sad because my family is far away.",
          "I lost my family.",
          "My family is with me.",
        ],
        answer: 0,
        explanation:
          "To miss someone = to feel sad because they are not with you.",
        title: "A new life",
        id: "a1-reading:4",
      },
      {
        type: "mc",
        prompt: "Which sentence is TRUE?",
        options: [
          "Thandi is a teacher.",
          "It rains a lot in Manchester.",
          "Thandi never talks to her family.",
        ],
        answer: 1,
        explanation: undefined,
        hint: undefined,
        id: "a1-reading:5",
      },
      {
        type: "write",
        prompt:
          "Imagine you moved to a new city. Write 3–4 sentences about your new life.",
        minWords: 20,
        sample: undefined,
        id: "a1-reading:6",
      },
    ],
    review: [
      "Read once for the main idea, again for details.",
      "Guess new words from context.",
      "You do not need every word to understand a text.",
    ],
  },
  lesson({
    id: "a1-phone",
    level: "a1",
    unitId: "a1-u10",
    title: "On the phone",
    minutes: 8,
    skill: "conversation",
    icon: "PhoneCall",
    objectives: ["Start a phone call: Hello, it's …", "Ask for someone and leave a message", "Ask someone to call you back"],
    canDo: "Make a simple phone call and leave a message",
    cards: [
      {
        explain: [
          "When you **call** someone, say who you are with **it's**: *Hello, it's Ana.* Then ask: *Can I speak to Mr Lee, please?*",
          "The other person may say: **Hold on, please.** (wait a moment) · **Sorry, he's not here at the moment.** · **Sorry, wrong number.**",
        ],
        examples: [{ en: "Hello, it's Kenji. Can I speak to Emma, please? — Hold on, please." }],
        ask: [
          mc("On the phone, you say:", ["Hello, it's Maria.", "Hello, here is speaking Maria.", "Hello, my name Maria."], 0),
          order("Can I speak to Mr Lee , please ?"),
          mc('"Hold on, please" means …', ["Wait a moment.", "Call again tomorrow.", "Goodbye."], 0),
        ],
      },
      {
        explain: [
          "If the person isn't there, ask: **Can I leave a message?** · **Can you ask her to call me back?** · *My number is 07700 900123.*",
          "The other person may say: **Can I take a message?** End the call with *Thanks. Bye!*",
        ],
        examples: [{ en: "She's not here at the moment. Can I take a message? — Yes, please. Can you ask her to call me back later?" }],
        ask: [
          blank("Can I leave a ___? — Of course.", "message"),
          match(
            [
              ["Can I speak to Tom?", "You want to talk to Tom."],
              ["Hold on, please.", "Wait a moment."],
              ["Can you call me back?", "Phone me again later."],
              ["Sorry, wrong number.", "This isn't the number you want."],
            ],
            "What does it mean?",
          ),
          translate(
            {
              hi: "क्या आप मुझे बाद में वापस फ़ोन कर सकते हैं?",
              bn: "আপনি কি আমাকে পরে ফোন করতে পারবেন?",
              es: "¿Puede devolverme la llamada más tarde?",
              fr: "Vous pouvez me rappeler plus tard ?",
              pt: "Você pode me ligar de volta mais tarde?",
              ar: "هل يمكنك معاودة الاتصال بي لاحقًا؟",
              zh: "你能晚点给我回电话吗？",
            },
            "Ask someone to call you back later.",
            [
              "can you call me back later",
              "could you call me back later",
              "can you call me back later please",
              "could you call me back later please",
              "please call me back later",
              "can you call me later",
            ],
          ),
        ],
      },
    ],
    review: [
      "Hello, it's … · Can I speak to …, please?",
      "Hold on, please. · Sorry, wrong number.",
      "Can I leave a message? · Can you call me back later?",
    ],
    vocab: ["call", "hold-on", "wrong-number", "message", "call-back", "later"],
  }),
];

export const story = unitStory({
  unitId: "a1-u10",
  title: "Priya's first day",
  text: [
    "Today is Priya's first day at her new job. She's a receptionist at the Grand Hotel in Edinburgh. It's a full-time job: she starts at eight and finishes at four.",
    "First, she meets her boss, Mrs Brown. She's the hotel manager.",
    "Mrs Brown: Welcome, Priya! Please fill in this form. Write your date of birth and your address, and sign at the bottom.",
    "Then Priya meets her colleagues: Ben, a waiter, and Rosa, the hotel chef. They're very friendly.",
    "At ten o'clock, there's a phone call.",
    "Priya: Good morning, Grand Hotel. Can I help you?",
    "Man: Hello, it's David Green. Can I speak to the manager, please?",
    "Priya: I'm sorry, she's in a meeting at the moment. Can I take a message?",
    "Man: Yes, please. Can you ask her to call me back? My number is 0131 496 0217.",
    "Priya writes the message and sends it to Mrs Brown in an email.",
    "At one o'clock, Priya has a break with Rosa in the kitchen.",
    "Rosa: So, how's your first day?",
    "Priya: Busy, but I love it!",
    "At four o'clock Priya goes home. She's tired, but she's very happy.",
  ],
  questions: [
    mc("What is Priya's new job?", ["receptionist", "waiter", "chef"], 0),
    mc("What does Mrs Brown ask Priya to do first?", ["fill in a form", "make a phone call", "write an email"], 0),
    mc("Who is Rosa?", ["the hotel chef", "Priya's boss", "a receptionist"], 0),
    mc("Why can't David Green speak to the manager?", ["She's in a meeting.", "She's at lunch.", "She's on the phone."], 0),
    mc("What does David Green want?", ["The manager to call him back.", "A room for two nights.", "The hotel's postcode."], 0),
    mc("How does Priya feel at the end of the day?", ["tired but very happy", "sad and bored", "ill"], 0),
  ],
});
