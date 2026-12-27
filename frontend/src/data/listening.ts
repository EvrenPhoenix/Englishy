// The listening questions: at least one for every lesson. The learner plays a recording (static/audio) and chooses or
// types what they heard. Ids without "listen" belong to the first release, which read these questions aloud with the
// browser's own voice; the words are the release's, with " — " added where a second person answers.
// Each lesson's list says which of its cards a question follows (lib/listening.ts puts them in).
import type { ListeningQuestion } from "./types";

/** Choose what you heard. `answer` is the position of the right option; the options are shuffled on the page. */
const hear = (
  id: string,
  card: number,
  audio: string,
  prompt: string,
  options: string[],
  answer = 0,
  explanation?: string,
): ListeningQuestion => ({
  card,
  exercise: { id, type: "listen", audio, prompt, options, answer, ...(explanation ? { explanation } : {}) },
});

/** Type what you hear. */
const type = (id: string, card: number, audio: string, answers = [audio]): ListeningQuestion => ({
  card,
  exercise: { id, type: "dictation", audio, answers },
});

export const listening: Record<string, ListeningQuestion[]> = {
  // Unit 1 · First steps
  "pa1-alphabet": [
    hear("pa1-alphabet:4", 1, "B", "Which letter do you hear?", ["B", "D", "P"], 0, 'B sounds like "bee".'),
    hear(
      "pa1-alphabet:5",
      1,
      "J",
      "Which letter do you hear?",
      ["G", "J", "Y"],
      1,
      'J sounds like "jay". G sounds like "jee".',
    ),
    type("pa1-alphabet:8", 3, "cat"),
  ],
  "pa1-sounds": [
    hear("pa1-sounds:1", 1, "cat", "Which word do you hear?", ["cat", "cut", "cot"]),
    hear("pa1-sounds:2", 1, "bed", "Which word do you hear?", ["bad", "bed", "bid"], 1),
    type("pa1-sounds:6", 3, "shop"),
    type("pa1-sounds:7", 3, "hot"),
  ],
  "pa1-greetings": [
    hear(
      "pa1-greetings:7",
      3,
      "I'm fine, thanks. And you?",
      "What does the person say?",
      ["I am from Spain.", "I'm fine, thanks. And you?", "Good night."],
      1,
    ),
  ],
  "pa1-introductions": [
    hear(
      "pa1-introductions:8",
      3,
      "Hi, I'm Mei. I'm from China.",
      "Where is Mei from?",
      ["Japan", "China", "Chile"],
      1,
    ),
  ],
  "pa1-names": [
    hear("pa1-names:listen", 1, "Hello! My first name is Maya, and my surname is Stone.", "What is her surname?", [
      "Stone",
      "Maya",
      "Smith",
    ]),
  ],
  "pa1-spelling": [
    hear(
      "pa1-spelling:listen",
      3,
      "How do you spell your name? — A, double N, A.",
      "Which name is it?",
      ["Anna", "Ana", "Ann"],
      0,
      '"Double N" means two letters N: A-N-N-A.',
    ),
  ],
  "pa1-polite": [
    hear("pa1-polite:listen", 3, "Excuse me, is this seat free?", "What does the person want?", [
      "a seat",
      "some water",
      "a doctor",
    ]),
  ],
  "pa1-this-is": [
    hear("pa1-this-is:listen", 3, "This is my wife, Sara. She's a doctor.", "Who is Sara?", [
      "his wife",
      "his neighbour",
      "his teacher",
    ]),
  ],

  // Unit 2 · Numbers, colours and things
  "pa1-numbers-20": [
    hear(
      "pa1-numbers-20:4",
      2,
      "fourteen",
      "Which number do you hear?",
      ["4", "14", "40"],
      1,
      'fourTEEN = 14. We say the "-teen" strongly.',
    ),
    hear("pa1-numbers-20:5", 2, "nineteen", "Which number do you hear?", ["9", "19", "90"], 1),
    type("pa1-numbers-20:8", 3, "seventeen", ["seventeen", "17"]),
  ],
  "pa1-numbers-100": [
    hear(
      "pa1-numbers-100:5",
      2,
      "thirty",
      "Which number do you hear?",
      ["13", "30", "33"],
      1,
      "THIRty = 30. thirTEEN = 13.",
    ),
    hear("pa1-numbers-100:6", 3, "It costs fifteen pounds.", "How much is it?", ["£50", "£15", "£5"], 1),
    type("pa1-numbers-100:7", 3, "ninety-nine", ["ninety-nine", "ninety nine", "99"]),
  ],
  "pa1-phone": [
    hear(
      "pa1-phone:listen",
      1,
      "My number is oh seven double five, six two one.",
      "Which number do you hear?",
      ["0755 621", "0775 621", "0755 612"],
      0,
      '"Double five" means 55.',
    ),
  ],
  "pa1-colours": [
    hear("pa1-colours:7", 2, "purple", "Which colour do you hear?", ["pink", "purple", "blue"], 1),
    type("pa1-colours:8", 3, "yellow"),
  ],
  "pa1-objects": [hear("pa1-objects:8", 3, "It's a bottle.", "What is it?", ["a bottle", "a book", "a bag"])],
  "pa1-classroom": [
    hear("pa1-classroom:listen", 3, "Open your book, please. Read page twelve.", "Which page is it?", [
      "12",
      "20",
      "2",
    ]),
  ],
  "pa1-bag": [
    hear("pa1-bag:listen", 3, "I have a wallet, two keys and my glasses in my bag.", "What is in the bag?", [
      "a wallet, two keys and glasses",
      "a wallet, a key and a watch",
      "a phone, two keys and glasses",
    ]),
  ],
  "pa1-animals": [
    hear("pa1-animals:listen", 3, "I have a dog and three birds.", "Which animals does the person have?", [
      "a dog and three birds",
      "a dog and two birds",
      "a cat and three birds",
    ]),
  ],

  // Unit 3 · People and things
  "pa1-pronouns": [
    hear(
      "pa1-pronouns:listen",
      1,
      "They are my friends. He is from Spain and she is from India.",
      "Who is from India?",
      ["the woman", "the man", "the teacher"],
      0,
      "She = the woman.",
    ),
  ],
  "pa1-family": [
    hear(
      "pa1-family:8",
      2,
      "This is my grandfather. He is seventy-five.",
      "How old is the grandfather?",
      ["65", "75", "57"],
      1,
    ),
  ],
  "pa1-days": [
    hear("pa1-days:6", 1, "Thursday", "Which day do you hear?", ["Tuesday", "Thursday", "Saturday"], 1),
    type("pa1-days:7", 3, "Wednesday"),
  ],
  "pa1-months": [
    hear(
      "pa1-months:7",
      3,
      "My birthday is in November.",
      "When is the birthday?",
      ["September", "November", "December"],
      1,
    ),
    type("pa1-months:8", 3, "February"),
  ],
  "pa1-food": [
    hear(
      "pa1-food:8",
      3,
      "I'd like a chicken sandwich, please.",
      "What does the person want?",
      ["a fish sandwich", "a chicken sandwich", "chicken soup"],
      1,
    ),
  ],
  "pa1-clothes": [
    hear("pa1-clothes:7", 3, "He is wearing a grey coat and a hat.", "What is he wearing?", [
      "a grey coat and a hat",
      "a green coat",
      "a grey shirt",
    ]),
    type("pa1-clothes:8", 3, "trousers"),
  ],
  "pa1-body": [hear("pa1-body:7", 2, "My back hurts.", "What hurts?", ["the back", "the head", "the hand"])],
  "pa1-help": [
    type("pa1-help:listen", 3, "Sorry, I don't understand.", [
      "Sorry, I don't understand.",
      "Sorry, I do not understand.",
    ]),
  ],

  // Unit 4 · Being and having
  "a1-be-positive": [
    hear("a1-be-positive:listen", 2, "Hi, I'm Paulo. I'm a chef, and I'm very tired today!", "Paulo is …", [
      "a chef",
      "an engineer",
      "a teacher",
    ]),
  ],
  "a1-be-negative": [
    hear(
      "a1-be-negative:8",
      3,
      "Is Sara at work? — No, she isn't. She's at home.",
      "Where is Sara?",
      ["at work", "at home", "at school"],
      1,
    ),
  ],
  "a1-countries": [
    hear(
      "a1-countries:listen",
      3,
      "My friend Amira is from Egypt. She speaks Arabic and French.",
      "Which languages does Amira speak?",
      ["Arabic and French", "Arabic and English", "French and Spanish"],
    ),
  ],
  "a1-articles": [type("a1-articles:listen", 3, "She is an artist.", ["She is an artist.", "She's an artist."])],
  "a1-plurals": [type("a1-plurals:9", 4, "These glasses are clean.")],
  "a1-have": [
    hear(
      "a1-have:8",
      3,
      "Does Paulo have any children? — Yes, he has two daughters.",
      "How many children does Paulo have?",
      ["one son", "two daughters", "no children"],
      1,
    ),
  ],
  "a1-whose": [
    hear(
      "a1-whose:listen",
      3,
      "Is this your passport? — No, it isn't mine. It's my sister's.",
      "Whose passport is it?",
      ["his sister's", "his brother's", "his"],
    ),
  ],
  "a1-adjectives": [
    hear("a1-adjectives:listen", 3, "My car is small and old, but it's very fast.", "Which car is it?", [
      "small, old and fast",
      "big, new and fast",
      "small, new and slow",
    ]),
  ],

  // Unit 5 · Time and routines
  "a1-time": [
    hear("a1-time:7", 2, "It's twenty past eight.", "What time is it?", ["8:20", "8:40", "7:40"]),
    hear(
      "a1-time:8",
      3,
      "The film starts at quarter to nine.",
      "When does the film start?",
      ["9:15", "8:45", "9:45"],
      1,
    ),
  ],
  "a1-dates": [
    hear(
      "a1-dates:7",
      3,
      "The party is on the thirty-first of October.",
      "When is the party?",
      ["13 October", "30 October", "31 October"],
      2,
    ),
    type("a1-dates:8", 3, "the third of March"),
  ],
  "a1-present-simple": [
    hear(
      "a1-present-simple:listen",
      2,
      "I always drink tea in the morning, but I never drink coffee.",
      "What does the person drink in the morning?",
      ["tea", "coffee", "juice"],
    ),
  ],
  "a1-present-simple-questions": [
    hear(
      "a1-present-simple-questions:8",
      3,
      "Do you speak Spanish? — No, I don't, but I speak Portuguese.",
      "Which language does the person speak?",
      ["Spanish", "Portuguese", "French"],
      1,
    ),
  ],
  "a1-routines": [
    hear(
      "a1-routines:listen",
      2,
      "First I get up, then I have a shower, and finally I have breakfast.",
      "What comes after the shower?",
      ["breakfast", "lunch", "dinner"],
    ),
  ],
  "a1-timetables": [
    hear(
      "a1-timetables:listen",
      2,
      "The train leaves at ten past nine and arrives at half past ten.",
      "What time does the train leave?",
      ["9:10", "10:10", "9:50"],
    ),
  ],
  "a1-common-verbs": [
    hear(
      "a1-common-verbs:listen",
      3,
      "On Sundays I make lunch, and then I watch TV with my parents.",
      "What does the person do after lunch?",
      ["watch TV", "sleep", "play football"],
    ),
  ],
  "a1-weather": [
    hear(
      "a1-weather:6",
      3,
      "It's cloudy in the morning, but it's sunny in the afternoon.",
      "What is the weather in the afternoon?",
      ["cloudy", "sunny", "rainy"],
      1,
    ),
  ],

  // Unit 6 · Out and about
  "a1-places": [
    hear(
      "a1-places:listen",
      2,
      "There's a museum and a cinema in our town, but there isn't a library.",
      "What is not in the town?",
      ["a library", "a museum", "a cinema"],
    ),
  ],
  "a1-city": [
    hear("a1-city:listen", 2, "The bank is on Green Street, near the bridge.", "Where is the bank?", [
      "on Green Street",
      "on Queen Street",
      "on Bridge Road",
    ]),
  ],
  "a1-prepositions": [
    hear(
      "a1-prepositions:8",
      3,
      "The bus stop is opposite the hospital.",
      "Where is the bus stop?",
      ["next to the hospital", "opposite the hospital", "behind the hospital"],
      1,
    ),
  ],
  "a1-directions": [
    hear(
      "a1-directions:6",
      2,
      "Turn left, then take the first right. The bank is next to the café.",
      "Where is the bank?",
      ["next to the café", "opposite the café", "behind the station"],
    ),
  ],
  "a1-transport": [
    hear(
      "a1-transport:8",
      3,
      "I usually drive, but today I came by train.",
      "How did the person travel today?",
      ["by car", "by train", "on foot"],
      1,
    ),
  ],
  "a1-tickets": [
    hear(
      "a1-tickets:listen",
      3,
      "Two returns to Brighton, please. — That's thirty pounds. Platform four.",
      "Which tickets does the woman want?",
      ["two returns", "two singles", "one return"],
    ),
  ],
  "a1-signs": [
    hear(
      "a1-signs:listen",
      2,
      "Excuse me, where are the toilets? — Take the lift to the second floor.",
      "Where are the toilets?",
      ["on the second floor", "on the first floor", "on the ground floor"],
    ),
  ],
  "a1-can-requests": [
    hear("a1-can-requests:listen", 2, "Can I take a photo here? — Sorry, you can't.", "Can the woman take a photo?", [
      "No, she can't.",
      "Yes, she can.",
      "Yes, but only one.",
    ]),
  ],

  // Unit 7 · Food and shopping
  "a1-meals": [
    hear(
      "a1-meals:listen",
      2,
      "For breakfast I have bread and cheese, and a banana.",
      "What does the person have for breakfast?",
      ["bread, cheese and a banana", "eggs, cheese and a banana", "bread and tomato soup"],
    ),
  ],
  "a1-some-any": [
    hear(
      "a1-some-any:listen",
      2,
      "We have some butter and some milk, but we don't have any sugar.",
      "What do they need?",
      ["sugar", "butter", "milk"],
    ),
  ],
  "a1-like-food": [
    hear(
      "a1-like-food:listen",
      2,
      "I love chocolate cake, but I don't like ice cream.",
      "What doesn't the person like?",
      ["ice cream", "chocolate cake", "spicy food"],
    ),
  ],
  "a1-cafe": [
    hear(
      "a1-cafe:listen",
      2,
      "Are you ready to order? — Yes, I'd like a cheese sandwich and a tea, please.",
      "What does the man order?",
      ["a cheese sandwich and a tea", "a cheese salad and a tea", "a chicken sandwich and a coffee"],
    ),
  ],
  "a1-quantities": [
    hear(
      "a1-quantities:listen",
      2,
      "Can you buy two litres of milk and a packet of rice, please?",
      "How much milk is it?",
      ["two litres", "one litre", "two glasses"],
    ),
  ],
  "a1-shopping": [
    hear(
      "a1-shopping:listen",
      3,
      "Do you have this jacket in a medium? — Sorry, only small and large.",
      "Which size don't they have?",
      ["medium", "small", "large"],
    ),
  ],
  "a1-paying": [
    hear(
      "a1-paying:listen",
      2,
      "That's eight pounds forty, please. — Here's ten pounds. — Thank you. And here's your change.",
      "How much does it cost?",
      ["£8.40", "£8.14", "£10"],
    ),
  ],
  "a1-recipe": [
    hear(
      "a1-recipe:listen",
      3,
      "Boil the water, add the pasta and cook it for ten minutes.",
      "How long do you cook the pasta?",
      ["10 minutes", "2 minutes", "20 minutes"],
    ),
  ],

  // Unit 8 · Home and family
  "a1-rooms": [
    hear("a1-rooms:listen", 2, "Our flat has three bedrooms, but only one bathroom.", "How many bedrooms are there?", [
      "three",
      "one",
      "two",
    ]),
  ],
  "a1-furniture": [
    hear(
      "a1-furniture:listen",
      2,
      "Where are my glasses? — They're on the shelf, next to the lamp.",
      "Where are the glasses?",
      ["on the shelf", "on the sofa", "in the wardrobe"],
    ),
  ],
  "a1-where-live": [
    hear(
      "a1-where-live:listen",
      2,
      "I live in a small village. It's quiet, but there aren't any shops.",
      "What is the village like?",
      ["small and quiet", "small and noisy", "big and quiet"],
    ),
  ],
  "a1-extended-family": [
    hear(
      "a1-extended-family:listen",
      2,
      "My aunt has two daughters, so I have two cousins.",
      "How many cousins does the person have?",
      ["two", "one", "three"],
    ),
  ],
  "a1-looks": [
    hear("a1-looks:listen", 3, "My brother is tall, and he has curly hair and a beard.", "Which man is the brother?", [
      "tall, with curly hair and a beard",
      "tall, with straight hair and a beard",
      "short, with curly hair",
    ]),
  ],
  "a1-character": [
    hear(
      "a1-character:listen",
      2,
      "What's your neighbour like? — He's clever, and he's very funny.",
      "What is the neighbour like?",
      ["clever and funny", "clever and shy", "kind and funny"],
    ),
  ],
  "a1-housework": [
    hear(
      "a1-housework:listen",
      2,
      "I wash the dishes and my husband takes out the rubbish.",
      "Who takes out the rubbish?",
      ["her husband", "the woman", "her son"],
    ),
  ],
  "a1-home-email": [
    hear(
      "a1-home-email:listen",
      3,
      "I share a flat with two friends. The rent is cheap, and the view is beautiful.",
      "What is cheap?",
      ["the rent", "the view", "the garden"],
    ),
  ],

  // Unit 9 · Free time
  "a1-hobbies": [
    hear(
      "a1-hobbies:listen",
      2,
      "What do you do in your free time? — I paint, and I play computer games.",
      "What does the man do in his free time?",
      ["He paints and plays games.", "He sings and plays games.", "He paints and dances."],
    ),
  ],
  "a1-like-ing": [
    hear(
      "a1-like-ing:listen",
      2,
      "I really enjoy swimming. It's fun! — Oh, I don't. I think it's boring.",
      "What does the man think?",
      ["Swimming is boring.", "Swimming is fun.", "Swimming is exciting."],
    ),
  ],
  "a1-can": [
    hear("a1-can:listen", 2, "My daughter can swim very well, but she can't ski.", "What can the daughter do?", [
      "She can swim.",
      "She can ski.",
      "She can swim and ski.",
    ]),
  ],
  "a1-sports": [
    hear(
      "a1-sports:listen",
      2,
      "I play tennis on Tuesdays and I go to the gym on Fridays.",
      "When does the person play tennis?",
      ["on Tuesdays", "on Thursdays", "on Fridays"],
    ),
  ],
  "a1-present-continuous": [
    hear(
      "a1-present-continuous:8",
      3,
      "Sorry, I can't talk now. I'm driving.",
      "What is the person doing?",
      ["eating", "driving", "sleeping"],
      1,
    ),
  ],
  "a1-questions": [
    hear(
      "a1-questions:listen",
      2,
      "Why are you learning English? — Because I want to work in Canada.",
      "Why is the man learning English?",
      ["to work in Canada", "to travel in Canada", "to study in London"],
    ),
  ],
  "a1-music-films": [
    hear(
      "a1-music-films:listen",
      2,
      "My favourite singer is from Brazil. She plays the guitar and the piano.",
      "What does the singer play?",
      ["the guitar and the piano", "only the guitar", "only the piano"],
    ),
  ],
  "a1-going-out": [
    hear(
      "a1-going-out:listen",
      2,
      "Would you like to go to a concert tonight? — Sorry, I can't. I'm working.",
      "Why can't the man go?",
      ["He's working.", "He's ill.", "He doesn't like music."],
    ),
  ],

  // Unit 10 · Work and study
  "a1-jobs": [
    hear("a1-jobs:listen", 2, "My mother is a nurse, and my father is a bus driver.", "What does the father do?", [
      "He's a driver.",
      "He's a nurse.",
      "He's a farmer.",
    ]),
  ],
  "a1-workplace": [
    hear("a1-workplace:listen", 2, "We have a meeting at two, and then a short break.", "What time is the meeting?", [
      "at two",
      "at three",
      "at ten",
    ]),
  ],
  "a1-school": [
    hear(
      "a1-school:listen",
      2,
      "My favourite subject is history, but I'm not very good at maths.",
      "What is the person's favourite subject?",
      ["history", "maths", "science"],
    ),
  ],
  "a1-negatives": [
    hear("a1-negatives:8", 3, "I'm sorry, I can't help you. I don't work here.", "Why can't the person help?", [
      "they don't work there",
      "they're busy",
      "they don't speak English",
    ]),
  ],
  "a1-forms": [
    hear(
      "a1-forms:listen",
      2,
      "My date of birth is the fifth of June, nineteen ninety-eight.",
      "Which date do you hear?",
      ["5 June 1998", "15 June 1998", "5 July 1998"],
    ),
  ],
  "a1-emails": [type("a1-emails:listen", 2, "Can you send me the photos, please?")],
  "a1-reading": [
    hear(
      "a1-reading:listen",
      3,
      "I live in a new city now. I like it, but I miss my family.",
      "What does the woman miss?",
      ["her family", "the city", "the food"],
    ),
  ],
  "a1-phone": [
    hear(
      "a1-phone:listen",
      2,
      "Hello, can I speak to Omar, please? — Sorry, he's out. Can you call back later?",
      "Where is Omar?",
      ["He's out.", "He's in a meeting.", "He's at home."],
    ),
  ],

  // Unit 11 · Health and the body
  "a1-feelings": [
    hear("a1-feelings:listen", 2, "I have an exam tomorrow. I'm really nervous!", "How does the person feel?", [
      "nervous",
      "excited",
      "bored",
    ]),
  ],
  "a1-body-more": [
    hear("a1-body-more:listen", 2, "I can't run today. My knee hurts.", "What hurts?", [
      "the knee",
      "the shoulder",
      "the toe",
    ]),
  ],
  "a1-illness": [
    hear(
      "a1-illness:listen",
      2,
      "I've got a sore throat and a cough, but I haven't got a temperature.",
      "What does the person have?",
      ["a sore throat and a cough", "a cough and a temperature", "a headache and a sore throat"],
    ),
  ],
  "a1-doctor": [
    hear(
      "a1-doctor:listen",
      2,
      "My back hurts. — You should rest, and you shouldn't drive this week.",
      "What shouldn't the woman do?",
      ["drive", "rest", "sleep"],
    ),
  ],
  "a1-pharmacy": [
    hear("a1-pharmacy:listen", 2, "Take one pill three times a day, after meals.", "How often?", [
      "three times a day",
      "twice a day",
      "once a day",
    ]),
  ],
  "a1-healthy": [
    hear(
      "a1-healthy:listen",
      2,
      "I eat a lot of vegetables, but I don't do enough exercise.",
      "What is the person's problem?",
      ["not enough exercise", "not enough vegetables", "too much exercise"],
    ),
  ],
  "a1-emergency": [
    hear(
      "a1-emergency:listen",
      2,
      "Hello, I need an ambulance. There's an accident on Station Road.",
      "Where is the accident?",
      ["on Station Road", "at the station", "on Bridge Street"],
    ),
  ],
  "a1-healthy-day": [
    hear(
      "a1-healthy-day:listen",
      2,
      "Walk for thirty minutes every day. It's good for your heart.",
      "How long should you walk every day?",
      ["30 minutes", "13 minutes", "3 hours"],
    ),
  ],

  // Unit 12 · The past
  "a1-past-be": [
    hear("a1-past-be:8", 3, "I was in Rome last week. The weather was beautiful.", "Where was the person last week?", [
      "Rome",
      "Paris",
      "London",
    ]),
  ],
  "a1-past-simple": [
    hear(
      "a1-past-simple:listen",
      3,
      "Last Saturday we went to the beach and played football.",
      "What did they do on Saturday?",
      ["They went to the beach.", "They went to the cinema.", "They stayed at home."],
    ),
  ],
  "a1-past-irregular": [
    hear(
      "a1-past-irregular:listen",
      3,
      "I lost my umbrella on the bus, but a woman found it and gave it to me.",
      "Who found the umbrella?",
      ["a woman", "a man", "the driver"],
    ),
  ],
  "a1-past-questions": [
    hear(
      "a1-past-questions:listen",
      3,
      "How was the hotel? — The room was lovely, but the food was awful.",
      "What was bad?",
      ["the food", "the room", "the weather"],
    ),
  ],
  "a1-last-weekend": [
    hear(
      "a1-last-weekend:listen",
      3,
      "Did you go out on Saturday? — No, I stayed in and watched a film.",
      "What did the man do on Saturday?",
      ["He watched a film at home.", "He went to the cinema.", "He went shopping."],
    ),
  ],
  "a1-life-events": [
    hear(
      "a1-life-events:listen",
      3,
      "My grandmother was born in nineteen forty-five and got married in nineteen seventy.",
      "When did she get married?",
      ["1970", "1945", "1917"],
    ),
  ],
  "a1-past-story": [
    hear("a1-past-story:listen", 3, "We missed the bus, but luckily my uncle drove us home.", "How did they go home?", [
      "by car",
      "by bus",
      "on foot",
    ]),
  ],
  "a1-last-holiday": [
    hear(
      "a1-last-holiday:listen",
      3,
      "Last summer we went to the mountains. We stayed in a small hotel by a lake.",
      "Where did they stay?",
      ["in a hotel by a lake", "in a hotel by the sea", "in a house on an island"],
    ),
  ],

  // Unit 13 · Plans and the future
  "a1-going-to": [
    hear(
      "a1-going-to:listen",
      3,
      "I'm going to save money this year, and then I'm going to buy a car.",
      "What is the plan?",
      ["to buy a car", "to buy a house", "to learn to drive"],
    ),
  ],
  "a1-arrangements": [
    hear(
      "a1-arrangements:listen",
      3,
      "I'm seeing the dentist on Thursday at half past three.",
      "When is the person seeing the dentist?",
      ["Thursday, 3:30", "Tuesday, 3:30", "Thursday, 2:30"],
    ),
  ],
  "a1-future": [
    hear("a1-future:7", 3, "I'm going to study medicine next year.", "What is the person's plan?", [
      "to study medicine",
      "to visit a doctor",
      "to work in a shop",
    ]),
  ],
  "a1-making-plans": [
    hear(
      "a1-making-plans:listen",
      3,
      "Shall we meet at six? — I'm working until six. How about seven?",
      "What time can they meet?",
      ["at seven", "at six", "at five"],
    ),
  ],
  "a1-everyday-conversation": [
    hear(
      "a1-everyday-conversation:6",
      3,
      "Do you want to have lunch together tomorrow? — Sure, what time?",
      "What does the second person say?",
      ["No, thanks.", "Sure, what time?", "I'm sorry."],
      1,
    ),
  ],
  "a1-travel-plans": [
    hear(
      "a1-travel-plans:listen",
      3,
      "I'd like to book two flights to Madrid, please. — Of course. When would you like to travel?",
      "What does the woman want to book?",
      ["two flights", "two hotel rooms", "one flight"],
    ),
  ],
  "a1-celebrations": [
    hear(
      "a1-celebrations:listen",
      3,
      "Thank you for the invitation! I'd love to come to your wedding.",
      "What is the invitation for?",
      ["a wedding", "a birthday party", "a festival"],
    ),
  ],
  "a1-next-steps": [
    hear(
      "a1-next-steps:listen",
      3,
      "My goal is to read one English book every month.",
      "What does the person want to do?",
      ["read more English", "write a book", "teach English"],
    ),
  ],
};
