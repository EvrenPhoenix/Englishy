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
} from "../lesson-kit.ts";
import type { Lesson } from "../types";

export const lessons: Lesson[] = [
  lesson({
    id: "a1-meals",
    level: "a1",
    unitId: "a1-u7",
    title: "Breakfast, lunch and dinner",
    minutes: 8,
    skill: "vocabulary",
    icon: "Salad",
    objectives: [
      "Name more food: vegetables, meat, pasta and soup",
      "Use have for meals: have breakfast",
      "Say what you eat for each meal",
    ],
    canDo: "Say what you eat for breakfast, lunch and dinner",
    cards: [
      {
        explain: [
          "**Vegetables**: **potatoes**, **tomatoes**, **carrots** and **onions**. Fruit: **bananas**, apples and oranges.",
          "More food: **meat** (like chicken), fish, **cheese**, **pasta**, rice, bread and **soup**.",
        ],
        examples: [
          { en: "I love potatoes, but I don't like onions." },
          { en: "Is there meat in this soup? — No, only vegetables." },
        ],
        ask: [
          match(
            [
              ["🥔", "potato"],
              ["🍅", "tomato"],
              ["🥕", "carrot"],
              ["🧅", "onion"],
            ],
            "Match the picture to the word.",
          ),
          recall("🧀 A yellow or white food made from milk", "cheese"),
          mc("Which one is NOT a vegetable?", ["cheese", "carrot", "onion"], 0),
        ],
      },
      {
        explain: [
          "Use **have** for meals: **have breakfast**, **have lunch**, **have dinner**, with no *a* or *the*: *I have breakfast at seven.*",
          "Say what you eat: **For breakfast I have** bread and a banana. **For lunch I usually have** soup. **We have** pasta **for dinner**.",
        ],
        examples: [
          { en: "What do you have for breakfast? — Usually bread and tea." },
          { en: "We have dinner at eight." },
        ],
        ask: [
          blank("I ___ lunch at one o'clock.", ["have", "eat"]),
          mc("What do you have ___ dinner?", ["for", "at", "in"], 0),
          fix(
            "I have a breakfast at seven.",
            "I have breakfast at seven.",
            "No a or the before meals: have breakfast.",
          ),
          translate(
            {
              hi: "मैं दोपहर के खाने में सूप लेता हूँ।",
              bn: "আমি দুপুরের খাবারে স্যুপ খাই।",
              es: "Como sopa en el almuerzo.",
              fr: "Je mange de la soupe le midi.",
              pt: "Eu como sopa no almoço.",
              ar: "آكل الحساء على الغداء.",
              zh: "我午饭喝汤。",
            },
            "Say that you have soup for lunch.",
            [
              "i have soup for lunch",
              "i eat soup for lunch",
              "for lunch i have soup",
              "for lunch i eat soup",
              "i have soup at lunch",
              "i have soup at lunchtime",
            ],
          ),
        ],
      },
    ],
    review: [
      "vegetables: potatoes, tomatoes, carrots, onions · meat · cheese · pasta · soup",
      "have breakfast / lunch / dinner (no a or the)",
      "For breakfast I have … · We have pasta for dinner.",
    ],
    vocab: ["vegetables", "meat", "potato", "tomato", "carrot", "onion", "cheese", "pasta", "soup", "banana"],
  }),
  lesson({
    id: "a1-some-any",
    level: "a1",
    unitId: "a1-u7",
    title: "Some and any",
    minutes: 8,
    skill: "grammar",
    icon: "Refrigerator",
    grammarTopic: "nouns",
    objectives: [
      "Know countable and uncountable food",
      "Use some in positive sentences",
      "Use any in questions and negatives",
    ],
    canDo: "Say what food there is and isn't at home",
    cards: [
      {
        explain: [
          "You can count some food: *an egg, two eggs, three bananas*. These nouns are **countable**.",
          "You can't count some food: **milk, water, rice, bread, cheese, sugar, salt, butter, oil**. These nouns are **uncountable**: no *a* and no plural. Say *some bread*, not *a bread*.",
        ],
        examples: [{ en: "There are six eggs and some milk in the fridge." }],
        ask: [
          mc("Which one is uncountable?", ["sugar", "banana", "egg"], 0),
          spot("I'd like a bread and some cheese.", "a", "some", "Bread is uncountable: some bread."),
        ],
      },
      {
        explain: [
          "Use **some** in positive sentences, with plurals and uncountable nouns: *There are **some** tomatoes. There's **some** butter.*",
          "Use **any** in negatives and questions: *There isn't **any** salt. Are there **any** onions? Is there **any** oil?*",
        ],
        examples: [
          { en: "There's some cheese, but there isn't any bread." },
          { en: "Are there any carrots? — Yes, there are some in the fridge." },
        ],
        ask: [
          blank("There's ___ milk in the fridge.", "some"),
          blank("Is there ___ sugar?", "any"),
          mc("We don't have ___ onions.", ["any", "some", "a"], 0),
          order("Are there any tomatoes ?"),
        ],
      },
      {
        explain:
          "Offers and requests use **some**, not *any*: *Would you like **some** tea? Can I have **some** water, please?*",
        examples: [{ en: "Would you like some cake? — Yes, please!" }],
        ask: [
          mc("Would you like ___ coffee?", ["some", "any"], 0, "It's an offer, so use some."),
          translate(
            {
              hi: "दूध नहीं है।",
              bn: "কোনো দুধ নেই।",
              es: "No hay leche.",
              fr: "Il n’y a pas de lait.",
              pt: "Não tem leite.",
              ar: "لا يوجد حليب.",
              zh: "没有牛奶。",
            },
            "Say that there isn't any milk.",
            [
              "there isn't any milk",
              "there is no milk",
              "we don't have any milk",
              "we haven't got any milk",
              "we have no milk",
            ],
          ),
        ],
      },
    ],
    review: [
      "countable: an egg, two eggs · uncountable: milk, rice, bread, sugar (no a, no plural)",
      "some: There's some butter. · any: Is there any salt? There isn't any oil.",
      "Offers and requests use some: Would you like some tea?",
    ],
    vocab: ["fridge", "some", "any", "sugar", "salt", "butter", "oil"],
  }),
  lesson({
    id: "a1-like-food",
    level: "a1",
    unitId: "a1-u7",
    title: "Food I love",
    minutes: 8,
    skill: "conversation",
    icon: "IceCreamCone",
    objectives: [
      "Say what food you like and don't like",
      "Talk about your favourite food",
      "Describe taste: sweet, spicy, delicious",
    ],
    canDo: "Say what food you like and don't like",
    cards: [
      {
        explain: [
          "From love to hate: **I love** chocolate. **I really like** cake. **I like** pasta. **I don't like** onions. **I hate** spicy food.",
          "Ask: **Do you like ice cream?** — **Yes, I do.** / **No, I don't.** **What's your favourite food?** — **My favourite food is** pizza. (US: *favorite*)",
        ],
        examples: [
          { en: "Do you like spicy food? — Yes, I love it!" },
          { en: "What's your favourite fruit? — Bananas." },
        ],
        ask: [
          mc("Do you like chocolate? — Yes, I ___.", ["do", "like", "am"], 0),
          order("What's your favourite food ?"),
          blank("My ___ ice cream is chocolate. I love it!", ["favourite", "favorite"]),
        ],
      },
      {
        explain: [
          "Taste: **sweet** (like sugar and cake), **spicy** (hot, with chilli). **Delicious** means very, very good to eat!",
          "A **vegetarian** doesn't eat meat or fish: *I'm vegetarian. Is there any meat in this?*",
        ],
        examples: [{ en: "This soup is delicious!" }, { en: "I'm vegetarian, so I don't eat chicken." }],
        ask: [
          match(
            [
              ["sweet", "like sugar"],
              ["spicy", "hot, with chilli"],
              ["delicious", "very good to eat"],
              ["vegetarian", "doesn't eat meat or fish"],
            ],
            "Match the word to its meaning.",
          ),
          mc(
            "Anna is vegetarian. What can she eat?",
            ["cheese and tomato pasta", "chicken soup", "fish and potatoes"],
            0,
          ),
          translate(
            {
              hi: "मुझे तीखा खाना पसंद नहीं है।",
              bn: "আমি ঝাল খাবার পছন্দ করি না।",
              es: "No me gusta la comida picante.",
              fr: "Je n’aime pas les plats épicés.",
              pt: "Eu não gosto de comida apimentada.",
              ar: "لا أحب الطعام الحار.",
              zh: "我不喜欢吃辣的。",
            },
            "Say that you don't like spicy food.",
            ["i don't like spicy food", "i don't really like spicy food", "i hate spicy food"],
          ),
        ],
      },
    ],
    review: [
      "I love … · I really like … · I like … · I don't like … · I hate …",
      "Do you like …? — Yes, I do. / No, I don't. · My favourite food is …",
      "sweet · spicy · delicious · I'm vegetarian.",
    ],
    vocab: ["favourite", "delicious", "sweet", "spicy", "chocolate", "cake", "ice-cream", "vegetarian"],
  }),
  lesson({
    id: "a1-cafe",
    level: "a1",
    unitId: "a1-u7",
    title: "At the café",
    minutes: 9,
    skill: "conversation",
    icon: "Coffee",
    objectives: ["Order with I'd like and Can I have", "Understand what the waiter asks", "Ask for the bill"],
    canDo: "Order food and drink in a café",
    cards: [
      {
        explain: [
          "Look at the **menu** and **order**: **I'd like** a cheese **sandwich**, please. **Can I have** a green **salad**, please? (*I'd like* = *I would like*.)",
          "**I want …** is OK with friends, but to a **waiter** in a **café**, **I'd like …** and **Can I have …?** are more polite.",
        ],
        examples: [
          { en: "Can I see the menu, please?" },
          { en: "I'd like a tomato soup and a glass of water, please." },
        ],
        ask: [
          mc(
            "Which one is the most polite?",
            ["I'd like a coffee, please.", "I want a coffee.", "Give me a coffee."],
            0,
          ),
          order("I'd like a cheese sandwich , please ."),
          blank("Can I ___ a green salad, please?", "have"),
        ],
      },
      {
        explain: [
          "The waiter asks: **Are you ready to order?** · **What would you like?** · **Anything else?** · **Eat in or take away?** (US: *For here or to go?*)",
          "You answer: **Yes, a coffee, please.** · **No, that's all, thanks.** · **Eat in, please.**",
        ],
        examples: [
          { en: "Anything else? — No, that's all, thank you." },
          { en: "Eat in or take away? — Take away, please." },
        ],
        ask: [
          match(
            [
              ["Are you ready to order?", "Yes, I'd like the soup."],
              ["Anything else?", "No, that's all, thanks."],
              ["Eat in or take away?", "Eat in, please."],
            ],
            "Match the question to the answer.",
          ),
          mc(
            'The waiter asks: "Anything else?" You don\'t want more. You say:',
            ["No, that's all, thanks.", "Yes, I would.", "Take away, please."],
            0,
          ),
        ],
      },
      {
        explain: "At the end, ask for the **bill** (US: *check*): **Could we have the bill, please?**",
        examples: [{ en: "Excuse me! Could we have the bill, please?" }],
        ask: [
          reading(
            "Café Rosa · Menu\nTomato soup £4.50\nCheese sandwich £5\nGreen salad £6\nCoffee £2.50 · Tea £2\nChocolate cake £3.50",
            "Tom has a cheese sandwich and a coffee. How much is it?",
            ["£7.50", "£8", "£5"],
            0,
            undefined,
            "Menu",
          ),
          recall("🧾 The paper that says how much you pay in a café", ["bill", "the bill", "check", "the check"]),
          translate(
            {
              hi: "क्या हमें बिल मिल सकता है, कृपया?",
              bn: "আমাদের বিলটা দেবেন, প্লিজ?",
              es: "¿Nos trae la cuenta, por favor?",
              fr: "L’addition, s’il vous plaît.",
              pt: "A conta, por favor.",
              ar: "الفاتورة من فضلك.",
              zh: "请给我们账单，好吗？",
            },
            "Ask for the bill politely.",
            [
              "could we have the bill please",
              "can we have the bill please",
              "could i have the bill please",
              "can i have the bill please",
              "the bill please",
              "could we have the check please",
              "can we have the check please",
              "could i have the check please",
              "can i have the check please",
            ],
          ),
        ],
      },
    ],
    review: [
      "I'd like …, please. · Can I have …, please?",
      "Are you ready to order? · Anything else? · Eat in or take away?",
      "Could we have the bill, please?",
    ],
    vocab: ["cafe", "menu", "order", "would-like", "want", "sandwich", "salad", "waiter", "bill"],
  }),
  lesson({
    id: "a1-quantities",
    level: "a1",
    unitId: "a1-u7",
    title: "A kilo of apples",
    minutes: 8,
    skill: "vocabulary",
    icon: "Scale",
    grammarTopic: "nouns",
    objectives: [
      "Name containers: a bottle, a packet, a tin, a jar",
      "Ask for amounts: a kilo, a litre, a slice",
      "Use a … of … with food",
    ],
    canDo: "Ask for the amount of food you want",
    cards: [
      {
        explain:
          "To count uncountable food, use **a … of …**: *a bottle of water, a **packet** of rice, a **tin** of tomatoes* (US: *a can*), *a **jar** of honey, a **glass** of milk, a cup of tea*.",
        examples: [
          { en: "Can I have a glass of water, please?" },
          { en: "We need a packet of pasta and a tin of tomatoes." },
        ],
        ask: [
          match(
            [
              ["🥫", "a tin"],
              ["🍯", "a jar"],
              ["🥛", "a glass"],
              ["🍾", "a bottle"],
            ],
            "Match the picture to the word.",
          ),
          mc("Can I have a ___ of milk, please?", ["glass", "slice", "kilo"], 0),
        ],
      },
      {
        explain: [
          "Amounts: **a kilo** of apples (1,000 grams), **half a kilo** of cheese, **a litre** of milk (US: *liter*).",
          "**A slice** is thin and flat: *a slice of bread, a slice of cake*. **A piece** is a part of something: *a piece of chocolate*.",
        ],
        examples: [
          { en: "A kilo of potatoes and half a kilo of onions, please." },
          { en: "Would you like a piece of cake?" },
        ],
        ask: [
          blank("Two ___ of milk, please. (2 l)", ["litres", "liters"]),
          mc("a ___ of bread", ["slice", "bottle", "litre"], 0),
          spot("I'd like two kilo of bananas.", "kilo", "kilos", "Two kilos: kilo is countable."),
          translate(
            {
              hi: "एक किलो टमाटर, कृपया।",
              bn: "এক কেজি টমেটো দিন, প্লিজ।",
              es: "Un kilo de tomates, por favor.",
              fr: "Un kilo de tomates, s’il vous plaît.",
              pt: "Um quilo de tomates, por favor.",
              ar: "كيلو طماطم من فضلك.",
              zh: "请给我一公斤西红柿。",
            },
            "Ask for a kilo of tomatoes.",
            [
              "a kilo of tomatoes please",
              "one kilo of tomatoes please",
              "can i have a kilo of tomatoes please",
              "could i have a kilo of tomatoes please",
              "i'd like a kilo of tomatoes please",
              "i would like a kilo of tomatoes please",
            ],
          ),
        ],
      },
    ],
    review: [
      "a bottle / a packet / a tin / a jar / a glass of …",
      "a kilo · half a kilo · a litre",
      "a slice of bread · a piece of chocolate",
    ],
    vocab: ["packet", "tin", "jar", "glass", "kilo", "litre", "slice", "piece"],
  }),
  {
    id: "a1-shopping",
    canDo: "Ask about sizes and prices in a shop",
    cards: [
      { explain: [0], examples: [0], ask: [0] },
      { explain: [1, 2], examples: [1], ask: [1, 2, 3, 4] },
      { explain: [3], examples: [2], ask: [5, 6] },
    ],
    vocab: ["look-for", "size", "medium", "large", "try-on", "present", "card"],
    level: "a1",
    unitId: "a1-u7",
    title: "Shopping",
    minutes: 9,
    skill: "conversation",
    icon: "ShoppingBag",
    objectives: ["Ask for things in a shop", "Ask about prices and sizes", "Use how much and how many"],
    explanation: [
      "Shop assistant: **Can I help you?** You: **Yes, I'm looking for a jacket.** / **No thanks, I'm just looking.**",
      "Prices: **How much is this shirt?** (one) · **How much are these shoes?** (more than one). Answer: **It's £20.** / **They're $45.**",
      "**How much** for uncountable things (*How much water?*). **How many** for countable things (*How many apples?*).",
      "Other phrases: **Can I try it on?** · **Do you have this in a medium / in blue?** · **I'll take it.** · **Can I pay by card?**",
    ],
    examples: [
      { en: "I'm looking for a present for my mother." },
      { en: "How much are these sunglasses?" },
      { en: "Do you have this in a smaller size?" },
    ],
    exercises: [
      {
        type: "mc",
        prompt: 'Shop assistant: "Can I help you?" You only want to look. You say:',
        options: ["No thanks, I'm just looking.", "Yes, I take it.", "How many?"],
        answer: 0,
        explanation: undefined,
        hint: undefined,
        id: "a1-shopping:1",
      },
      {
        type: "blank",
        prompt: "How much ___ these jeans?",
        answers: ["are"],
        explanation: '"jeans" is plural: How much are they?',
        hint: undefined,
        id: "a1-shopping:2",
      },
      {
        type: "blank",
        prompt: "How much ___ this bag?",
        answers: ["is"],
        explanation: undefined,
        hint: undefined,
        id: "a1-shopping:3",
      },
      {
        type: "mc",
        prompt: "How ___ eggs do you need?",
        options: ["much", "many"],
        answer: 1,
        explanation: "Eggs are countable: how many.",
        hint: undefined,
        id: "a1-shopping:4",
      },
      {
        type: "mc",
        prompt: "How ___ milk do we have?",
        options: ["much", "many"],
        answer: 0,
        explanation: "Milk is uncountable: how much.",
        hint: undefined,
        id: "a1-shopping:5",
      },
      {
        type: "order",
        words: ["Can", "I", "try", "it", "on", ",", "please", "?"],
        explanation: undefined,
        alternatives: ["Can I try it on please ?"],
        id: "a1-shopping:6",
      },
      {
        type: "reading",
        passage:
          "Assistant: Hello, can I help you?\nKarim: Yes, please. Do you have this T-shirt in large?\nAssistant: Yes, here you are. It's £12.\nKarim: Great, I'll take it. Can I pay by card?\nAssistant: Of course.",
        prompt: "How does Karim want to pay?",
        options: ["in cash", "by card", "by phone"],
        answer: 1,
        explanation: undefined,
        title: "In a clothes shop",
        id: "a1-shopping:7",
      },
    ],
    review: [
      "Can I help you? — I'm looking for… / I'm just looking.",
      "How much is it? / How much are they?",
      "how much + uncountable · how many + countable",
    ],
  },
  lesson({
    id: "a1-paying",
    level: "a1",
    unitId: "a1-u7",
    title: "Paying and change",
    minutes: 8,
    skill: "conversation",
    icon: "Banknote",
    objectives: ["Say and understand prices", "Pay in cash or by card", "Check your change and ask for a receipt"],
    canDo: "Pay for things and check your change",
    cards: [
      {
        explain: [
          "**Money** comes in **coins** and **notes** (US: *bills*). Say prices like this: £3.50 = *three pounds fifty* · €2.20 = *two euros twenty* · $9.99 = *nine ninety-nine*.",
          "When you **buy** something, ask the price: **How much is it?** = **How much does it cost?** — *It **costs** £5.*",
        ],
        examples: [
          { en: "How much does this bag cost? — It's twelve pounds fifty." },
          { en: "I've only got a twenty-pound note." },
        ],
        ask: [
          mc("£6.50 is …", ["six pounds fifty", "six pound and fifty", "sixty-five pounds"], 0),
          blank("How much does the cake ___? — £3.", "cost"),
          recall("🪙 A small round piece of metal money", ["coin", "a coin"]),
        ],
      },
      {
        explain: [
          "**Pay** like this: **Can I pay by card?** · **I'll pay in cash.** You can often pay **by phone**, too.",
          "The **customer** pays, and the shop gives back the **change**: *It's £7.20. You give £10. Your change is £2.80.* Ask for a **receipt** to see what you paid.",
        ],
        examples: [
          { en: "That's £7.20, please. — Here's ten pounds. — Thanks, and here's your change." },
          { en: "Can I have a receipt, please?" },
        ],
        ask: [
          mc("Can I pay ___ card?", ["by", "in", "on"], 0),
          blank("I don't have a card. I'll pay in ___.", "cash"),
          reading(
            "Market Café\nTwo coffees £5.00\nChocolate cake £3.40\nTotal £8.40\nCash £10.00\nChange ?",
            "How much change does the customer get?",
            ["£1.60", "£2.60", "£8.40"],
            0,
            undefined,
            "Receipt",
          ),
          translate(
            {
              hi: "क्या मैं कार्ड से भुगतान कर सकता हूँ?",
              bn: "আমি কি কার্ডে টাকা দিতে পারি?",
              es: "¿Puedo pagar con tarjeta?",
              fr: "Je peux payer par carte ?",
              pt: "Posso pagar com cartão?",
              ar: "هل يمكنني الدفع بالبطاقة؟",
              zh: "我可以刷卡吗？",
            },
            "Ask if you can pay by card.",
            [
              "can i pay by card",
              "could i pay by card",
              "can i pay with a card",
              "can i pay with card",
              "can i pay by card please",
              "could i pay by card please",
            ],
          ),
        ],
      },
    ],
    review: [
      "money: coins and notes · £3.50 = three pounds fifty",
      "How much does it cost? · Can I pay by card? · I'll pay in cash.",
      "change = the money you get back · Can I have a receipt, please?",
    ],
    vocab: ["money", "buy", "pay", "cost", "cash", "coin", "banknote", "change", "receipt", "customer"],
  }),
  lesson({
    id: "a1-recipe",
    level: "a1",
    unitId: "a1-u7",
    title: "A simple recipe",
    minutes: 8,
    skill: "reading",
    icon: "CookingPot",
    objectives: [
      "Understand recipe verbs: cut, mix, add, boil",
      "Name things in the kitchen: a pan, a bowl, a spoon, a plate",
      "Follow the steps of a recipe",
    ],
    canDo: "Follow a simple recipe",
    cards: [
      {
        explain: [
          "A recipe says what to do with the base verb, the imperative: **Cut** the onion. **Mix** the eggs and the milk. **Add** some salt. **Boil** the water.",
          "The steps come in order: **First**, … **Then** … **After that**, … **Finally**, …",
        ],
        examples: [{ en: "First, cut the potatoes. Then boil them for twenty minutes." }],
        ask: [
          match(
            [
              ["cut", "make into pieces with a knife"],
              ["mix", "put things together and move them round"],
              ["add", "put something with other things"],
              ["boil", "cook in very hot water"],
            ],
            "Match the verb to its meaning.",
          ),
          blank("___ the pasta in hot water for ten minutes.", ["boil", "cook"]),
        ],
      },
      {
        explain:
          "In the kitchen: you cook in a **pan**, mix in a **bowl**, eat soup with a **spoon** and put food on a **plate**.",
        examples: [{ en: "Mix the eggs and the sugar in a big bowl." }, { en: "Put the pasta on four plates." }],
        ask: [
          mc("You eat soup from a …", ["bowl", "pan", "plate"], 0),
          recall("🥄 You eat soup with it.", ["spoon", "a spoon"]),
        ],
      },
      {
        explain: "Now read a whole recipe. Look at the order of the steps.",
        ask: [
          reading(
            "Easy vegetable soup (for 4 people)\nYou need: 2 potatoes, 2 carrots, 1 onion, 1 litre of water, salt.\n1. First, cut the vegetables into small pieces.\n2. Then put them in a big pan with the water.\n3. Boil the soup for 20 minutes.\n4. Finally, add some salt and mix. Eat it from a bowl, with some bread.",
            "What do you do first?",
            ["Cut the vegetables.", "Add the salt.", "Boil the soup."],
            0,
            undefined,
            "Easy vegetable soup",
          ),
          reading(
            "Easy vegetable soup (for 4 people)\nYou need: 2 potatoes, 2 carrots, 1 onion, 1 litre of water, salt.\n1. First, cut the vegetables into small pieces.\n2. Then put them in a big pan with the water.\n3. Boil the soup for 20 minutes.\n4. Finally, add some salt and mix. Eat it from a bowl, with some bread.",
            "How long do you boil the soup?",
            ["20 minutes", "10 minutes", "an hour"],
            0,
            undefined,
            "Easy vegetable soup",
          ),
          order("Add some salt and mix .", undefined, ["Mix and add some salt ."]),
        ],
      },
    ],
    review: [
      "cut · mix · add · boil (imperative: Cut the onion.)",
      "First, … Then … After that, … Finally, …",
      "a pan · a bowl · a spoon · a plate",
    ],
    vocab: ["cut", "mix", "add", "boil", "pan", "bowl", "spoon", "plate"],
  }),
];

export const story = unitStory({
  unitId: "a1-u7",
  title: "Soup for four",
  text: [
    "It's Saturday. Lucas wants to cook dinner for three friends. He looks in the fridge. There's some cheese and some butter, but there aren't any vegetables.",
    "So he goes to the market.",
    "Lucas: Hello. Can I have a kilo of potatoes and some carrots, please?",
    "Woman: Sure. Anything else?",
    "Lucas: Yes, three onions, please. How much is that?",
    "Woman: That's six pounds forty.",
    "Lucas gives her a ten-pound note, and she gives him three pounds sixty change.",
    "At home, he cuts the vegetables into small pieces. He puts them in a big pan with water and salt, and he boils them for thirty minutes.",
    "At seven o'clock his friends arrive. One of them, Maria, is vegetarian.",
    "Maria: Mmm, it looks delicious! Is there any meat in it?",
    "Lucas: No, there isn't. It's vegetable soup.",
    "Tom: Great! Is there any bread?",
    "Lucas: Oh no! There isn't any bread!",
    "Tom: No problem. There's a supermarket on the corner. I can go!",
  ],
  questions: [
    mc("What is in Lucas's fridge?", ["some cheese and some butter", "some vegetables", "some meat and some bread"], 0),
    mc("How much are the vegetables?", ["£6.40", "£3.60", "£10"], 0),
    mc("How much change does Lucas get?", ["£3.60", "£6.40", "£4.60"], 0),
    mc("How long does Lucas boil the vegetables?", ["thirty minutes", "ten minutes", "an hour"], 0),
    mc("Why does Maria ask about meat?", ["She's vegetarian.", "She loves meat.", "She's the cook."], 0),
    mc("What does Lucas forget to buy?", ["bread", "salt", "onions"], 0),
  ],
});
