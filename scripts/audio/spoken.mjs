// How a text on the page is said aloud: numbers, prices, times and dates in words, names spelled letter by letter, and
// which voice says it. The result is text for the Kokoro speech model, where [word](/sounds/) gives the pronunciation
// in the model's own phonetic alphabet for words its dictionary gets wrong.

/** Pronunciations by word, British then American. */
const sounds = {
  Ahmed: ["ˈɑːmɛd", "ˈɑmɛd"],
  Ali: ["ˈɑːli", "ˈɑli"],
  "Ali's": ["ˈɑːliz", "ˈɑliz"],
  Amira: ["əmˈɪəɹə", "əmˈɪɹə"],
  Anna: ["ˈanə", "ˈænə"],
  Apolónia: ["ˌapəlˈQnɪə", "ˌæpəlˈOniə"],
  Dubai: ["dˌuːbˈI", "dˌubˈI"],
  Lena: ["lˈiːnə", "lˈinə"],
  Maria: ["məɹˈiːə", "məɹˈiə"],
  "Maria's": ["məɹˈiːəz", "məɹˈiəz"],
  Mia: ["mˈiːə", "mˈiə"],
  Moreno: ["məɹˈAnQ", "məɹˈAnO"],
  Ms: ["mˈɪz", "mˈɪz"],
  Nadia: ["nˈɑːdɪə", "nˈɑdiə"],
  Paulo: ["pˈWlQ", "pˈWlO"],
  Priya: ["pɹˈiːə", "pɹˈiə"],
  "Priya's": ["pɹˈiːəz", "pɹˈiəz"],
  Shh: ["ʃʃ", "ʃʃ"],
  Sofia: ["səfˈiːə", "səfˈiə"],
  Thandi: ["tˈandi", "tˈɑndi"],
  "Thandi's": ["tˈandiz", "tˈɑndiz"],
  TV: ["tˌiːvˈiː", "tˌivˈi"],
  UK: ["jˌuːkˈA", "jˌukˈA"],
  "a.m.": ["ˌAˈɛm", "ˌAˈɛm"],
  "p.m.": ["pˌiːˈɛm", "pˌiˈɛm"],
  gracias: ["ɡɹˈasɪəs", "ɡɹˈɑsiəs"],
  houses: ["hˈWzɪz", "hˈWzᵻz"],
  nephew: ["nˈɛfjuː", "nˈɛfju"],
};
/** The names of the letters. */
const letters = {
  A: ["ˈA", "ˈA"],
  B: ["bˈiː", "bˈi"],
  C: ["sˈiː", "sˈi"],
  D: ["dˈiː", "dˈi"],
  E: ["ˈiː", "ˈi"],
  F: ["ˈɛf", "ˈɛf"],
  G: ["ʤˈiː", "ʤˈi"],
  H: ["ˈAʧ", "ˈAʧ"],
  I: ["ˈI", "ˈI"],
  J: ["ʤˈA", "ʤˈA"],
  K: ["kˈA", "kˈA"],
  L: ["ˈɛl", "ˈɛl"],
  M: ["ˈɛm", "ˈɛm"],
  N: ["ˈɛn", "ˈɛn"],
  O: ["ˈQ", "ˈO"],
  P: ["pˈiː", "pˈi"],
  Q: ["kjˈuː", "kjˈu"],
  R: ["ˈɑː", "ˈɑɹ"],
  S: ["ˈɛs", "ˈɛs"],
  T: ["tˈiː", "tˈi"],
  U: ["jˈuː", "jˈu"],
  V: ["vˈiː", "vˈi"],
  W: ["dˈʌbᵊl juː", "dˈʌbᵊl ju"],
  X: ["ˈɛks", "ˈɛks"],
  Y: ["wˈI", "wˈI"],
  Z: ["zˈɛd", "zˈi"],
};
/** Words of the word bank whose spelling has two pronunciations, or that the dictionary reads as the other one. */
const wordSounds = {
  close: ["klˈQz", "klˈOz"],
  live: ["lˈɪv", "lˈɪv"],
  graduate: ["ɡɹˈaʤuˌAt", "ɡɹˈæʤəwˌAt"],
};
/** Texts that are not said as they are written. */
const exceptions = {
  "My number is 07944 621: oh seven nine double four, six two one.":
    "My number is oh seven nine double four, six two one.",
  "My phone number is oh-seven-nine…": "My phone number is oh, seven, nine.",
  "What time does the shop close? — At nine p.m.": "What time does the shop {close}? — At nine p.m.",
  "Is that G or J? — J, for Japan.": "Is that <G>, or <J>? — <J>, for Japan.",
  "What's your postcode? — It's M1 4BT.": "What's your postcode? — It's <M> one, four <B> <T>.",
  "In an emergency, call 999 in the UK.": "In an emergency, call nine nine nine in the UK.",
  "NO SMOKING: you can't smoke here.": "No smoking! You can't smoke here.",
  "Man: Yes, please. Can you ask her to call me back? My number is 0131 496 0217.":
    "Man: Yes, please. Can you ask her to call me back? My number is oh one three one, four nine six, oh two one seven.",
  "The last train is at 23:10: ten past eleven at night.":
    "The last train is at twenty-three ten: ten past eleven at night.",
  "But the door says CLOSED. A sign says: Open Tuesday to Sunday, 10:00–18:00.":
    "But the door says: closed. A sign says: Open Tuesday to Sunday, ten a.m. to six p.m.",
  "How much is a return for a child? — Half price: £12.":
    "How much is a return for a child? — Half price. Twelve pounds.",
  "My email address is sam@mail.com.": "My email address is sam at mail dot com.",
};
/** A first name that is also a town: "Leila lives in Reading". */
const reading = ["ɹˈɛdɪŋ", "ɹˈɛdɪŋ"];

const ones =
  "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(
    " ",
  );
const tens = "twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
const ordinals = {
  one: "first",
  two: "second",
  three: "third",
  five: "fifth",
  eight: "eighth",
  nine: "ninth",
  twelve: "twelfth",
};
const months = "January|February|March|April|May|June|July|August|September|October|November|December";

/** 0 to 999 in words. */
function number(n) {
  if (n < 20) return ones[n];
  if (n < 100) return tens[Math.floor(n / 10) - 2] + (n % 10 ? `-${ones[n % 10]}` : "");
  return `${ones[Math.floor(n / 100)]} hundred${n % 100 ? ` and ${number(n % 100)}` : ""}`;
}
function ordinal(n) {
  const words = number(n);
  const last = words.match(/[a-z]+$/)[0];
  return (
    words.slice(0, -last.length) + (ordinals[last] ?? (last.endsWith("y") ? `${last.slice(0, -1)}ieth` : `${last}th`))
  );
}
function year(n) {
  if (n >= 2000 && n < 2010) return `two thousand${n % 100 ? ` and ${ones[n % 100]}` : ""}`;
  return `${number(Math.floor(n / 100))} ${number(n % 100)}`;
}
const money = (whole, part, unit) =>
  `${number(+whole)} ${unit}${+whole === 1 ? "" : "s"}${part ? ` ${number(+part)}` : ""}`;
const time = (hour, minute) => `${number(+hour)} ${+minute ? number(+minute) : "o'clock"}`;

const inWords = (text) =>
  text
    .replace(/£(\d+)(?:\.(\d\d))?/g, (_, whole, part) => money(whole, part, "pound"))
    .replace(/€(\d+)/g, (_, whole) => money(whole, "", "euro"))
    .replace(/\b(\d{1,2}):(\d\d)\b/g, (_, hour, minute) => time(hour, minute))
    .replace(/\b(\d{1,2})(?:st|nd|rd|th)\b/g, (_, n) => ordinal(+n))
    .replace(
      new RegExp(`\\b(\\d{1,2}) (${months})(?: (\\d{4}))?`, "g"),
      (_, day, month, y) => `the ${ordinal(+day)} of ${month}${y ? `, ${year(+y)}` : ""}`,
    )
    .replace(/\b(19|20)\d\d\b/g, (n) => year(+n))
    .replace(/(\d+)%/g, (_, n) => `${number(+n)} percent`)
    .replace(/\b\d{1,3}\b/g, (n) => number(+n));

/** Names spelled out: A-N-A, "R, O, double S". */
const isSpelled = (text) => /\b[A-Z]-[A-Z]\b|double [A-Z]\b|\b[A-Z], [A-Z]\b/.test(text);

function say(text, accent, isWord) {
  const mark = (word, pair) => `[${word}](/${pair[accent]}/)`;
  let out = text
    .replace(/\p{Extended_Pictographic}\uFE0F?\s*/gu, "")
    .replace(/\s*\([^)]*\)/g, "")
    .replace(/\b[A-Z]{3,}\b/g, (word) => word.toLowerCase())
    .replace(/ · /g, ", ")
    .replace(/…/g, ".");
  if (isSpelled(out))
    out = out
      .replace(/\b[A-Z](?:-[A-Z])+\b/g, (name) => name.split("-").join(", "))
      .replace(/\b([A-Z])\b(?!')/g, "<$1>");
  out = inWords(out);
  if (isWord && wordSounds[out]) return mark(out, wordSounds[out]);
  return out
    .replace(/\{(\w+)\}/g, (_, word) => mark(word, wordSounds[word]))
    .replace(/<([A-Z])>/g, (_, letter) => mark(letter, letters[letter]))
    .replace("lives in Reading", () => `lives in ${mark("Reading", reading)}`)
    .replace(/(?<![\w/[])(?:[ap]\.m\.|[A-Za-zó]+(?:'s)?)(?![\w/\]])/g, (word) =>
      sounds[word] ? mark(word, sounds[word]) : word,
    );
}

/** Who speaks in the stories. Two voices of each kind, chosen so that the people in one story sound different. */
const cast = {
  Lina: "woman",
  Woman: "woman",
  Mina: "woman",
  Leila: "woman",
  Ana: "woman",
  Emma: "woman",
  Priya: "woman",
  Mia: "woman",
  Nadia: "woman",
  Amira: "woman",
  "Ms Lee": "woman2",
  Sara: "woman2",
  Grandmother: "woman2",
  Maria: "woman2",
  "Mrs Brown": "woman2",
  Rosa: "woman2",
  Mum: "woman2",
  Grace: "woman2",
  Man: "man",
  "Mr Brown": "man",
  Leo: "man",
  "Mr Clarke": "man",
  Lucas: "man",
  Max: "man",
  Daniel: "man",
  Doctor: "man",
  Kenji: "man2",
  Tom: "man2",
  Omar: "man2",
};
/** Lines a man says: he gives his name or talks about his wife. */
const manSays = /^(?:Hi, I'm Paulo|Hello! My name is Kofi|My (?:first )?name is Ali|Hello, it's Kenji|This is my wife)/;
/** Answers only a woman gives; the question then comes from the man. */
const womanAnswers = /\bmy husband\b/;
/** Sentences about the speaker stay with the narrator; half of the others are the man's, so learners hear both. */
const aboutSpeaker = /\b(?:I|I'm|I've|I'd|I'll|[Mm]y|me|[Ww]e|[Ww]e're|[Oo]ur|us)\b/;
const mansTurn = (text) => !aboutSpeaker.test(text) && [...text].reduce((sum, c) => sum + c.charCodeAt(0), 0) % 2 === 0;

/**
 * What to say for one text, in order: `[{ voice, say }]`. Two people speak where the page has " — ". `accent` is "gb"
 * or "us". Voices: narrator, woman, woman2, man, man2.
 */
export function spoken({ text, kind }, accent) {
  const plain = text.replaceAll("*", "").trim();
  const index = accent === "gb" ? 0 : 1;
  if (kind === "letter") return [{ voice: "narrator", say: `[${plain}](/${letters[plain][index]}/)` }];
  let script = exceptions[plain] ?? plain;
  let voice = "narrator";
  if (kind === "story") {
    const line = script.match(/^([A-Z][a-z]+(?: [A-Z][a-z]+)?): (.+)$/s);
    if (line) {
      voice = cast[line[1]];
      if (!voice) throw new Error(`No voice for ${line[1]}: add them to the cast`);
      script = line[2];
    }
    return [{ voice, say: say(script.replaceAll(" — ", ", "), index) }];
  }
  const parts = script.split(" — ");
  if (parts.length === 1) {
    if (manSays.test(script) || (kind === "sentence" && mansTurn(script))) voice = "man";
    return [{ voice, say: say(script, index, kind === "word") }];
  }
  const pair = womanAnswers.test(parts[1]) || manSays.test(parts[0]) ? ["man", "narrator"] : ["narrator", "man"];
  return parts.map((part, i) => ({ voice: pair[i % 2], say: say(part, index) }));
}
