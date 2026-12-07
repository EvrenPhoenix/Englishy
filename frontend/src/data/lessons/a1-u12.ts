import { blank, fix, lesson, match, mc, order, reading, recall, spot, story as unitStory, translate, write } from "../lesson-kit.ts";
import type { Lesson } from "../types";

const BAD_DAY =
  "Last Friday, I took the train to see my friend Ola. First, I bought a coffee at the station. Then I sat down and read my book. It was a great book! Suddenly, the train stopped at my station. I jumped off quickly, but I forgot my bag on the seat. Unfortunately, my phone and my wallet were in it. I went to the ticket office. Luckily, a woman on the train found my bag and gave it to the staff. In the end, I got my bag back, and Ola and I laughed about it at dinner.";

export const lessons: Lesson[] = [
  {
    id: "a1-past-be",
    canDo: "Say where you were and what things were like",
    cards: [
      { explain: [0], examples: [0], ask: [0, 1, 4] },
      { explain: [1], examples: [1, 2], ask: [2, 3, 6] },
      { explain: [2], ask: [5] },
    ],
    vocab: ["ago", "last", "trip"],
    level: "a1",
    unitId: "a1-u12",
    title: "The past: was and were",
    minutes: 8,
    skill: "grammar",
    icon: "History",
    objectives: [
      "Use was and were",
      "Make negatives and questions in the past",
      "Use past time expressions",
    ],
    explanation: [
      "The past of *be*: **I / he / she / it was** · **you / we / they were**.",
      "Negative: **wasn't** (was not), **weren't** (were not). Question: **Was** it good? **Were** you at home?",
      "Past time expressions: **yesterday**, **last night**, **last week**, **two days ago**, **in 2020**.",
    ],
    examples: [
      { en: "I was at the cinema last night." },
      { en: "The film wasn't very good." },
      { en: "Were you at school yesterday? — Yes, I was." },
    ],
    exercises: [
      {
        type: "blank",
        prompt: "She ___ at work yesterday.",
        answers: ["was"],
        explanation: undefined,
        hint: undefined,
        id: "a1-past-be:1",
      },
      {
        type: "blank",
        prompt: "We ___ very tired after the trip.",
        answers: ["were"],
        explanation: undefined,
        hint: undefined,
        id: "a1-past-be:2",
      },
      {
        type: "blank",
        prompt: "The shop ___ open on Sunday. It was closed.",
        answers: ["wasn't", "was not"],
        explanation: undefined,
        hint: undefined,
        id: "a1-past-be:3",
      },
      {
        type: "mc",
        prompt: "___ they at the party last night?",
        options: ["Was", "Were"],
        answer: 1,
        explanation: undefined,
        hint: undefined,
        id: "a1-past-be:4",
      },
      {
        type: "spot",
        sentence: "My parents was in Paris last year.",
        wrongIndex: 2,
        correction: "were",
        explanation: "My parents = they → were.",
        id: "a1-past-be:5",
      },
      {
        type: "mc",
        prompt: "Which is a past time expression?",
        options: ["tomorrow", "next week", "two days ago"],
        answer: 2,
        explanation: undefined,
        hint: undefined,
        id: "a1-past-be:6",
      },
      {
        type: "order",
        words: ["Where", "were", "you", "last", "night", "?"],
        explanation: undefined,
        alternatives: undefined,
        id: "a1-past-be:7",
      },
    ],
    review: [
      "I/he/she/it was · you/we/they were",
      "wasn't / weren't · Was…? Were…?",
      "yesterday · last week · two days ago",
    ],
    grammarTopic: "past-tenses",
  },
  {
    id: "a1-past-simple",
    canDo: "Say what you did with regular and irregular verbs",
    cards: [
      { explain: [0], examples: [1], ask: [1] },
      { explain: [1], examples: [0], ask: [0, 2, 3, 5] },
      { explain: [2, 3], examples: [2], ask: [4, 6, 7, 8] },
    ],
    vocab: ["beach", "match"],
    level: "a1",
    unitId: "a1-u12",
    title: "The past simple: what you did",
    minutes: 11,
    skill: "grammar",
    icon: "Rewind",
    objectives: [
      "Form regular past verbs with -ed",
      "Learn 12 common irregular verbs",
      "Make past negatives and questions with did",
    ],
    explanation: [
      "Regular verbs add **-ed**: *work → worked, play → played, live → lived, study → studied, stop → stopped*.",
      "Common irregular verbs: **go → went**, **have → had**, **get → got**, **see → saw**, **eat → ate**, **make → made**, **come → came**, **take → took**, **buy → bought**, **say → said**, **do → did**, **meet → met**.",
      "Negative: **didn't + base verb**: *I **didn't go** to work.* (not \"didn't went\").",
      "Questions: **Did + subject + base verb**: ***Did** you **see** the match?* — *Yes, I did. / No, I didn't.*",
    ],
    examples: [
      { en: "I went to the market yesterday." },
      { en: "We watched a film and ate pizza." },
      { en: "Did you enjoy the concert? — Yes, I did!" },
    ],
    exercises: [
      {
        type: "blank",
        prompt: "Yesterday I ___ (go) to the beach.",
        answers: ["went"],
        explanation: undefined,
        hint: undefined,
        id: "a1-past-simple:1",
      },
      {
        type: "blank",
        prompt: "She ___ (study) for three hours last night.",
        answers: ["studied"],
        explanation: undefined,
        hint: undefined,
        id: "a1-past-simple:2",
      },
      {
        type: "blank",
        prompt: "We ___ (buy) a new sofa last week.",
        answers: ["bought"],
        explanation: undefined,
        hint: undefined,
        id: "a1-past-simple:3",
      },
      {
        type: "match",
        pairs: [
          ["eat", "ate"],
          ["see", "saw"],
          ["take", "took"],
          ["meet", "met"],
        ],
        prompt: "Match the verb and its past form.",
        id: "a1-past-simple:4",
      },
      {
        type: "mc",
        prompt: "I didn't ___ the bus this morning.",
        options: ["took", "take", "taking"],
        answer: 1,
        explanation: "After didn't, use the base verb.",
        hint: undefined,
        id: "a1-past-simple:5",
      },
      {
        type: "correct",
        sentence: "I am go to market yesterday.",
        answers: [
          "I went to the market yesterday.",
          "I went to market yesterday.",
          "Yesterday I went to the market.",
        ],
        explanation: "For a finished past action we use the past simple: went.",
        caseSensitive: undefined,
        id: "a1-past-simple:6",
      },
      {
        type: "order",
        words: ["Did", "you", "have", "a", "good", "weekend", "?"],
        explanation: undefined,
        alternatives: undefined,
        id: "a1-past-simple:7",
      },
      {
        type: "reading",
        passage:
          "Last Saturday, Hana visited her grandparents. She took the train in the morning and arrived at eleven. They had lunch in the garden. In the afternoon, they looked at old photos. Hana didn't want to leave!",
        prompt: "What did they do in the afternoon?",
        options: [
          "They had lunch.",
          "They looked at old photos.",
          "They took the train.",
        ],
        answer: 1,
        explanation: undefined,
        title: "Hana's weekend",
        id: "a1-past-simple:8",
      },
      {
        type: "write",
        prompt: "Write 3 sentences about what you did yesterday.",
        minWords: 12,
        sample:
          "Yesterday I got up early. I went to work by bus. In the evening, I cooked dinner and watched a film.",
        id: "a1-past-simple:9",
      },
    ],
    review: [
      "Regular: + -ed · Irregular: went, had, got, saw, ate, made, came, took, bought…",
      "didn't + base verb",
      "Did + subject + base verb?",
    ],
    grammarTopic: "past-tenses",
  },
  lesson({
    id: "a1-past-irregular",
    level: "a1",
    unitId: "a1-u12",
    title: "More irregular verbs: found, gave, told",
    minutes: 9,
    skill: "grammar",
    icon: "RotateCcw",
    grammarTopic: "past-tenses",
    objectives: ["Learn ten more irregular past forms", "Use them to talk about your week", "Remember that put stays put"],
    canDo: "Use common irregular verbs to say what happened",
    cards: [
      {
        explain: [
          "More irregular verbs: **find → found**, **give → gave**, **tell → told**, **know → knew**, **think → thought**.",
          "Only the positive changes. Negatives and questions still use **did** + the base verb: *I **found** it. · I **didn't find** it. · **Did** you **find** it?*",
        ],
        examples: [{ en: "I found a ten-pound note in my old coat!" }, { en: "My friend told me a funny story." }],
        ask: [
          match(
            [
              ["find", "found"],
              ["give", "gave"],
              ["tell", "told"],
              ["think", "thought"],
            ],
            "Match the verb and its past form.",
          ),
          blank("My aunt ___ (give) me a beautiful scarf for my birthday.", "gave"),
          mc("Did you ___ your keys?", ["find", "found", "finded"], 0, "After did, use the base verb: find."),
          blank("I ___ (know) the answer, but I didn't say it.", "knew"),
        ],
      },
      {
        explain: [
          "Travel and problems: **fly → flew**, **lose → lost**, **forget → forgot**, **sit → sat**.",
          "**put** doesn't change: *Yesterday I **put** my bag on the chair.* The opposite of forget is **remember**, a regular verb: *I **remembered** her birthday.*",
        ],
        examples: [{ en: "We flew to Spain last summer." }, { en: "I forgot my umbrella, so I got wet." }],
        ask: [
          blank("I ___ (lose) my phone at the station yesterday.", "lost"),
          spot("We flyed to Paris last month.", "flyed", "flew", "fly → flew: it's irregular."),
          fix("I forgetted his name.", "I forgot his name.", "forget → forgot."),
          mc("Last night I ___ the milk in the fridge.", ["put", "putted", "puts"], 0, "put → put: the past is the same."),
          recall("🧠 The opposite of forget", "remember"),
        ],
      },
      {
        explain: [
          "Use these verbs to tell people about your week: *On Monday I **lost** my keys, but on Tuesday I **found** them in my coat!*",
        ],
        examples: [{ en: "We sat in a café and I told her all my news." }],
        ask: [
          reading(
            "On Monday, I forgot my lunch at home, but my colleague Sam gave me half of his sandwich. On Wednesday, I lost my glasses. I looked everywhere, and in the end I found them in the fridge! On Friday, I flew to Madrid for a meeting.",
            "Where did the writer find the glasses?",
            ["in the fridge", "in a café", "in Madrid"],
            0,
            undefined,
            "A funny week",
          ),
          order("I thought the film was great ."),
          translate(
            {
              hi: "मैंने बस में अपना बैग खो दिया।",
              bn: "আমি বাসে আমার ব্যাগ হারিয়ে ফেলেছিলাম।",
              es: "Perdí mi bolso en el autobús.",
              fr: "J’ai perdu mon sac dans le bus.",
              pt: "Perdi minha bolsa no ônibus.",
              ar: "أضعتُ حقيبتي في الحافلة.",
              zh: "我把包丢在公交车上了。",
            },
            "Say that you lost your bag on the bus.",
            ["i lost my bag on the bus", "i lost my bag in the bus"],
          ),
          write(
            "Write 3 sentences about last week. Use lost, found, forgot, gave or told.",
            12,
            "Last week I lost my umbrella. My sister gave me her old one. On Friday I forgot my lunch at home.",
          ),
        ],
      },
    ],
    review: [
      "find → found · give → gave · tell → told · know → knew · think → thought",
      "fly → flew · lose → lost · forget → forgot · sit → sat · put → put",
      "Negatives and questions: did + base verb (I didn't find it. Did you find it?)",
    ],
    vocab: ["find", "give", "think", "know", "tell", "fly", "lose", "forget", "remember", "put", "sit"],
  }),
  lesson({
    id: "a1-past-questions",
    level: "a1",
    unitId: "a1-u12",
    title: "How was it? Questions about the past",
    minutes: 9,
    skill: "grammar",
    icon: "MessageSquareMore",
    grammarTopic: "questions",
    objectives: ["Ask where, what, when and who questions in the past", "Ask How was it? and answer", "React: That sounds great! Oh no!"],
    canDo: "Ask questions about the past and react to the answers",
    cards: [
      {
        explain: [
          "Question word + **did** + subject + base verb: ***Where did** you **go**? · **What did** you **do**? · **When did** she **arrive**? · **Who did** you **meet**?*",
          "Answer with the past form: *Where did you go? — I **went** to the beach.*",
        ],
        examples: [{ en: "What did you do on Saturday? — I visited my grandparents." }],
        ask: [
          order("Where did you go last weekend ?"),
          mc("When ___ you arrive?", ["did", "were", "do"], 0),
          fix("Where you went yesterday?", "Where did you go yesterday?", "Question word + did + subject + base verb."),
          match(
            [
              ["Where did you go?", "To the beach."],
              ["Who did you meet?", "My cousin."],
              ["When did you arrive?", "At six o'clock."],
              ["What did you eat?", "Fish and chips."],
            ],
            "Match the questions and answers.",
          ),
        ],
      },
      {
        explain: [
          "Ask **How was it?** — *It was **amazing** / **wonderful** / **great** / **good** / OK / **bad** / **terrible** / **awful**.* With *was* and *were* there's no *did*: *How **was** the film? How **were** your exams?*",
          "**amazing**, **wonderful** and **great** mean very good. **terrible** and **awful** mean very bad. They're already strong, so don't say *very amazing*.",
        ],
        examples: [{ en: "How was the concert? — It was amazing!" }, { en: "How was your day? — Terrible. I lost my wallet." }],
        ask: [
          mc("How ___ the party?", ["was", "did", "were"], 0),
          mc("Which word means very bad?", ["awful", "wonderful", "great"], 0),
          blank("How ___ your exams? — Not bad, thanks.", "were"),
          recall("😫 Very bad (t…)", "terrible"),
        ],
      },
      {
        explain: [
          "React to good news: **That sounds great!** · **Wow!** · **How lovely!** React to bad news: **Oh no!** · **That sounds awful.** · **I'm sorry to hear that.**",
          "Then ask more: *What happened? · Who did you go with?*",
        ],
        examples: [
          { en: "I went to Paris for the weekend. — Wow! That sounds amazing." },
          { en: "I was ill all weekend. — Oh no! I'm sorry to hear that." },
        ],
        ask: [
          mc("I lost my phone yesterday.", ["Oh no! That sounds awful.", "Lucky you!", "That sounds great!"], 0),
          mc("We had a picnic by the lake.", ["That sounds lovely!", "I'm sorry to hear that.", "Oh no!"], 0),
          blank("That ___ great! Can I come too?", "sounds"),
          reading(
            "Ana: How was your weekend?\nBen: Terrible! I had a cold.\nAna: Oh no! I'm sorry to hear that.\nBen: How was yours?\nAna: Great, thanks. I went to a concert.",
            "How was Ben's weekend?",
            ["terrible", "great", "OK"],
            0,
            undefined,
            "On Monday morning",
          ),
          translate(
            {
              hi: "फ़िल्म कैसी थी?",
              bn: "সিনেমাটা কেমন ছিল?",
              es: "¿Qué tal la película?",
              fr: "C’était comment, le film ?",
              pt: "Como foi o filme?",
              ar: "كيف كان الفيلم؟",
              zh: "电影怎么样？",
            },
            "Ask a friend how the film was.",
            "how was the film",
          ),
        ],
      },
    ],
    review: [
      "Where / What / When / Who + did + you + base verb?",
      "How was it? — amazing · great · good · OK · bad · terrible · awful",
      "That sounds great! · How lovely! · Oh no! I'm sorry to hear that.",
    ],
    vocab: ["good", "bad", "great", "amazing", "wonderful", "lovely", "terrible", "awful", "sound"],
  }),
  lesson({
    id: "a1-last-weekend",
    level: "a1",
    unitId: "a1-u12",
    title: "What did you do at the weekend?",
    minutes: 8,
    skill: "conversation",
    icon: "Popcorn",
    objectives: ["Talk about weekend activities", "Use go out, stay in and go shopping in the past", "Answer and ask back: How about you?"],
    canDo: "Tell a colleague what you did at the weekend",
    cards: [
      {
        explain: [
          "At the weekend you can **go out** (to a café, the cinema or a party) or **stay in** (at home): *On Friday I **went out** with friends. On Saturday I **stayed in**.*",
          "More weekend things: **go shopping**, have a **picnic** in the park, have a **barbecue** in the garden, **chat** with friends.",
        ],
        examples: [{ en: "On Saturday we went shopping, and in the evening we had a barbecue." }],
        ask: [
          match(
            [
              ["go out", "leave home to have fun"],
              ["stay in", "stay at home"],
              ["a picnic", "a meal outside, in a park"],
              ["a barbecue", "food cooked on a fire outside"],
            ],
            "Match the words and their meanings.",
          ),
          mc("I was very tired, so I ___ and watched a film.", ["stayed in", "went out", "went shopping"], 0),
          blank("We had a ___ in the park. We took sandwiches and fruit.", "picnic"),
          blank("On Saturday we went ___, and I bought new shoes.", "shopping"),
        ],
      },
      {
        explain: [
          "On Monday, people often ask: **Did you have a good weekend?** · **What did you do at the weekend?**",
          "A short answer is fine: *Yes, thanks! · It was OK. · **Nothing much**. I stayed in.* Then ask back: ***How about you?** · **And you?***",
        ],
        examples: [
          { en: "Did you have a good weekend? — Yes, thanks. I went out with friends. How about you?" },
          { en: "What did you do at the weekend? — Nothing much. I chatted with my sister on the phone." },
        ],
        ask: [
          mc("What did you do at the weekend?", ["Nothing much. I stayed in.", "I'm going to the cinema.", "Yes, I do."], 0),
          order("What did you do at the weekend ?"),
          spot("I stayed in and chat with my sister.", "chat", "chatted", "Use the past for both verbs: stayed and chatted (chat → chatted, with two t's)."),
          reading(
            "Tom: Hi, Sara! Did you have a good weekend?\nSara: Yes, thanks! On Saturday I went shopping with my mum, and on Sunday we had a barbecue in the garden.\nTom: That sounds lovely!\nSara: How about you?\nTom: Nothing much. I stayed in and watched football.",
            "What did Tom do at the weekend?",
            ["He stayed in and watched football.", "He went shopping.", "He had a barbecue."],
            0,
            undefined,
            "Monday at work",
          ),
        ],
      },
      {
        explain: [
          "Say what you did, when, and who with: *On Saturday morning I **went** to the gym. In the afternoon I **chatted** with friends in a café. On Sunday I **stayed in** and cooked.*",
        ],
        ask: [
          translate(
            {
              hi: "रविवार को मैं घर पर रहा।",
              bn: "রবিবার আমি বাড়িতে ছিলাম।",
              es: "El domingo me quedé en casa.",
              fr: "Dimanche, je suis resté à la maison.",
              pt: "No domingo eu fiquei em casa.",
              ar: "يوم الأحد بقيتُ في البيت.",
              zh: "星期天我待在家里。",
            },
            "Say that on Sunday you stayed in.",
            [
              "on sunday i stayed in",
              "i stayed in on sunday",
              "on sunday i stayed at home",
              "i stayed at home on sunday",
              "on sunday i stayed home",
              "i stayed home on sunday",
            ],
          ),
          write(
            "Write 3 or 4 sentences about your last weekend. Did you go out or stay in? What did you do?",
            15,
            "On Saturday I went out with my friends. We had pizza and chatted for hours. On Sunday I stayed in and read a book. It was a great weekend.",
          ),
        ],
      },
    ],
    review: [
      "go out · stay in · go shopping · have a picnic / a barbecue · chat",
      "Did you have a good weekend? · What did you do at the weekend?",
      "Nothing much. · How about you?",
    ],
    vocab: ["go-out", "stay-in", "shopping", "picnic", "barbecue", "nothing-much", "chat"],
  }),
  lesson({
    id: "a1-life-events",
    level: "a1",
    unitId: "a1-u12",
    title: "Life events: born, grew up, got married",
    minutes: 9,
    skill: "vocabulary",
    icon: "Milestone",
    objectives: ["Name the big events in a life", "Use in + year: in 1998", "Read a short life story"],
    canDo: "Tell the main events of your life or someone else's",
    cards: [
      {
        explain: [
          "Big events in a **life**: be born → **grow up** → go to school → **graduate** from university → get a job → **get married** → have children → **retire**.",
          "Use the past simple and **in** + year: *I **was born in** 1998. I **grew up** in a small town. She **graduated in** 2020.*",
        ],
        examples: [{ en: "My mother was born in 1970 and grew up in a small village." }, { en: "My grandparents got married in 1965." }],
        ask: [
          match(
            [
              ["be born", "the first day of your life"],
              ["grow up", "change from a child into an adult"],
              ["graduate", "finish university"],
              ["retire", "stop working when you're older"],
            ],
            "Match the life events and their meanings.",
          ),
          mc("I was born ___ 1999.", ["in", "on", "at"], 0),
          blank("My parents ___ married in 2001.", "got"),
          fix("I am born in 1995.", "I was born in 1995.", "Your birth is in the past: I was born."),
        ],
      },
      {
        explain: [
          "**become** (past: **became**) = start to be: *She **became** a doctor. His songs **became** **famous**.*",
          "To talk about the end of a life, say *My grandfather **died** in 2018.* A softer way is *passed away*.",
        ],
        examples: [{ en: "She was a famous writer. She wrote ten books." }],
        ask: [
          blank("He studied hard and ___ (become) a teacher.", "became"),
          mc("A ___ writes books.", ["writer", "singer", "driver"], 0),
          recall("⭐ Known by a lot of people", "famous"),
        ],
      },
      {
        explain: [
          "A life story moves through time: *In 1960… · When she was 22… · Later… · Ten years later…*",
        ],
        ask: [
          reading(
            "Rosa Lima was born in 1940 in a small village by the sea. She grew up with five brothers and sisters. When she was 22, she moved to the city and became a teacher. She got married in 1968 and had two children. In her free time, she wrote stories for children, and her books became famous. She retired in 2000 and died in 2019, but children still read her stories today.",
            "What was Rosa's first job?",
            ["a teacher", "a writer", "a nurse"],
            0,
            undefined,
            "The life of Rosa Lima",
          ),
          mc("Put the events in order: A. She retired. B. She grew up. C. She got married.", ["B, C, A", "C, B, A", "A, B, C"], 0),
          write(
            "Write 3 sentences about the life of someone in your family. Use was born, grew up and got married.",
            12,
            "My grandmother was born in 1950. She grew up in a big city. She got married when she was 24.",
          ),
        ],
      },
    ],
    review: [
      "be born → grow up → graduate → get married → retire",
      "I was born in 1998. (in + year)",
      "become → became · famous · writer",
    ],
    vocab: ["life", "grow-up", "graduate", "get-married", "retire", "die", "famous", "become", "writer"],
  }),
  lesson({
    id: "a1-past-story",
    level: "a1",
    unitId: "a1-u12",
    title: "Telling a story: suddenly, luckily, in the end",
    minutes: 9,
    skill: "reading",
    icon: "ScrollText",
    objectives: ["Put a story in order with first, then, after that and in the end", "Use suddenly, luckily and unfortunately", "Ask What happened?"],
    canDo: "Tell a short story about something that happened to you",
    cards: [
      {
        explain: [
          "Tell a **story** in order: **First**, … **Then** … **After that**, … **In the end**, …",
          "**in the end** = after a lot of things happened, often after a problem: *The train was late, but **in the end** we arrived.*",
        ],
        examples: [{ en: "First, we had breakfast. Then we went to the station. After that, we took the train to the sea." }],
        ask: [
          mc("We waited for two hours, but ___ the bus came.", ["in the end", "first", "after that"], 0),
          order("After that , we went to the museum .", undefined, ["We went to the museum after that ."]),
          blank("___, we bought the tickets. Then we found our seats.", "First"),
        ],
      },
      {
        explain: [
          "**suddenly** = very quickly, when you don't expect it: ***Suddenly**, it started to rain.*",
          "**luckily** is for good things and **unfortunately** for bad things. When someone tells you about a problem, ask **What happened?** (happen → happened).",
        ],
        examples: [{ en: "I fell off my bike. Unfortunately, I hurt my arm. Luckily, my friend was there to help." }],
        ask: [
          mc("I missed the bus. ___, my friend drove me to work.", ["Luckily", "Unfortunately", "Suddenly"], 0),
          mc("We wanted a picnic. ___, it rained all day.", ["Unfortunately", "Luckily", "First"], 0),
          blank("What ___? Why are you so late?", "happened"),
          spot("I falled and hurt my knee.", "falled", "fell", "fall → fell: it's irregular."),
        ],
      },
      {
        explain: ["Read a story with all these words, then write your own."],
        ask: [
          reading(
            BAD_DAY,
            "What did the writer forget on the train?",
            ["a bag", "a book", "a coffee"],
            0,
            undefined,
            "A bad day with a happy end",
          ),
          reading(
            BAD_DAY,
            "Who found the bag?",
            ["a woman on the train", "Ola", "a man at the ticket office"],
            0,
            undefined,
            "A bad day with a happy end",
          ),
          write(
            "Write a short story (4 sentences) about a bad day. Use first, then, suddenly and in the end.",
            20,
            "First, I got up late. Then I ran to the bus stop, but the bus left without me. Suddenly, it started to rain. In the end, my brother drove me to work.",
          ),
        ],
      },
    ],
    review: [
      "First · Then · After that · In the end",
      "Suddenly · Luckily · Unfortunately",
      "What happened? · fall → fell",
    ],
    vocab: ["story", "happen", "suddenly", "luckily", "unfortunately", "after-that", "in-the-end", "fall"],
  }),
  lesson({
    id: "a1-last-holiday",
    level: "a1",
    unitId: "a1-u12",
    title: "My last holiday",
    minutes: 9,
    skill: "vocabulary",
    icon: "TreePalm",
    objectives: ["Name holiday places: the sea, the mountains, an island", "Ask and answer questions about a holiday", "Write about your last holiday"],
    canDo: "Describe a holiday you had",
    cards: [
      {
        explain: [
          "Where did you go **on holiday**? *I went to the **sea** / to the **mountains** / to an **island** / to a **lake**.*",
          "Go **abroad** = go to another country. There's no *to*: *We went **abroad** last year.* Where did you stay? *In a **hotel** / with friends / in a tent.*",
        ],
        examples: [{ en: "Last summer we went to a small island and stayed in a hotel by the beach." }],
        ask: [
          match(
            [
              ["an island", "land with water all around it"],
              ["a lake", "water with land all around it"],
              ["a mountain", "a very high hill"],
              ["the sea", "a very big area of salt water"],
            ],
            "Match the words and their meanings.",
          ),
          fix("We went to abroad last year.", ["We went abroad last year.", "Last year we went abroad."], "No to before abroad: We went abroad."),
          mc("Where did you stay?", ["In a hotel near the sea.", "For two weeks.", "By plane."], 0),
        ],
      },
      {
        explain: [
          "Before a trip, you **pack** your **suitcase**. On holiday you can go **sightseeing**, swim in the sea, walk in the mountains and buy **souvenirs**.",
          "Ask about a holiday: **Where did you go? · How long did you stay? · How was the weather? · What did you do?**",
        ],
        examples: [{ en: "We went sightseeing every day, and I bought souvenirs for my family." }, { en: "How long did you stay? — Ten days." }],
        ask: [
          blank("I ___ my suitcase the night before the flight.", "packed"),
          mc("A ___ is a small thing you buy on holiday to remember the place.", ["souvenir", "suitcase", "ticket"], 0),
          order("How was the weather ?"),
          recall("🧳 A big bag for your clothes when you travel", ["suitcase", "a suitcase"]),
        ],
      },
      {
        explain: [
          "Tell people about a holiday in the past simple: *We **flew** to Greece. We **stayed** in a small hotel. The weather **was** amazing!*",
        ],
        ask: [
          reading(
            "Hi Sam,\nI'm back from my holiday! We flew to Crete, a big Greek island, and stayed in a hotel by the sea. The weather was hot and sunny every day. We swam, went sightseeing and walked up a mountain. I bought you a souvenir!\nSee you soon,\nMaya",
            "Where did Maya stay?",
            ["in a hotel by the sea", "in a tent in the mountains", "with friends in the city"],
            0,
            undefined,
            "Back from holiday",
          ),
          translate(
            {
              hi: "पिछली गर्मियों में हम छुट्टी पर विदेश गए।",
              bn: "গত গ্রীষ্মে আমরা ছুটিতে বিদেশে গিয়েছিলাম।",
              es: "El verano pasado fuimos de vacaciones al extranjero.",
              fr: "L’été dernier, nous sommes partis en vacances à l’étranger.",
              pt: "No verão passado, fomos de férias para o exterior.",
              ar: "في الصيف الماضي سافرنا في عطلة إلى الخارج.",
              zh: "去年夏天我们出国度假了。",
            },
            "Say that last summer you and your family went abroad on holiday.",
            [
              "last summer we went abroad on holiday",
              "last summer we went on holiday abroad",
              "we went abroad on holiday last summer",
              "we went on holiday abroad last summer",
            ],
          ),
          write(
            "Write about your last holiday in 4 sentences. Where did you go and stay? What did you do? How was it?",
            20,
            "Last year I went to the mountains with my family. We stayed in a small hotel near a lake. We walked every day and ate great food. It was a wonderful holiday.",
          ),
        ],
      },
    ],
    review: [
      "go on holiday · go abroad (no to) · the sea · the mountains · an island · a lake",
      "stay in a hotel · go sightseeing · buy souvenirs · pack a suitcase",
      "Where did you go? · How long did you stay? · How was the weather?",
    ],
    vocab: ["holiday", "abroad", "sea", "mountain", "island", "lake", "hotel", "sightseeing", "souvenir", "suitcase", "pack"],
  }),
];

export const story = unitStory({
  unitId: "a1-u12",
  title: "A weekend by the sea",
  text: [
    "It's Monday morning at the office. Leo makes two coffees and gives one to his colleague, Nadia.",
    "Leo: Morning, Nadia! Did you have a good weekend?",
    "Nadia: Yes, thanks, it was great! On Saturday my sister and I went to the sea.",
    "Leo: That sounds lovely! How did you get there?",
    "Nadia: We took the train. But first there was a problem. At the station, I looked in my bag, and the tickets weren't there!",
    "Leo: Oh no! What happened?",
    "Nadia: I looked again and again. Then my sister laughed. The tickets were in her pocket!",
    "Leo: Ha! So what did you do at the beach?",
    "Nadia: We swam in the sea and had a picnic. Suddenly it started to rain, so we ran into a café. We sat there for an hour and chatted. In the end, the sun came out again.",
    "Leo: Wonderful! And on Sunday?",
    "Nadia: Nothing much. I stayed in and slept! How about you?",
    "Leo: I stayed in too. I watched the football match on TV. Unfortunately, my team didn't win!",
  ],
  questions: [
    mc("Where did Nadia go on Saturday?", ["to the sea", "to the mountains", "to a football match"], 0),
    mc("Where were the tickets?", ["in her sister's pocket", "at home", "in Nadia's bag"], 0),
    mc("What did they do when it started to rain?", ["They went into a café.", "They took the train home.", "They swam in the sea."], 0),
    mc("What did Nadia do on Sunday?", ["She stayed in and slept.", "She went shopping.", "She watched a match."], 0),
    mc("What did Leo do at the weekend?", ["He stayed in and watched football.", "He went to the sea.", "He had a barbecue."], 0),
  ],
});
