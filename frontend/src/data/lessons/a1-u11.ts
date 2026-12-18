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

const ARTICLE =
  "Five steps to a healthy day\n1. Start with a good breakfast. It gives you energy for the morning.\n2. Walk or take the stairs, not the lift. It's good for your heart.\n3. Stand up and stretch every hour when you work at a computer.\n4. Drink six to eight glasses of water a day.\n5. Put your phone away an hour before bed. Screens are bad for your sleep.";

export const lessons: Lesson[] = [
  lesson({
    id: "a1-feelings",
    level: "a1",
    unitId: "a1-u11",
    title: "How do you feel?",
    minutes: 8,
    skill: "vocabulary",
    icon: "Laugh",
    grammarTopic: "adjectives",
    objectives: [
      "Name feelings: angry, worried, nervous",
      "Ask how someone feels",
      "Use bored and boring, excited and exciting",
    ],
    canDo: "Say how you feel and ask how others feel",
    cards: [
      {
        explain: [
          "Ask: **How do you feel?** or **How are you feeling?** — *I **feel** great!* · *I'm a bit tired.*",
          "Feelings: happy, sad, **angry**, **worried** (you think about bad things), **nervous** (before an exam), **scared** (afraid), **surprised**, **excited** (before something good) and **bored**.",
        ],
        examples: [
          { en: "I'm worried about my mum. She's ill." },
          { en: "I'm so excited! We're going to Paris tomorrow." },
        ],
        ask: [
          match(
            [
              ["😠", "angry"],
              ["😨", "scared"],
              ["😲", "surprised"],
              ["🥱", "bored"],
            ],
            "Match the face to the feeling.",
          ),
          mc("You have a big exam tomorrow. You feel …", ["nervous", "bored", "angry"], 0),
          blank("I'm ___ about my mum. She's in hospital.", "worried"),
        ],
      },
      {
        explain:
          "**-ed** words say how you feel. **-ing** words describe the thing: *The film is **boring**, so I'm **bored**.* · *The trip is **exciting**. I'm **excited**!*",
        examples: [{ en: "This game is boring. I'm bored!" }],
        ask: [
          mc("The film is very long and nothing happens. I'm ___.", ["bored", "boring"], 0),
          spot("I'm very exciting about the party!", "exciting", "excited", "Use -ed for how you feel: I'm excited."),
          translate(
            {
              hi: "मुझे थोड़ी घबराहट हो रही है।",
              bn: "আমার একটু নার্ভাস লাগছে।",
              es: "Me siento un poco nervioso.",
              fr: "Je me sens un peu nerveux.",
              pt: "Estou me sentindo um pouco nervoso.",
              ar: "أشعر ببعض التوتر.",
              zh: "我有点紧张。",
            },
            "Say that you feel a bit nervous.",
            [
              "i feel a bit nervous",
              "i'm a bit nervous",
              "i feel a little nervous",
              "i'm a little nervous",
              "i'm feeling a bit nervous",
              "i'm feeling a little nervous",
            ],
          ),
        ],
      },
    ],
    review: [
      "How do you feel? — I feel great. / I'm a bit tired.",
      "angry · worried · nervous · scared · surprised · excited · bored",
      "-ed for how you feel (bored) · -ing for the thing (boring)",
    ],
    vocab: ["feel", "angry", "worried", "nervous", "scared", "surprised", "excited", "bored"],
  }),
  lesson({
    id: "a1-body-more",
    level: "a1",
    unitId: "a1-u11",
    title: "More about the body",
    minutes: 7,
    skill: "vocabulary",
    icon: "Bone",
    objectives: ["Name more parts of the body", "Say what hurts: My knee hurts", "Use my, your and her with the body"],
    canDo: "Name more parts of the body and say what hurts",
    cards: [
      {
        explain: [
          "Your head: your **face** (eyes, nose and mouth), and your **throat** inside your **neck**.",
          "Your body: **shoulders**, arms, hands and **fingers**; your **stomach**; legs, **knees**, feet and **toes**.",
        ],
        examples: [{ en: "I have ten fingers and ten toes." }],
        ask: [
          match(
            [
              ["finger", "part of your hand"],
              ["toe", "part of your foot"],
              ["knee", "in the middle of your leg"],
              ["neck", "between your head and your shoulders"],
            ],
            "Match the word to its meaning.",
          ),
          recall("The front of your head, with your eyes, nose and mouth", ["face", "your face", "a face"]),
          mc("When you eat, food goes down your …", ["throat", "knee", "shoulder"], 0),
        ],
      },
      {
        explain:
          "Say what hurts with **my**: *My knee **hurts**.* · *My shoulders **hurt**.* In English we use **my, your, his** and **her** with the body: *She's washing **her** face.*",
        examples: [{ en: "I can't play football today. My knee hurts." }],
        ask: [
          blank("My stomach ___. — Oh no! Sit down.", "hurts"),
          blank("My feet ___ after the long walk.", "hurt"),
          fix(
            "The head hurts me.",
            ["My head hurts.", "I have a headache.", "I've got a headache."],
            "Say: My head hurts.",
          ),
          translate(
            {
              hi: "मेरे कंधे में दर्द है।",
              bn: "আমার কাঁধে ব্যথা।",
              es: "Me duele el hombro.",
              fr: "J’ai mal à l’épaule.",
              pt: "Meu ombro está doendo.",
              ar: "كتفي يؤلمني.",
              zh: "我的肩膀疼。",
            },
            "Say that your shoulder hurts.",
            ["my shoulder hurts", "my shoulder is hurting", "i have a pain in my shoulder"],
          ),
        ],
      },
    ],
    review: [
      "face · neck · throat · shoulder · finger · stomach · knee · toe",
      "My knee hurts. · My feet hurt.",
      "my / your / his / her + body: She's washing her face.",
    ],
    vocab: ["face", "neck", "throat", "shoulder", "finger", "stomach", "knee", "toe"],
  }),
  lesson({
    id: "a1-illness",
    level: "a1",
    unitId: "a1-u11",
    title: "I've got a cold",
    minutes: 8,
    skill: "vocabulary",
    icon: "Thermometer",
    objectives: ["Name common illnesses", "Say what's wrong: I've got a cough", "Use headache, sore and feel sick"],
    canDo: "Say what's wrong when you're ill",
    cards: [
      {
        explain: [
          "Common illnesses: a **cold** (your nose runs), **flu** (like a bad cold, with a high **temperature**) and a **cough**.",
          "Say what's wrong with **have got** or **have**: *I've got a cold.* · *She has a cough.* · *I have a temperature.*",
        ],
        examples: [{ en: "I've got a cold, so I'm staying at home today." }, { en: "He has flu. He's in bed." }],
        ask: [
          match(
            [
              ["a cold", "your nose runs"],
              ["flu", "like a bad cold, with a high temperature"],
              ["a cough", "air comes out of your throat with a noise"],
            ],
            "Match the illness to what happens.",
          ),
          blank("I've ___ a cold.", "got"),
        ],
      },
      {
        explain: [
          "**-ache** is a pain that goes on: a **headache**, a **stomach ache**, toothache, backache.",
          "**Sore** means it hurts: *a **sore** throat, sore eyes*. **I feel sick** means you think food is going to come up from your stomach. (In the US, *sick* also means *ill*.)",
        ],
        examples: [{ en: "I have a headache and a sore throat." }, { en: "I feel sick. I don't want any dinner." }],
        ask: [
          mc("My head hurts. I have a …", ["headache", "stomach ache", "sore throat"], 0),
          recall("A pain in your stomach", ["stomach ache", "a stomach ache", "stomachache", "a stomachache"]),
          order("I've got a sore throat ."),
          translate(
            {
              hi: "मेरे सिर में दर्द है।",
              bn: "আমার মাথাব্যথা করছে।",
              es: "Me duele la cabeza.",
              fr: "J’ai mal à la tête.",
              pt: "Estou com dor de cabeça.",
              ar: "عندي صداع.",
              zh: "我头疼。",
            },
            "Say that you have a headache.",
            ["i have a headache", "i've got a headache", "my head hurts"],
          ),
        ],
      },
    ],
    review: [
      "a cold · flu · a cough · a temperature",
      "I've got … / I have … · a headache · a stomach ache · a sore throat",
      "I feel sick.",
    ],
    vocab: ["cold-illness", "flu", "cough", "temperature", "headache", "stomach-ache", "sore", "sick"],
  }),
  lesson({
    id: "a1-doctor",
    level: "a1",
    unitId: "a1-u11",
    title: "At the doctor's",
    minutes: 9,
    skill: "conversation",
    icon: "Stethoscope",
    grammarTopic: "modal-verbs",
    objectives: ["Make an appointment", "Tell the doctor what's wrong", "Understand advice with should"],
    canDo: "Tell a doctor what's wrong and understand the advice",
    cards: [
      {
        explain: [
          "Make an **appointment**: *Can I make an appointment with the doctor, please?* — *Is three o'clock OK?*",
          "The doctor asks the **patient**: **What's the matter?** (= What's wrong?) · **Do you have a temperature?** · **Does it hurt here?**",
        ],
        examples: [{ en: "What's the matter? — I have a sore throat and a cough." }],
        ask: [
          order("Can I make an appointment , please ?"),
          mc("What's the matter?", ["My back hurts.", "It's three o'clock.", "I'm a nurse."], 0),
          blank("A ___ is a person who sees a doctor.", "patient"),
        ],
      },
      {
        explain: [
          "The doctor gives **advice** with **should** + base verb: *You **should rest**. You **should** drink a lot of water. You **shouldn't** go to work.*",
          "At the end, people say: *Feel **better** soon!*",
        ],
        examples: [{ en: "You should stay in bed for two days." }, { en: "Thank you, doctor. — Feel better soon!" }],
        ask: [
          mc("You have a bad cold. You ___ stay at home.", ["should", "shouldn't"], 0),
          fix("You should to rest.", "You should rest.", "should + base verb, with no to."),
          reading(
            "Dr Patel's advice\nRest at home for three days.\nDrink a lot of water.\nTake the medicine twice a day.\nDon't go to work before Friday.",
            "What should the patient drink?",
            ["a lot of water", "a lot of coffee", "only juice"],
            0,
            undefined,
            "Advice",
          ),
          translate(
            {
              hi: "आपको आराम करना चाहिए।",
              bn: "আপনার বিশ্রাম নেওয়া উচিত।",
              es: "Deberías descansar.",
              fr: "Tu devrais te reposer.",
              pt: "Você deveria descansar.",
              ar: "يجب أن ترتاح.",
              zh: "你应该休息。",
            },
            "Tell someone that they should rest.",
            ["you should rest", "you should have a rest", "you should get some rest"],
          ),
        ],
      },
    ],
    review: [
      "Can I make an appointment? · the doctor · the patient",
      "What's the matter? · Do you have a temperature?",
      "You should rest. · You shouldn't go to work. · Feel better soon!",
    ],
    vocab: ["appointment", "patient", "matter", "advice", "should", "rest", "better"],
  }),
  lesson({
    id: "a1-pharmacy",
    level: "a1",
    unitId: "a1-u11",
    title: "At the pharmacy",
    minutes: 8,
    skill: "conversation",
    icon: "Pill",
    objectives: [
      "Ask for something for an illness",
      "Understand how to take medicine",
      "Use once, twice and three times a day",
    ],
    canDo: "Buy medicine and understand how to take it",
    cards: [
      {
        explain: [
          "At the pharmacy, ask: *Can I have something for a cough, please?* · *Do you have anything for a headache?*",
          "**Medicine**: **pills** (also *tablets*), **cream** for your skin, and a **plaster** for a small cut (US: *Band-Aid*).",
        ],
        examples: [{ en: "Do you have anything for a sore throat? — Yes, try these." }],
        ask: [
          mc("You cut your finger. You need a …", ["plaster", "pill", "cream"], 0),
          blank("Can I have something ___ a headache, please?", "for"),
          recall("💊 A small piece of medicine that you swallow", ["pill", "a pill", "tablet", "a tablet"]),
        ],
      },
      {
        explain: [
          "How often? **once** a day (1×), **twice** a day (2×), three times a day (3×).",
          "When? **before** meals, **after** meals, before bed: *Take two pills twice a day, after meals.*",
        ],
        examples: [{ en: "Take one pill three times a day, after meals." }],
        ask: [
          mc("Take it twice a day. That's …", ["two times a day", "one time a day", "every two days"], 0),
          reading(
            "Cough medicine\nAdults: 10 ml twice a day, after breakfast and after dinner.\nChildren under 12: ask a doctor.",
            "When should an adult take the medicine?",
            ["after breakfast and after dinner", "before bed", "once a week"],
            0,
            undefined,
            "Medicine",
          ),
          translate(
            {
              hi: "दिन में दो बार एक गोली लें।",
              bn: "দিনে দুবার একটা করে বড়ি খান।",
              es: "Tome una pastilla dos veces al día.",
              fr: "Prenez un comprimé deux fois par jour.",
              pt: "Tome um comprimido duas vezes por dia.",
              ar: "خذ حبة واحدة مرتين في اليوم.",
              zh: "每天吃两次，每次一片。",
            },
            "Tell someone to take one pill twice a day.",
            [
              "take one pill twice a day",
              "take a pill twice a day",
              "take one tablet twice a day",
              "take a tablet twice a day",
            ],
          ),
        ],
      },
    ],
    review: [
      "Can I have something for …? · Do you have anything for …?",
      "medicine · a pill · cream · a plaster",
      "once / twice / three times a day · before / after meals",
    ],
    vocab: ["medicine", "pill", "cream", "plaster", "once", "twice", "before", "after"],
  }),
  lesson({
    id: "a1-healthy",
    level: "a1",
    unitId: "a1-u11",
    title: "Healthy habits",
    minutes: 8,
    skill: "vocabulary",
    icon: "Dumbbell",
    grammarTopic: "nouns",
    objectives: [
      "Talk about healthy and unhealthy habits",
      "Use too much, too many and enough",
      "Say what you should do",
    ],
    canDo: "Talk about healthy and unhealthy habits",
    cards: [
      {
        explain: [
          "**Healthy** habits: eat fruit and vegetables, do **exercise**, drink water and sleep eight hours. You are **fit** when you do a lot of exercise.",
          "**Unhealthy** habits: eat a lot of **fast food**, **smoke**, sit all day. A **habit** is something you do often.",
        ],
        examples: [
          { en: "I walk to work every day. It's a good habit." },
          { en: "My grandfather is eighty, but he's very fit." },
        ],
        ask: [
          mc("Which one is a healthy habit?", ["doing exercise every day", "eating fast food every day", "smoking"], 0),
          match(
            [
              ["healthy", "good for you"],
              ["fit", "strong because you do exercise"],
              ["habit", "something you do often"],
              ["fast food", "burgers and chips"],
            ],
            "Match the word to its meaning.",
          ),
          blank("I go running three times a week. I'm very ___.", ["fit", "healthy"]),
        ],
      },
      {
        explain: [
          "**too much** + uncountable: *too much sugar*. **too many** + plural: *too many biscuits*. (= more than is good for you)",
          "**enough** = as much as you need: *Do you get **enough** sleep? I don't drink **enough** water.*",
        ],
        examples: [{ en: "You eat too much sugar, and you don't do enough exercise!" }],
        ask: [
          mc("I drink ___ coffee. Six cups a day!", ["too much", "too many", "enough"], 0),
          mc("You eat ___ biscuits!", ["too many", "too much"], 0),
          blank("I sleep for five hours. That isn't ___ sleep.", "enough"),
          translate(
            {
              hi: "मैं पर्याप्त व्यायाम नहीं करता।",
              bn: "আমি যথেষ্ট ব্যায়াম করি না।",
              es: "No hago suficiente ejercicio.",
              fr: "Je ne fais pas assez d’exercice.",
              pt: "Eu não faço exercício suficiente.",
              ar: "لا أمارس ما يكفي من الرياضة.",
              zh: "我锻炼得不够。",
            },
            "Say that you don't do enough exercise.",
            ["i don't do enough exercise", "i don't get enough exercise", "i don't exercise enough"],
          ),
        ],
      },
    ],
    review: [
      "healthy · unhealthy · exercise · fit · a habit",
      "fast food · smoke",
      "too much sugar · too many biscuits · enough sleep",
    ],
    vocab: ["healthy", "unhealthy", "exercise", "fit", "smoke", "fast-food", "enough", "habit"],
  }),
  lesson({
    id: "a1-emergency",
    level: "a1",
    unitId: "a1-u11",
    title: "In an emergency",
    minutes: 8,
    skill: "conversation",
    icon: "Siren",
    objectives: [
      "Ask for help fast",
      "Call for an ambulance and say where you are",
      "Understand warnings: Be careful!",
    ],
    canDo: "Ask for help in an emergency",
    cards: [
      {
        explain: [
          "In an **emergency**, call the emergency number: 999 or 112 in the UK, 911 in the US. Say what you need: *An **ambulance**, please!* · *The **police**, please!* · *There's a **fire**!*",
          "Shout for help: **Help!** · **Call an ambulance!** · **Come quickly!**",
        ],
        examples: [{ en: "There's an accident on King Street. Please come quickly!" }],
        ask: [
          match(
            [
              ["🚑", "an ambulance"],
              ["🚓", "the police"],
              ["🔥", "a fire"],
              ["🚗💥", "an accident"],
            ],
            "Match the picture to the words.",
          ),
          mc("A man is very ill in the street. You call …", ["an ambulance", "a taxi", "a restaurant"], 0),
          order("Please come quickly !"),
        ],
      },
      {
        explain: [
          "Say where you are and what happened: *I'm on Bridge Street, near the station. A woman is hurt. She can't move her leg.*",
          "Warnings: **Be careful!** · **Stop!** · **Don't touch it!** It's **dangerous**.",
        ],
        examples: [{ en: "Be careful! This road is dangerous." }],
        ask: [
          blank("Be ___! The road is very busy.", "careful"),
          mc(
            "Where are you?",
            ["On Bridge Street, near the station.", "An ambulance, please.", "Yes, I'm careful."],
            0,
          ),
          translate(
            {
              hi: "जल्दी से एम्बुलेंस बुलाओ!",
              bn: "তাড়াতাড়ি অ্যাম্বুলেন্স ডাকো!",
              es: "¡Llama a una ambulancia, rápido!",
              fr: "Appelle une ambulance, vite !",
              pt: "Chame uma ambulância, rápido!",
              ar: "اتصل بالإسعاف بسرعة!",
              zh: "快叫救护车！",
            },
            "Tell someone to call an ambulance quickly.",
            [
              "call an ambulance quickly",
              "quickly call an ambulance",
              "call an ambulance quick",
              "call an ambulance now",
            ],
          ),
        ],
      },
    ],
    review: [
      "an emergency · an ambulance · the police · a fire · an accident",
      "Help! · Call an ambulance! · Come quickly!",
      "Be careful! It's dangerous.",
    ],
    vocab: ["emergency", "ambulance", "accident", "fire", "police", "careful", "dangerous", "quickly"],
  }),
  lesson({
    id: "a1-healthy-day",
    level: "a1",
    unitId: "a1-u11",
    title: "A healthy day",
    minutes: 9,
    skill: "reading",
    icon: "HeartPulse",
    objectives: [
      "Read a short article about health",
      "Find the main idea and the details",
      "Say what you do to stay healthy",
    ],
    canDo: "Read simple health advice and say what you do to stay well",
    cards: [
      {
        explain:
          "Words for a healthy **body**: your **heart** (inside you, it sends blood round your body), **strong** (with a lot of power), **energy** (the power to do things), **stretch** (make your arms and legs long), and a **screen** (on a phone, a computer or a TV).",
        examples: [{ en: "Swimming is good for your heart." }, { en: "I have a lot of energy in the morning." }],
        ask: [
          match(
            [
              ["heart", "sends blood round your body"],
              ["strong", "with a lot of power"],
              ["energy", "the power to do things"],
              ["screen", "the glass front of a phone or a TV"],
            ],
            "Match the word to its meaning.",
          ),
          mc("You sit at a computer for three hours. You should stand up and …", ["stretch", "smoke", "sleep"], 0),
        ],
      },
      {
        explain: "Now read the article. First read for the main idea, then read again for the details.",
        ask: [
          reading(
            ARTICLE,
            "What is the article about?",
            ["easy ways to be healthy every day", "how to cook breakfast", "why phones are bad"],
            0,
            undefined,
            "Five steps to a healthy day",
          ),
          reading(
            ARTICLE,
            "Why should you take the stairs?",
            ["It's good for your heart.", "The lift is out of order.", "It's quicker."],
            0,
            undefined,
            "Five steps to a healthy day",
          ),
          reading(
            ARTICLE,
            "What should you do an hour before bed?",
            ["put your phone away", "drink a coffee", "do some exercise"],
            0,
            undefined,
            "Five steps to a healthy day",
          ),
          write(
            "What do you do to stay healthy? Write 2–3 sentences.",
            15,
            "I walk to work every day and I drink a lot of water. I don't eat much fast food, but I don't sleep enough.",
          ),
        ],
      },
    ],
    review: [
      "body · heart · strong · energy · stretch · screen",
      "Read once for the main idea, then for details.",
      "To stay healthy, I …",
    ],
    vocab: ["body", "heart", "strong", "energy", "stretch", "screen"],
  }),
];

export const story = unitStory({
  unitId: "a1-u11",
  title: "Flu before the exam",
  text: [
    "It's Monday morning. Mia has an important English exam on Friday, but today she doesn't feel well. She has a headache, a sore throat and a temperature.",
    "Mum: What's the matter, Mia? You don't look well.",
    "Mia: I feel ill, Mum. And I'm worried about my exam.",
    "Mum calls the doctor and makes an appointment for ten o'clock.",
    "Doctor: Hmm. It isn't a cold. You have flu.",
    "Mia: Can I go to school?",
    "Doctor: No, you can't. You should stay in bed for three or four days and drink a lot of water. Take this medicine twice a day, after breakfast and after dinner.",
    "At the pharmacy, Mum buys the medicine and some orange juice.",
    "Mia stays in bed. She sleeps a lot and reads her English book. On Thursday she feels much better.",
    "On Friday she goes to school. She's a bit nervous, but she isn't ill now.",
    "A week later, the teacher gives back the exams. Mia passes with 92%! She's very happy, and very healthy.",
  ],
  questions: [
    mc(
      "What's wrong with Mia on Monday?",
      ["She has a headache, a sore throat and a temperature.", "Her knee hurts.", "She has a stomach ache."],
      0,
    ),
    mc("Why is Mia worried?", ["She has an exam on Friday.", "Her mum is ill.", "She can't find the doctor."], 0),
    mc("What does the doctor say Mia has?", ["flu", "a cold", "a cough"], 0),
    mc("How often should Mia take the medicine?", ["twice a day", "once a day", "three times a day"], 0),
    mc("When does Mia feel much better?", ["on Thursday", "on Tuesday", "on Saturday"], 0),
    mc("What happens in the exam?", ["Mia passes.", "Mia doesn't go.", "Mia feels ill again."], 0),
  ],
});
