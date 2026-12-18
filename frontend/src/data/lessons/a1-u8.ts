import {
  blank,
  fix,
  lesson,
  match,
  mc,
  order,
  reading,
  recall,
  spot,
  story as unitStory,
  translate,
  write,
} from "../lesson-kit.ts";
import type { Lesson } from "../types";

const EMAIL =
  "Hi Leo,\nI'm in my new flat in Madrid! I share it with two flatmates, Ana and Pablo. They're really friendly.\nThe flat is on the third floor. My room is small but comfortable, and from the balcony there's a great view of a park.\nThe rent is €500 a month. That's quite expensive, but the flat is in the city centre.\nCome and visit soon!\nLove,\nSofia";

export const lessons: Lesson[] = [
  lesson({
    id: "a1-rooms",
    level: "a1",
    unitId: "a1-u8",
    title: "Rooms in a home",
    minutes: 8,
    skill: "vocabulary",
    icon: "DoorOpen",
    objectives: ["Name the rooms in a home", "Say what you do in each room", "Describe a home with has and there is"],
    canDo: "Name the rooms in your home and say what's in it",
    cards: [
      {
        explain: [
          "A home can be a **house** or a **flat** (US: *apartment*). A flat is part of a bigger building.",
          "The **rooms**: the **kitchen** (you cook here), the **bathroom** (you have a shower here), the **bedroom** (you sleep here) and the **living room** (you sit and watch TV here). Outside, there's often a **garden** (US: *yard*).",
        ],
        examples: [{ en: "We live in a flat on the third floor." }, { en: "We cook and eat in the kitchen." }],
        ask: [
          match(
            [
              ["🍳", "kitchen"],
              ["🛏️", "bedroom"],
              ["🛁", "bathroom"],
              ["🛋️", "living room"],
            ],
            "Match the picture to the room.",
          ),
          mc("Where do you sleep?", ["in the bedroom", "in the kitchen", "in the garden"], 0),
          recall("🌳 Land next to a house, with grass and flowers", ["garden", "a garden", "yard", "a yard"]),
        ],
      },
      {
        explain:
          "Describe your home with **has** and **there is / there are**: *My flat **has** three rooms. **There's** a big kitchen, but **there isn't** a garden.*",
        examples: [
          { en: "Our house has three bedrooms and a big garden." },
          { en: "Is there a bath? — No, there's only a shower." },
        ],
        ask: [
          blank("My flat ___ two bedrooms.", "has"),
          mc("___ there a garden? — No, there isn't.", ["Is", "Are", "Has"], 0),
          order("There are four rooms in my flat .", undefined, ["In my flat there are four rooms ."]),
          translate(
            {
              hi: "मेरे घर में दो बेडरूम हैं।",
              bn: "আমার বাড়িতে দুটো শোবার ঘর আছে।",
              es: "Mi casa tiene dos dormitorios.",
              fr: "Ma maison a deux chambres.",
              pt: "Minha casa tem dois quartos.",
              ar: "في بيتي غرفتا نوم.",
              zh: "我家有两个卧室。",
            },
            "Say that your house has two bedrooms.",
            [
              "my house has two bedrooms",
              "my house has got two bedrooms",
              "there are two bedrooms in my house",
              "my home has two bedrooms",
            ],
          ),
        ],
      },
    ],
    review: [
      "a house · a flat (US: apartment)",
      "the kitchen · the bathroom · the bedroom · the living room · the garden",
      "My flat has three rooms. · There's a big kitchen.",
    ],
    vocab: ["house", "flat", "room", "kitchen", "bathroom", "bedroom", "living-room", "garden"],
  }),
  lesson({
    id: "a1-furniture",
    level: "a1",
    unitId: "a1-u8",
    title: "Furniture",
    minutes: 8,
    skill: "vocabulary",
    icon: "Armchair",
    grammarTopic: "prepositions",
    objectives: ["Name furniture and things in a room", "Say where things are in a room", "Use the plural shelves"],
    canDo: "Say what furniture there is and where it is",
    cards: [
      {
        explain: [
          "In the living room: a **sofa**, an **armchair**, a **lamp** and a **shelf** for books. In the bedroom: a bed, a **wardrobe** (US: *closet*) for clothes and a **mirror**. In the kitchen: **cupboards** for cups, plates and food.",
          "Every room has a **door**, and most rooms have a **window**.",
        ],
        examples: [
          { en: "There's a big sofa and two armchairs in the living room." },
          { en: "My clothes are in the wardrobe." },
        ],
        ask: [
          match(
            [
              ["sofa", "two or three people can sit on it"],
              ["wardrobe", "you put your clothes in it"],
              ["mirror", "you can see yourself in it"],
              ["lamp", "it gives light"],
            ],
            "Match the word to its meaning.",
          ),
          mc("Where do you put cups and plates?", ["in the cupboard", "in the wardrobe", "on the sofa"], 0),
          recall("🪟 You can look out of it.", ["window", "a window"]),
        ],
      },
      {
        explain: [
          "Say where things are: *The lamp is **on** the table. The cat is **under** the sofa. The mirror is **next to** the door. The armchair is **between** the sofa and the window.*",
          "One **shelf**, two **shelves**, like *one wife, two wives*.",
        ],
        examples: [{ en: "My books are on the shelf next to the window." }],
        ask: [
          mc("The cat is ___ the sofa. (below it)", ["under", "on", "in"], 0),
          blank("The lamp is ___ the table. (on top of it)", "on"),
          spot("There are three shelfs in my room.", "shelfs", "shelves", "One shelf, two shelves."),
          translate(
            {
              hi: "सोफ़े के बगल में एक लैंप है।",
              bn: "সোফার পাশে একটা বাতি আছে।",
              es: "Hay una lámpara al lado del sofá.",
              fr: "Il y a une lampe à côté du canapé.",
              pt: "Tem uma luminária ao lado do sofá.",
              ar: "يوجد مصباح بجانب الأريكة.",
              zh: "沙发旁边有一盏灯。",
            },
            "Say that there's a lamp next to the sofa.",
            [
              "there's a lamp next to the sofa",
              "a lamp is next to the sofa",
              "the lamp is next to the sofa",
              "there's a lamp beside the sofa",
            ],
          ),
        ],
      },
    ],
    review: [
      "sofa · armchair · lamp · shelf (shelves) · wardrobe · mirror · cupboard",
      "a door · a window",
      "on · under · next to · between",
    ],
    vocab: ["sofa", "armchair", "lamp", "shelf", "wardrobe", "mirror", "cupboard", "window", "door"],
  }),
  lesson({
    id: "a1-where-live",
    level: "a1",
    unitId: "a1-u8",
    title: "Where I live",
    minutes: 8,
    skill: "conversation",
    icon: "MapPinHouse",
    objectives: [
      "Say where you live: a city, a town or a village",
      "Use upstairs and downstairs",
      "Say what your home is like",
    ],
    canDo: "Say where you live and what your home is like",
    cards: [
      {
        explain: [
          "**Where do you live?** — **I live in** a big city / a small **town** / a **village** (a very small town in the country). *I live **in** London. I live **on** King Street.*",
          "In a house, **upstairs** is on a higher floor and **downstairs** is on a lower floor: *The bedrooms are upstairs. The kitchen is downstairs.*",
        ],
        examples: [
          { en: "I live in a small village near Oxford." },
          { en: "The bathroom is upstairs, next to my bedroom." },
        ],
        ask: [
          mc("A very small town in the country is a …", ["village", "city", "square"], 0),
          blank(
            "The kitchen is on the ground floor and the bedrooms are on the first floor. The bedrooms are ___.",
            "upstairs",
          ),
          order("I live in a flat in the city centre .", undefined, ["I live in the city centre in a flat ."]),
        ],
      },
      {
        explain: [
          "Ask: **What's your home like?** Answer: *It's small but **comfortable**. It has a **balcony**.*",
          "Describe the street: **quiet** (with very little noise) or **noisy** (with a lot of noise).",
        ],
        examples: [
          { en: "What's your flat like? — It's small, but it's very comfortable." },
          { en: "Our street is noisy in the day but quiet at night." },
        ],
        ask: [
          match(
            [
              ["quiet", "with very little noise"],
              ["noisy", "with a lot of noise"],
              ["comfortable", "nice to sit in or live in"],
              ["balcony", "a small place outside a flat, up high"],
            ],
            "Match the word to its meaning.",
          ),
          mc("What's your flat like?", ["It's small but comfortable.", "In the city centre.", "Yes, I like it."], 0),
          translate(
            {
              hi: "मैं एक शांत गाँव में रहता हूँ।",
              bn: "আমি একটা শান্ত গ্রামে থাকি।",
              es: "Vivo en un pueblo tranquilo.",
              fr: "J’habite dans un village calme.",
              pt: "Eu moro em um vilarejo tranquilo.",
              ar: "أعيش في قرية هادئة.",
              zh: "我住在一个安静的村子里。",
            },
            "Say that you live in a quiet village.",
            "i live in a quiet village",
          ),
        ],
      },
    ],
    review: [
      "I live in a city / a town / a village. · I live on King Street.",
      "upstairs · downstairs",
      "What's your home like? — It's small but comfortable. · quiet · noisy",
    ],
    vocab: ["town", "village", "upstairs", "downstairs", "quiet", "noisy", "comfortable", "balcony"],
  }),
  lesson({
    id: "a1-extended-family",
    level: "a1",
    unitId: "a1-u8",
    title: "Aunts, uncles and cousins",
    minutes: 8,
    skill: "vocabulary",
    icon: "UsersRound",
    objectives: [
      "Name more people in your family",
      "Say who is who: my mother's sister",
      "Ask about family: Are you married?",
    ],
    canDo: "Talk about the people in your family",
    cards: [
      {
        explain: [
          "Your mother's or father's sister is your **aunt**, and their brother is your **uncle**. The children of your aunts and uncles are your **cousins**.",
          "Your brother's or sister's son is your **nephew**, and their daughter is your **niece**.",
        ],
        examples: [
          { en: "My aunt Sara is my mother's sister." },
          { en: "I have six cousins, and they all live in Lagos." },
        ],
        ask: [
          match(
            [
              ["your mother's brother", "uncle"],
              ["your father's sister", "aunt"],
              ["your uncle's son", "cousin"],
              ["your brother's daughter", "niece"],
            ],
            "Who are they?",
          ),
          mc("My sister's son is my …", ["nephew", "niece", "cousin"], 0),
          blank("My uncle's children are my ___.", "cousins"),
        ],
      },
      {
        explain: [
          "Your grandmother and grandfather are your **grandparents**. You and your cousins are their **grandchildren**.",
          "**Married** means with a husband or a wife: *My aunt is married to Paul.* Ask: **Are you married?** — *Yes, I am.* / *No, I'm not.* **Do you have any children?**",
        ],
        examples: [
          { en: "My grandparents have eight grandchildren." },
          { en: "Are you married? — Yes, my wife's name is Lina." },
        ],
        ask: [
          blank("My father's parents are my ___.", "grandparents"),
          mc("Are you ___? — Yes, my husband's name is Ali.", ["married", "a cousin", "a nephew"], 0),
          fix(
            "My brother have two childs.",
            ["My brother has two children.", "My brother has got two children."],
            "He has … · one child, two children.",
          ),
          translate(
            {
              hi: "मेरे दादा-दादी एक गाँव में रहते हैं।",
              bn: "আমার দাদা-দাদি একটা গ্রামে থাকেন।",
              es: "Mis abuelos viven en un pueblo.",
              fr: "Mes grands-parents habitent dans un village.",
              pt: "Meus avós moram em um vilarejo.",
              ar: "يعيش جدّي وجدّتي في قرية.",
              zh: "我的祖父母住在一个村子里。",
            },
            "Say that your grandparents live in a village.",
            "my grandparents live in a village",
          ),
        ],
      },
    ],
    review: [
      "aunt · uncle · cousin · niece · nephew",
      "grandparents · grandchildren",
      "Are you married? · Do you have any children?",
    ],
    vocab: ["aunt", "uncle", "cousin", "niece", "nephew", "grandparents", "grandchildren", "married"],
  }),
  lesson({
    id: "a1-looks",
    level: "a1",
    unitId: "a1-u8",
    title: "What do they look like?",
    minutes: 8,
    skill: "vocabulary",
    icon: "ScanFace",
    grammarTopic: "adjectives",
    objectives: [
      "Ask what people look like",
      "Describe people: tall, short, slim",
      "Describe hair: long, curly, blond",
    ],
    canDo: "Describe what people look like",
    cards: [
      {
        explain:
          "Ask: **What does he look like?** Answer with **be**: *He's **tall**.* (≠ **short**) · *She's **slim**.* · *She's very **beautiful**.*",
        examples: [{ en: "What does your brother look like? — He's tall and slim." }],
        ask: [
          mc("What does she look like?", ["She's tall and slim.", "She's a doctor.", "She's fine, thanks."], 0),
          recall("The opposite of tall", "short"),
        ],
      },
      {
        explain: [
          "Hair: **long** or short; **curly** or **straight**; **blond** (yellow), **dark** (brown or black), grey or white. Use **have**: *She **has** long, curly hair.*",
          "Length comes before colour: *long blond hair, short dark hair*. A man can have a **beard**, and people can wear glasses.",
        ],
        examples: [{ en: "My sister has long, blond hair." }, { en: "My grandfather has a white beard and glasses." }],
        ask: [
          blank("He ___ short, dark hair.", "has"),
          mc("Hair that isn't curly is …", ["straight", "blond", "slim"], 0),
          spot("She is long blond hair.", "is", "has", "Use have for hair: She has long blond hair."),
        ],
      },
      {
        explain: "Now put it together: **He's tall and slim, with short, dark hair and a beard.**",
        ask: [
          reading(
            "Meet my family!\nMy dad is tall, with short grey hair and glasses.\nMy mum is short and slim. She has long, curly hair.\nMy brother Sam is tall, with dark hair and a beard.",
            "Who has curly hair?",
            ["my mum", "my dad", "Sam"],
            0,
            undefined,
            "My family",
          ),
          translate(
            {
              hi: "उसके बाल लंबे और काले हैं।",
              bn: "ওর চুল লম্বা আর কালো।",
              es: "Tiene el pelo largo y oscuro.",
              fr: "Elle a les cheveux longs et bruns.",
              pt: "Ela tem cabelo comprido e escuro.",
              ar: "شعرها طويل وداكن.",
              zh: "她的头发又长又黑。",
            },
            "Say that she has long, dark hair.",
            [
              "she has long dark hair",
              "she's got long dark hair",
              "she has got long dark hair",
              "her hair is long and dark",
              "she has long black hair",
              "her hair is long and black",
            ],
          ),
        ],
      },
    ],
    review: [
      "What does he / she look like?",
      "tall · short · slim · beautiful",
      "She has long, curly, blond hair. · He has a beard.",
    ],
    vocab: ["tall", "short", "slim", "beautiful", "long", "curly", "straight", "blond", "dark", "beard"],
  }),
  lesson({
    id: "a1-character",
    level: "a1",
    unitId: "a1-u8",
    title: "What are they like?",
    minutes: 8,
    skill: "vocabulary",
    icon: "HeartHandshake",
    objectives: [
      "Ask what people are like",
      "Describe character: kind, funny, shy",
      "Use very, really, quite and a bit",
    ],
    canDo: "Say what people are like",
    cards: [
      {
        explain: [
          "**What's she like?** asks about character: *She's **kind** and **friendly**.* But **What does she look like?** asks about looks: *She's tall.*",
          "More words: **funny** (makes you laugh), **shy** (quiet with new people), **clever** (learns fast; US also *smart*), **lazy** (doesn't want to work), **hard-working** (works a lot), **polite** (says please and thank you).",
        ],
        examples: [
          { en: "What's your new teacher like? — She's really friendly." },
          { en: "My cousin is clever, but he's a bit lazy." },
        ],
        ask: [
          mc("What's your brother like?", ["He's very funny.", "He's tall and slim.", "He likes pizza."], 0),
          match(
            [
              ["shy", "quiet with new people"],
              ["clever", "learns things fast"],
              ["lazy", "doesn't want to work"],
              ["polite", "says please and thank you"],
            ],
            "Match the word to its meaning.",
          ),
          blank("She works ten hours a day. She's very ___.", ["hard-working", "hardworking", "hard working"]),
        ],
      },
      {
        explain:
          "Make it stronger or softer: **very** / **really** kind (a lot) · **quite** shy (a little) · **a bit** lazy (a little: use *a bit* for bad things).",
        examples: [{ en: "Our neighbours are really kind." }, { en: "I'm a bit shy with new people." }],
        ask: [
          mc("He makes everyone laugh. He's …", ["funny", "shy", "lazy"], 0),
          mc(
            "Which one sounds right?",
            ["He's a bit lazy.", "He's a bit kind.", "He's a bit friendly."],
            0,
            "Use a bit for bad things.",
          ),
          translate(
            {
              hi: "मेरी दादी बहुत दयालु हैं।",
              bn: "আমার দাদি খুব দয়ালু।",
              es: "Mi abuela es muy amable.",
              fr: "Ma grand-mère est très gentille.",
              pt: "Minha avó é muito gentil.",
              ar: "جدتي لطيفة جدًا.",
              zh: "我奶奶很善良。",
            },
            "Say that your grandmother is very kind.",
            [
              "my grandmother is very kind",
              "my grandma is very kind",
              "my granny is very kind",
              "my grandmother is really kind",
            ],
          ),
        ],
      },
    ],
    review: [
      "What's she like? (character) · What does she look like? (looks)",
      "kind · friendly · funny · shy · clever · lazy · hard-working · polite",
      "very / really · quite · a bit (for bad things)",
    ],
    vocab: ["kind", "friendly", "funny", "shy", "clever", "lazy", "hard-working", "polite"],
  }),
  lesson({
    id: "a1-housework",
    level: "a1",
    unitId: "a1-u8",
    title: "Housework",
    minutes: 8,
    skill: "vocabulary",
    icon: "BrushCleaning",
    objectives: ["Name jobs in the house", "Say who does the housework", "Say how often you do it"],
    canDo: "Talk about housework and who does it",
    cards: [
      {
        explain: [
          "**Housework** is the work you do at home: **clean** the bathroom when it's **dirty**, **wash** the clothes, **tidy** your room (put things in the right place) and **vacuum** the floor.",
          "Two more: **do the dishes** (wash the plates and cups after a meal) and **take out the rubbish** (US: *trash*).",
        ],
        examples: [{ en: "I tidy my room every Saturday." }, { en: "Can you take out the rubbish, please?" }],
        ask: [
          match(
            [
              ["tidy", "put things in the right place"],
              ["vacuum", "clean the floor with a machine"],
              ["wash", "clean with water"],
              ["rubbish", "things you throw away"],
            ],
            "Match the word to its meaning.",
          ),
          mc("The floor is ___. Can you clean it, please?", ["dirty", "clean", "tidy"], 0),
          blank("I ___ the dishes after dinner.", ["do", "wash"]),
        ],
      },
      {
        explain:
          "Say who and how often: *I **clean** the kitchen every week. My brother never **does the dishes**!* Ask: **Who does the housework in your home?** — *We all help.*",
        examples: [
          { en: "Who does the dishes in your house? — My dad does." },
          { en: "How often do you vacuum? — Every Saturday." },
        ],
        ask: [
          mc("How often do you clean your room?", ["Every week.", "In the kitchen.", "Yes, I do."], 0),
          order("Can you take out the rubbish , please ?"),
          translate(
            {
              hi: "मैं हर रविवार अपना कमरा समेटता हूँ।",
              bn: "আমি প্রতি রবিবার আমার ঘর গোছাই।",
              es: "Ordeno mi habitación todos los domingos.",
              fr: "Je range ma chambre tous les dimanches.",
              pt: "Eu arrumo meu quarto todo domingo.",
              ar: "أرتّب غرفتي كل يوم أحد.",
              zh: "我每个星期天整理房间。",
            },
            "Say that you tidy your room every Sunday.",
            [
              "i tidy my room every sunday",
              "every sunday i tidy my room",
              "i tidy up my room every sunday",
              "i tidy my bedroom every sunday",
              "i clean my room every sunday",
            ],
          ),
        ],
      },
    ],
    review: [
      "housework: clean · wash · tidy · vacuum",
      "do the dishes · take out the rubbish (US: trash)",
      "Who does the housework? · How often do you …?",
    ],
    vocab: ["housework", "clean", "wash", "tidy", "vacuum", "dishes", "rubbish", "dirty"],
  }),
  lesson({
    id: "a1-home-email",
    level: "a1",
    unitId: "a1-u8",
    title: "An email about my new home",
    minutes: 9,
    skill: "reading",
    icon: "Mail",
    objectives: ["Start and end an email to a friend", "Read an email about a new home", "Write about your own home"],
    canDo: "Read and write a short email about a home",
    cards: [
      {
        explain: [
          "An email to a friend starts with **Hi** or **Dear** and a name: *Dear Grandma,* / *Hi Leo,*",
          "It ends with **See you soon!** or **Come and visit!** and then **Love,** or **Best wishes,** and your name.",
        ],
        examples: [{ en: "Dear Aunt Lily, thank you for the present!" }, { en: "See you soon! Love, Mia" }],
        ask: [
          mc("Which one is a good start for an email?", ["Dear Tom,", "Goodbye Tom,", "See you soon, Tom,"], 0),
          blank("See you ___! Love, Mia", "soon"),
        ],
      },
      {
        explain:
          "Words for a new home: you **share** a flat with **flatmates** (US: *roommates*), you pay **rent** every month, and the **view** is what you can see from the window.",
        examples: [
          { en: "I share a flat with two flatmates." },
          { en: "There's a great view of the river from my room." },
        ],
        ask: [
          reading(
            EMAIL,
            "Who does Sofia live with?",
            ["two flatmates", "her family", "her aunt"],
            0,
            undefined,
            "My new flat",
          ),
          reading(
            EMAIL,
            "What can Sofia see from the balcony?",
            ["a park", "a river", "the station"],
            0,
            undefined,
            "My new flat",
          ),
          reading(
            EMAIL,
            "Why is the rent quite expensive?",
            ["The flat is in the city centre.", "The flat is very big.", "The flat has a garden."],
            0,
            undefined,
            "My new flat",
          ),
        ],
      },
      {
        explain: "Now write about your home: where it is, what rooms there are and what it's like.",
        ask: [
          write(
            "Write a short email (25–50 words) to a friend about your home. Start with Hi or Dear, and end with Love or Best wishes.",
            25,
            "Hi Sam, I live in a small flat in the city centre. It has two bedrooms, a kitchen and a living room. My street is noisy, but my flat is comfortable. Come and visit soon! Love, Ana",
          ),
        ],
      },
    ],
    review: [
      "Dear … / Hi … · See you soon! · Love, / Best wishes,",
      "share a flat · flatmate · rent · view",
      "Write: where it is, the rooms, what it's like",
    ],
    vocab: ["dear", "soon", "visit", "share", "flatmate", "rent", "view"],
  }),
];

export const story = unitStory({
  unitId: "a1-u8",
  title: "The new flatmate",
  text: [
    "Emma lives in a flat in Bristol. It's on the second floor, and there's a café downstairs. The flat has two bedrooms, a small kitchen, a bathroom and a living room with a balcony.",
    "Today a new flatmate arrives: Kenji, from Japan. Emma shows him the flat.",
    "Emma: This is your bedroom. There's a bed, a wardrobe and a desk next to the window.",
    "Kenji: It's great! And it's very quiet.",
    "Emma: Yes, the street is quiet at night. But the café downstairs is noisy in the morning!",
    "In the living room, there's a photo on the shelf.",
    "Kenji: Who are these people?",
    "Emma: That's my family. The tall man with the beard is my uncle Tom. He's really funny. The woman with curly hair is my aunt Lily, and the two boys are my cousins.",
    "Kenji: And who's the girl with long, blond hair?",
    "Emma: That's me, ten years ago!",
    "Then they talk about the housework.",
    "Emma: I usually clean the kitchen and the bathroom. Can you take out the rubbish and do the dishes?",
    "Kenji: Sure. And I love cooking. I can cook dinner on Fridays!",
  ],
  questions: [
    mc("What is downstairs from Emma's flat?", ["a café", "a bank", "a garden"], 0),
    mc(
      "What is in Kenji's bedroom?",
      ["a bed, a wardrobe and a desk", "a sofa and a lamp", "two beds and a mirror"],
      0,
    ),
    mc("When is it noisy?", ["in the morning", "at night", "at the weekend"], 0),
    mc("Who is the tall man with the beard?", ["Emma's uncle", "Emma's father", "Emma's cousin"], 0),
    mc("Who is the girl with long, blond hair?", ["Emma", "Emma's cousin", "Emma's aunt"], 0),
    mc(
      "What housework does Kenji say yes to?",
      [
        "taking out the rubbish and doing the dishes",
        "cleaning the kitchen and the bathroom",
        "vacuuming the living room",
      ],
      0,
    ),
  ],
});
