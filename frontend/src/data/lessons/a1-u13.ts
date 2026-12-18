import {
  blank,
  fix,
  lesson,
  match,
  mc,
  order,
  reading,
  recall,
  story as unitStory,
  translate,
  write,
} from "../lesson-kit.ts";
import type { Lesson } from "../types";

const CALL =
  "Max: Hi, Ella! Are you free on Saturday?\nElla: Yes, I am. Why?\nMax: There's a new film at the cinema. Shall we go?\nElla: Great idea! What time does it start?\nMax: At eight. Shall we meet at half past seven?\nElla: Can we meet at seven instead? Then we can have a coffee first.\nMax: OK! Where shall we meet?\nElla: Outside the cinema.\nMax: So, seven o'clock outside the cinema. See you then!";

const INVITE =
  "You're invited!\nCome and celebrate Lena's 30th birthday!\nWhen: Saturday 14 June, from 8 pm\nWhere: The Garden Café, 12 River Street\nThere will be music, food and a big cake.\nPlease reply to Lena by 7 June.";

export const lessons: Lesson[] = [
  lesson({
    id: "a1-going-to",
    level: "a1",
    unitId: "a1-u13",
    title: "Plans: I'm going to…",
    minutes: 9,
    skill: "grammar",
    icon: "Telescope",
    grammarTopic: "future",
    objectives: [
      "Talk about plans with going to",
      "Ask: What are you going to do?",
      "Say what's going to happen: Look at the clouds!",
    ],
    canDo: "Talk about your plans for the weekend and the year",
    cards: [
      {
        explain: [
          "**be going to + verb** is for **plans**: things you **decided** before now. *I'm **going to** visit my aunt. She's **going to** start a new job. We're **going to** buy a car.*",
          "Negative and question: *I'm **not going to** watch TV tonight. **Are** you **going to** come? — Yes, I am. / No, I'm not.*",
        ],
        examples: [
          { en: "We're going to save money for a holiday." },
          { en: "What are you going to do this summer? — I'm going to learn to swim." },
        ],
        ask: [
          blank("She ___ going to start a new job in June.", ["is", "'s"]),
          mc("___ you going to come to the party?", ["Are", "Do", "Will"], 0),
          fix(
            "I going to visit my grandparents.",
            ["I'm going to visit my grandparents.", "I am going to visit my grandparents."],
            "Don't forget be: I'm going to…",
          ),
          order("Are you going to cook tonight ?"),
        ],
      },
      {
        explain: [
          "Bigger plans: *Next year I'm **going to** learn to drive. I **hope** to go to university. My **dream** is to travel around the world. **One day** I'm going to live by the sea.*",
          "**plan** is a noun and a verb: *What are your **plans** for the weekend? · We're **planning** a party.*",
        ],
        examples: [{ en: "My dream is to open a small café one day." }],
        ask: [
          mc(
            "What are your plans for the weekend?",
            ["I'm going to visit my cousins.", "I visited my cousins.", "I visit my cousins every day."],
            0,
          ),
          match(
            [
              ["a plan", "something you decide to do"],
              ["a dream", "something you really want in your life"],
              ["save", "keep money to use later"],
              ["decide", "choose what to do"],
            ],
            "Match the words and their meanings.",
          ),
          blank("I ___ to see you again soon. (= I want it, and I think it can happen)", "hope"),
          translate(
            {
              hi: "अगले साल मैं गाड़ी चलाना सीखूँगा।",
              bn: "আগামী বছর আমি গাড়ি চালানো শিখব।",
              es: "El año que viene voy a aprender a conducir.",
              fr: "L’année prochaine, je vais apprendre à conduire.",
              pt: "No ano que vem, vou aprender a dirigir.",
              ar: "في السنة القادمة سأتعلّم القيادة.",
              zh: "明年我打算学开车。",
            },
            "Say that next year you're going to learn to drive.",
            ["next year i am going to learn to drive", "i am going to learn to drive next year"],
          ),
        ],
      },
      {
        explain: [
          "Use **going to** when you can see that something is coming: *Look at those clouds! It's **going to** rain. · Be careful! You're **going to** fall!*",
        ],
        examples: [{ en: "Look at the time! We're going to be late." }],
        ask: [
          mc("The bus is very late. We ___ miss the start of the film!", ["are going to", "go to", "went to"], 0),
          reading(
            "Hi Jo!\nBig news: I'm going to move to Canada in September! I'm going to study at a university in Toronto. First, I'm going to find a small flat. I'm not going to buy a car. I'm going to go everywhere by bike! Come and visit me!\nLove,\nKim",
            "What is Kim going to do in Toronto?",
            ["study at a university", "buy a car", "work in a café"],
            0,
            undefined,
            "Big news",
          ),
          write(
            "Write 3 sentences about your plans for next year. Use going to.",
            12,
            "Next year I'm going to start a new job. I'm going to save money for a car. I'm not going to stop learning English!",
          ),
        ],
      },
    ],
    review: [
      "I'm / you're / she's going to + verb (a plan)",
      "I'm not going to… · Are you going to…?",
      "Look at the clouds! It's going to rain.",
    ],
    vocab: ["plan", "decide", "hope", "save", "dream", "one-day"],
  }),
  lesson({
    id: "a1-arrangements",
    level: "a1",
    unitId: "a1-u13",
    title: "What are you doing on Friday?",
    minutes: 9,
    skill: "grammar",
    icon: "CalendarPlus",
    grammarTopic: "present-continuous",
    objectives: [
      "Use the present continuous for arrangements",
      "Read a diary",
      "Say the day after tomorrow, next week, in two weeks",
    ],
    canDo: "Say what you're doing next week and find a free day",
    cards: [
      {
        explain: [
          "For **arrangements** (plans with a time and a place, often with other people), use the present continuous: *I'm **meeting** Sam at seven tonight. We're **flying** to Rome on Friday.*",
          "Ask about someone's plans: **What are you doing** on Saturday? · **Are you doing** anything tonight?",
        ],
        examples: [
          { en: "I'm seeing the dentist on Tuesday at ten." },
          { en: "What are you doing this weekend? — I'm having dinner with my parents." },
        ],
        ask: [
          blank("I ___ (meet) my brother for lunch tomorrow.", ["am meeting", "'m meeting"]),
          mc("What ___ you doing on Friday evening?", ["are", "do", "did"], 0),
          order("Are you doing anything tonight ?"),
        ],
      },
      {
        explain: [
          "Write your arrangements in a **diary**, or in the **calendar** on your phone.",
          "Time words: **tomorrow** → **the day after tomorrow** → **next week** → **in two weeks** → **next month**.",
        ],
        examples: [{ en: "The day after tomorrow is my birthday!" }],
        ask: [
          reading(
            "Monday: dentist, 9:30\nTuesday: English class, 6 pm\nWednesday: free!\nThursday: dinner with Lucy, 8 pm\nFriday: fly to Berlin, 7 am",
            "When is the writer free?",
            ["on Wednesday", "on Tuesday", "on Friday"],
            0,
            undefined,
            "My diary for next week",
          ),
          mc("Today is Monday. The day after tomorrow is ___.", ["Wednesday", "Tuesday", "Sunday"], 0),
          recall("📒 A small book for your plans and arrangements", ["diary", "a diary", "calendar", "a calendar"]),
        ],
      },
      {
        explain: [
          "Find a free day: *Are you free on Thursday? — Sorry, I'm **working** late on Thursday. What about Friday? — Yes, Friday's good!*",
        ],
        ask: [
          mc(
            "Are you free on Saturday?",
            [
              "Sorry, I'm visiting my grandparents.",
              "Sorry, I visited my grandparents.",
              "Sorry, I visit my grandparents.",
            ],
            0,
          ),
          translate(
            {
              hi: "मैं कल शाम सारा से मिल रहा हूँ।",
              bn: "আমি আগামীকাল সন্ধ্যায় সারার সঙ্গে দেখা করছি।",
              es: "Mañana por la tarde veo a Sara.",
              fr: "Je vois Sara demain soir.",
              pt: "Vou me encontrar com a Sara amanhã à noite.",
              ar: "سألتقي بسارة مساء الغد.",
              zh: "我明天晚上要和萨拉见面。",
            },
            "Say that you're meeting Sara tomorrow evening.",
            [
              "i am meeting sara tomorrow evening",
              "tomorrow evening i am meeting sara",
              "i am seeing sara tomorrow evening",
              "tomorrow evening i am seeing sara",
              "i am meeting sara tomorrow night",
              "i am seeing sara tomorrow night",
            ],
          ),
          write(
            "Write your diary for next week: 3 sentences with the present continuous.",
            12,
            "On Monday I'm meeting my friend for lunch. On Wednesday I'm going to the dentist. On Saturday we're having a barbecue.",
          ),
        ],
      },
    ],
    review: [
      "I'm meeting Sam at seven. (an arrangement with a time)",
      "What are you doing on Saturday? · Are you free on…?",
      "tomorrow · the day after tomorrow · next week · in two weeks",
    ],
    vocab: ["diary", "calendar", "the-day-after-tomorrow", "dentist"],
  }),
  {
    id: "a1-future",
    canDo: "Talk about plans, decisions and predictions",
    cards: [
      { explain: [0], examples: [0], ask: [0, 2, 5] },
      { explain: [1, 3], examples: [1], ask: [1, 3, 4] },
      { explain: [2, 4], examples: [2], ask: [6] },
    ],
    vocab: ["will", "future"],
    level: "a1",
    unitId: "a1-u13",
    title: "Talking about the future",
    minutes: 10,
    skill: "grammar",
    icon: "Rocket",
    objectives: [
      "Use going to for plans",
      "Use will for decisions now and predictions",
      "Use the present continuous for arrangements",
    ],
    explanation: [
      "**be going to + verb** for plans and intentions: *I'm **going to visit** my aunt this weekend.*",
      "**will + verb** for decisions you make now, offers and predictions: *It's cold. I**'ll close** the window. I think it **will rain**.*",
      "Present continuous for fixed arrangements with a time: *I'm **meeting** Sam at 7 tonight.*",
      "Negatives: *I'm **not going to** buy it. It **won't** (will not) be easy.*",
      "Future time words: **tomorrow**, **next week**, **tonight**, **soon**, **in two years**.",
    ],
    examples: [
      { en: "We're going to move to a new flat next month." },
      { en: "Don't worry, I'll help you." },
      { en: "I'm having lunch with my boss tomorrow." },
    ],
    exercises: [
      {
        type: "blank",
        prompt: "I ___ going to start a new course in May.",
        answers: ["am", "'m"],
        explanation: undefined,
        hint: undefined,
        id: "a1-future:1",
      },
      {
        type: "mc",
        prompt: 'The phone is ringing. — "I ___ answer it!"',
        options: ["'ll", "'m going to", "answer"],
        answer: 0,
        explanation: "A decision made at the moment of speaking → will.",
        hint: undefined,
        id: "a1-future:2",
      },
      {
        type: "mc",
        prompt: "Look at those black clouds! It ___ rain.",
        options: ["is going to", "goes to", "rains"],
        answer: 0,
        explanation: "We can see evidence now → going to.",
        hint: undefined,
        id: "a1-future:3",
      },
      {
        type: "blank",
        prompt: "It ___ be easy, but you can do it. (will not)",
        answers: ["won't", "will not"],
        explanation: undefined,
        hint: undefined,
        id: "a1-future:4",
      },
      {
        type: "spot",
        sentence: "Tomorrow I will to call you.",
        wrongIndex: 3,
        correction: "will call",
        explanation: "After will, use the base verb without to: I will call you.",
        id: "a1-future:5",
      },
      {
        type: "order",
        words: ["What", "are", "you", "going", "to", "do", "this", "weekend", "?"],
        explanation: undefined,
        alternatives: undefined,
        id: "a1-future:6",
      },
      {
        type: "write",
        prompt: "Write 2–3 sentences about your plans for next week. Use going to.",
        minWords: 12,
        sample: "Next week I'm going to visit my cousin. We're going to cook a big dinner.",
        id: "a1-future:8",
      },
    ],
    review: [
      "going to → plans and evidence",
      "will → decisions now, offers, predictions",
      "present continuous → fixed arrangements",
    ],
    grammarTopic: "future",
  },
  lesson({
    id: "a1-making-plans",
    level: "a1",
    unitId: "a1-u13",
    title: "Shall we meet at seven?",
    minutes: 9,
    skill: "conversation",
    icon: "PhoneOutgoing",
    objectives: [
      "Suggest a time and a place with Shall we…?",
      "Change a plan: Can we meet at eight instead?",
      "Say you're running late",
    ],
    canDo: "Arrange a time and a place to meet on the phone",
    cards: [
      {
        explain: [
          "**Shall we…?** suggests a plan: ***Shall we** meet at seven? · **Shall we** get a pizza?* Ask about the details: ***What time shall we** meet? · **Where shall we** meet?*",
          "Answer: *Yes, good idea! · Seven is a bit early. How about eight? · Let's meet **outside** the station.*",
        ],
        examples: [{ en: "Where shall we meet? — Outside the cinema, at half past seven." }],
        ask: [
          order("What time shall we meet ?"),
          mc("Shall we meet at the station?", ["Good idea! See you there.", "Yes, I shall.", "No, I don't."], 0),
          blank("Where ___ we meet? — Outside the café.", "shall"),
          recall("🚪 Not in a building, but near it: Let's meet ___ the cinema.", "outside"),
        ],
      },
      {
        explain: [
          "Change a plan: *Can we meet at eight **instead**? · Sorry, I need to **cancel**. I'm ill. · **Maybe** another day?*",
          "Late? **Text** your friend: *Sorry, I'm running late! I'll be there in ten minutes.* The film starts at eight, so be **on time**!",
        ],
        examples: [
          { en: "I can't come on Friday. Can we meet on Saturday instead?" },
          { en: "I'm sorry, but I need to cancel our dinner tonight." },
        ],
        ask: [
          mc("I'm busy at six. Can we meet at seven ___?", ["instead", "outside", "on time"], 0),
          blank("The meeting starts at nine. Please be on ___.", "time"),
          fix("Sorry, I'm run late!", "Sorry, I'm running late!", "Present continuous: I'm running late."),
          mc("Your friend is ill and can't come to dinner. She needs to ___ it.", ["cancel", "text", "meet"], 0),
        ],
      },
      {
        explain: [
          "On the phone, check the plan at the end: ***So**, seven o'clock outside the cinema? — Yes, perfect. **See you then!***",
        ],
        ask: [
          reading(
            CALL,
            "What time are Max and Ella going to meet?",
            ["at seven", "at half past seven", "at eight"],
            0,
            undefined,
            "A phone call",
          ),
          reading(
            CALL,
            "Why does Ella want to meet earlier?",
            ["to have a coffee first", "to buy the tickets", "because the film starts at seven"],
            0,
            undefined,
            "A phone call",
          ),
          write(
            "Write a text to a friend. Suggest a time and a place to meet this weekend.",
            12,
            "Hi Tom! Shall we meet on Saturday? We can have lunch at the new café. How about one o'clock outside the station?",
          ),
        ],
      },
    ],
    review: [
      "Shall we…? · What time shall we meet? · Where shall we meet?",
      "Can we meet at eight instead? · I need to cancel. · Maybe another day?",
      "I'm running late! · Be on time. · See you then!",
    ],
    vocab: ["shall", "instead", "outside", "cancel", "text", "on-time", "maybe"],
  }),
  {
    id: "a1-everyday-conversation",
    canDo: "Start, keep going and finish a friendly conversation",
    cards: [
      { explain: [0, 3, 4], examples: [2], ask: [4] },
      { explain: [1], examples: [0], ask: [0, 2] },
      { explain: [2], examples: [1], ask: [1, 3, 5] },
    ],
    vocab: ["anyway", "biscuit", "take-care"],
    level: "a1",
    unitId: "a1-u13",
    title: "Everyday conversations",
    minutes: 10,
    skill: "conversation",
    icon: "Coffee",
    objectives: [
      "Start and finish a short conversation",
      "Make and answer offers and invitations",
      "Keep a conversation going",
    ],
    explanation: [
      "Starting: **Hi! How's it going?** / **How was your weekend?**",
      "Offers: **Would you like a drink?** — **Yes, please.** / **No, thank you.** (*Would you like* is more polite than *Do you want*.)",
      "Invitations: **Do you want to get a coffee later?** — **I'd love to!** / **Sorry, I can't. I'm busy.**",
      "Keep it going: **Really? · That sounds great! · What about you?**",
      "Finishing: **Anyway, I have to go. See you soon!** / **It was nice talking to you.**",
    ],
    examples: [
      { en: "Would you like some tea? — Yes, please. With milk, no sugar." },
      { en: "Do you want to come to the cinema on Friday? — I'd love to!" },
      { en: "Anyway, I have to go. See you tomorrow!" },
    ],
    exercises: [
      {
        type: "mc",
        prompt: '"Would you like a biscuit?" — Polite yes:',
        options: ["Yes, please.", "Yes, I would like.", "Yes, give."],
        answer: 0,
        explanation: undefined,
        hint: undefined,
        id: "a1-everyday-conversation:1",
      },
      {
        type: "mc",
        prompt: "Your friend invites you, but you are busy. You say:",
        options: ["Sorry, I can't. I'm busy.", "No.", "I don't like you."],
        answer: 0,
        explanation: undefined,
        hint: undefined,
        id: "a1-everyday-conversation:2",
      },
      {
        type: "blank",
        prompt: "___ you like something to drink?",
        answers: ["Would"],
        explanation: undefined,
        hint: undefined,
        id: "a1-everyday-conversation:3",
      },
      {
        type: "order",
        words: ["I'd", "love", "to", "come", "!"],
        explanation: undefined,
        alternatives: ["I would love to come !"],
        id: "a1-everyday-conversation:4",
      },
      {
        type: "match",
        pairs: [
          ["How's it going?", "Not bad, thanks!"],
          ["Would you like a coffee?", "Yes, please."],
          ["See you soon!", "Bye! Take care."],
          ["I passed my exam!", "That's great news!"],
        ],
        prompt: "Match each line with a good reply.",
        id: "a1-everyday-conversation:5",
      },
      {
        type: "write",
        prompt: "Write a short message inviting a friend to do something this weekend.",
        minWords: 12,
        sample: "Hi Sam! Do you want to go to the park on Saturday? We could have a picnic. Let me know!",
        id: "a1-everyday-conversation:7",
      },
    ],
    review: [
      "Would you like…? — Yes, please. / No, thank you.",
      "Do you want to…? — I'd love to! / Sorry, I can't.",
      "Really? That sounds great! What about you?",
    ],
  },
  lesson({
    id: "a1-travel-plans",
    level: "a1",
    unitId: "a1-u13",
    title: "Planning a trip",
    minutes: 9,
    skill: "vocabulary",
    icon: "PlaneTakeoff",
    grammarTopic: "future",
    objectives: [
      "Book a flight and a hotel",
      "Talk about a trip with going to",
      "Understand a weather forecast with will",
    ],
    canDo: "Plan a trip and understand a weather forecast",
    cards: [
      {
        explain: [
          "Before a trip, you **book** a **flight**, a train ticket or a hotel room: *I **booked** a flight online. We're going to **book** a hotel near the beach.*",
          "At the airport, you **check in** and leave your suitcase. At a hotel, you **check in** when you arrive.",
        ],
        examples: [
          { en: "We booked our flight to Lisbon three months ago." },
          { en: "You can check in online the day before your flight." },
        ],
        ask: [
          mc("I'd like to ___ a table for two at eight o'clock.", ["book", "pack", "travel"], 0),
          blank("Our ___ leaves at 6:30, so we need to be at the airport at 4:30.", "flight"),
          mc("When you arrive at a hotel, you ___.", ["check in", "check out", "pack"], 0),
        ],
      },
      {
        explain: [
          "Plans for a trip, with **going to**: *We're going to **travel** around Scotland by train. Next weekend we're going **camping** in the mountains. We're going to sleep in a **tent**!*",
        ],
        examples: [{ en: "Next summer we're going to travel around Italy for three weeks." }],
        ask: [
          match(
            [
              ["book", "a hotel room"],
              ["pack", "your suitcase"],
              ["check in", "at the airport"],
              ["go", "camping"],
            ],
            "Make travel phrases.",
          ),
          recall("⛺ You sleep in this when you go camping", ["tent", "a tent"]),
          order("We're going to travel by train ."),
        ],
      },
      {
        explain: [
          "A weather **forecast** says what the weather will be. It often uses **will**: *Tomorrow **will** be sunny. It **will probably** rain on Sunday.* (**probably** = almost sure)",
        ],
        examples: [{ en: "The forecast says it will probably snow tonight." }],
        ask: [
          reading(
            "Saturday: sunny and warm, 24°C. A great day for the beach!\nSunday: cloudy in the morning. It will probably rain in the afternoon, so take an umbrella.",
            "What will the weather be like on Sunday afternoon?",
            ["It will probably rain.", "It will be sunny and warm.", "It will snow."],
            0,
            undefined,
            "The weekend forecast",
          ),
          mc("It's very cloudy. It will ___ rain later.", ["probably", "yesterday", "ago"], 0),
          translate(
            {
              hi: "इस गर्मी में हम स्कॉटलैंड घूमने जा रहे हैं।",
              bn: "এই গ্রীষ্মে আমরা স্কটল্যান্ড ঘুরতে যাচ্ছি।",
              es: "Este verano vamos a viajar por Escocia.",
              fr: "Cet été, nous allons voyager en Écosse.",
              pt: "Neste verão, vamos viajar pela Escócia.",
              ar: "هذا الصيف سنسافر في أنحاء اسكتلندا.",
              zh: "今年夏天我们打算去苏格兰旅行。",
            },
            "Say that this summer you and your family are going to travel around Scotland.",
            [
              "this summer we are going to travel around scotland",
              "we are going to travel around scotland this summer",
              "this summer we are going to travel in scotland",
              "we are going to travel in scotland this summer",
            ],
          ),
          write(
            "Plan a weekend trip. Write 3 sentences: where you're going to go, how you're going to travel and where you're going to stay.",
            15,
            "Next weekend we're going to visit Edinburgh. We're going to travel by train. We're going to stay in a small hotel near the castle.",
          ),
        ],
      },
    ],
    review: [
      "book a flight / a hotel · check in · pack your suitcase",
      "We're going to travel around… · go camping · sleep in a tent",
      "The forecast: It will probably rain.",
    ],
    vocab: ["book-verb", "flight", "check-in", "travel", "camping", "tent", "forecast", "probably"],
  }),
  lesson({
    id: "a1-celebrations",
    level: "a1",
    unitId: "a1-u13",
    title: "Celebrations",
    minutes: 9,
    skill: "vocabulary",
    icon: "Cake",
    objectives: [
      "Name celebrations: birthdays, weddings, New Year",
      "Say the right thing: Congratulations! Happy birthday!",
      "Read and write a party invitation",
    ],
    canDo: "Invite people to a celebration and say the right thing",
    cards: [
      {
        explain: [
          "People **celebrate** birthdays, **weddings**, **New Year** and **festivals**. *How do you celebrate your birthday? — I have a party with my friends.*",
          "At New Year there are often **fireworks** in the sky. On a birthday cake there are **candles**.",
        ],
        examples: [
          { en: "We celebrated my grandmother's 80th birthday with a big family lunch." },
          { en: "At midnight on New Year's Eve, we watched the fireworks." },
        ],
        ask: [
          match(
            [
              ["a wedding", "two people get married"],
              ["a birthday", "you're one year older"],
              ["New Year", "the first day of January"],
              ["a festival", "a big event with music, food or dance"],
            ],
            "Match the celebrations.",
          ),
          mc("On a birthday cake, there are ___.", ["candles", "fireworks", "guests"], 0),
          blank("How do you ___ your birthday?", "celebrate"),
        ],
      },
      {
        explain: [
          "Say **Happy birthday!** · **Happy New Year!** · **Congratulations!** (for good news: a new job, a wedding, a baby, an exam).",
          "At a party, say **Thank you for inviting me!** when you arrive.",
        ],
        examples: [{ en: "I passed my driving test! — Congratulations!" }],
        ask: [
          mc("Your friend is getting married.", ["Congratulations!", "Happy New Year!", "I'm sorry to hear that."], 0),
          mc(
            "It's the first of January.",
            ["Happy New Year!", "Happy birthday!", "Congratulations on your new job!"],
            0,
          ),
          translate(
            {
              hi: "जन्मदिन मुबारक हो!",
              bn: "শুভ জন্মদিন!",
              es: "¡Feliz cumpleaños!",
              fr: "Joyeux anniversaire !",
              pt: "Feliz aniversário!",
              ar: "عيد ميلاد سعيد!",
              zh: "生日快乐！",
            },
            "Wish someone a happy birthday.",
            ["happy birthday", "happy birthday to you"],
          ),
        ],
      },
      {
        explain: [
          "An **invitation** says what, when and where, and asks people to reply. The people you invite are your **guests**.",
        ],
        ask: [
          reading(
            INVITE,
            "When is the party?",
            ["on Saturday evening", "on Saturday morning", "on Sunday evening"],
            0,
            undefined,
            "An invitation",
          ),
          reading(
            INVITE,
            "What do the guests need to do by 7 June?",
            ["reply to Lena", "buy a cake", "book a table"],
            0,
            undefined,
            "An invitation",
          ),
          write(
            "Write a short invitation to your party. Say what it's for, when and where.",
            15,
            "Come to my birthday party! It's on Friday 3 May at 7 pm, at my flat, 5 Park Road. There will be food and music. Please reply by 1 May.",
          ),
        ],
      },
    ],
    review: [
      "a birthday · a wedding · New Year · a festival · candles · fireworks",
      "Happy birthday! · Happy New Year! · Congratulations!",
      "An invitation: what, when, where, please reply · guests",
    ],
    vocab: [
      "celebrate",
      "wedding",
      "festival",
      "guest",
      "invitation",
      "congratulations",
      "candle",
      "fireworks",
      "new-year",
    ],
  }),
  lesson({
    id: "a1-next-steps",
    level: "a1",
    unitId: "a1-u13",
    title: "What's next? Your English goals",
    minutes: 8,
    skill: "conversation",
    icon: "Flag",
    objectives: ["Talk about your English goals", "Say what you want to improve", "Make a plan for the next level"],
    canDo: "Talk about your goals for learning English",
    cards: [
      {
        explain: [
          "A **goal** is something you want to do in the future: *My **goal** is to speak English at work. I want to **improve** my writing.*",
          "Use everything you know about the future: *I'm **going to** read in English every day. I **hope** to travel. I'**ll** do my best!*",
        ],
        examples: [
          { en: "My goal is to have a conversation with my English colleagues." },
          { en: "I want to improve my listening, so I'm going to watch films in English." },
        ],
        ask: [
          mc("My ___ is to get a job in London.", ["goal", "mistake", "level"], 0),
          blank("I want to ___ my English. (= make it better)", "improve"),
          fix("My goal is improve my writing.", "My goal is to improve my writing.", "My goal is to + verb."),
        ],
      },
      {
        explain: [
          "**Practise** a little every day: ten minutes is enough. Don't worry about **mistakes**. Everyone makes them, and they help you learn.",
          "**Try** new things: read a short story, watch a video, write a message. Every week you'll make **progress** and feel more **confident**.",
        ],
        examples: [{ en: "I still make mistakes, but I'm much more confident now." }],
        ask: [
          mc(
            "Which is a good way to learn?",
            ["Practise for ten minutes every day.", "Never make mistakes.", "Only study the night before an exam."],
            0,
          ),
          match(
            [
              ["practise", "do something again and again to get better"],
              ["a mistake", "something that isn't right"],
              ["progress", "getting better, step by step"],
              ["confident", "sure that you can do something"],
            ],
            "Match the words and their meanings.",
          ),
          recall("💪 Sure that you can do something well (c…)", "confident"),
        ],
      },
      {
        explain: [
          "You've finished A1! The next **level** is **A2**. There you'll talk about your experiences, compare things and read longer texts.",
        ],
        ask: [
          reading(
            "Hi! I'm Nour. A year ago, I didn't know any English. Now I can talk about my family, my work and my weekend. I still make mistakes, but I'm much more confident. My next goal is to read a whole book in English. I'm going to practise every evening, and I hope to take an English exam next year!",
            "What is Nour's next goal?",
            ["to read a whole book in English", "to talk about her family", "to stop making mistakes"],
            0,
            undefined,
            "One year of English",
          ),
          order("I'm going to practise every day ."),
          write(
            "Write 3 sentences about your English goals. What's your goal? What are you going to do? What do you hope?",
            15,
            "My goal is to speak English at work. I'm going to practise for ten minutes every day. I hope to finish A2 next year!",
          ),
        ],
      },
    ],
    review: [
      "My goal is to… · I want to improve my…",
      "practise every day · make mistakes · make progress · feel confident",
      "The next level: A2",
    ],
    vocab: ["goal", "improve", "practise", "mistake", "progress", "confident", "level", "try"],
  }),
];

export const story = unitStory({
  unitId: "a1-u13",
  title: "The surprise party",
  text: [
    "Next Saturday is Grace's 40th birthday. Her husband, Daniel, is planning a surprise party. He calls Grace's best friend, Amira.",
    "Daniel: Hi, Amira! Can you talk? Grace isn't here. She's at the gym.",
    "Amira: Yes, of course. Is everything OK?",
    "Daniel: Yes! I'm going to have a surprise party for Grace on Saturday. Can you come?",
    "Amira: I'd love to! What time?",
    "Daniel: At eight, at our flat. Twenty guests are coming. Shall we buy the cake together?",
    "Amira: Good idea. I'm working on Friday, but I'm free on Saturday morning. Shall we meet at ten, outside the bakery on Market Street?",
    "Daniel: Perfect. And please don't tell Grace! She thinks we're going to have a quiet dinner at a restaurant.",
    "On Saturday morning, Daniel and Amira buy a big chocolate cake with forty candles. In the afternoon, they decorate the flat with balloons.",
    'At eight o\'clock, Grace opens the door. The flat is dark and quiet. Suddenly the lights go on, and everyone shouts "Surprise! Happy birthday!"',
    "Grace: Wow! I don't believe it! Thank you, everyone!",
    "Amira: Happy birthday, Grace! Now, who wants some cake?",
  ],
  questions: [
    mc(
      "Why does Daniel call Amira?",
      ["to invite her to a surprise party", "to book a restaurant", "to ask about the gym"],
      0,
    ),
    mc(
      "When and where are Daniel and Amira going to meet?",
      ["at ten, outside the bakery", "at eight, at the flat", "on Friday, at the gym"],
      0,
    ),
    mc(
      "What does Grace think she's doing on Saturday evening?",
      ["having a quiet dinner at a restaurant", "going to the gym", "buying a cake"],
      0,
    ),
    mc("How many candles are there on the cake?", ["forty", "twenty", "ten"], 0),
    mc("How does Grace feel at the party?", ["surprised and very happy", "angry", "bored"], 0),
  ],
});
