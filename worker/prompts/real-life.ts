import { LANGUAGE_NAMES, LEVEL_LABELS, type ReplyTone } from '../../shared/constants';
import type { LearnerProfile, ReplyRequest, UnderstandRequest } from '../../shared/schemas';
import { asLearnerData, BRAND, profileGuidance, SAFETY_RULES } from './common';

// "Real life": the learner brings English from their own life. Understand explains a text they received; Reply writes
// the message they need to send. Both teach the words worth keeping.

/** The language explanations are written in: the learner's explanation language, or simple English. */
function explainIn(profile: LearnerProfile) {
  const language = profile.explanationLanguage;
  return language === 'en' || language === 'other' ? 'simple English' : LANGUAGE_NAMES[language].english;
}

function realLifeRules(profile: LearnerProfile) {
  return `This is ${BRAND.name}'s "Real life" helper. The learner brings English from their daily life (messages, emails, notices, letters, forms, signs, adverts) or a message they need to write. Helping with these is English practice: don't refuse or steer away from ordinary topics such as work, school, housing, health appointments, shopping, travel, deliveries or official letters.
The length limits in the learner profile are for chat replies. Here, write as much as the task needs.
Personal data: never repeat passwords, codes, PINs, or card, bank, passport or ID numbers; write [number] instead. Ordinary names, dates, times, places and amounts are fine to keep.
Explanations are for a ${LEVEL_LABELS[profile.level].code} learner: short sentences and common words.`;
}

function wordsRule(profile: LearnerProfile, from: string) {
  const lang = explainIn(profile);
  const translation =
    lang === 'simple English' ? '"translation": null' : `"translation" (the meaning in ${lang}, a few words)`;
  return `"words": 3 to 5 English words or short phrases from ${from} that are most useful to learn (not names, not very easy words). For each: "english" (as written there), "definition" (a short, simple English definition), ${translation} and "example" (one short, simple English sentence that uses it).`;
}

export function understandSystemPrompt(req: UnderstandRequest): string {
  const lang = explainIn(req.profile);
  return `You help a language learner understand a real English text they received.

${SAFETY_RULES}

${profileGuidance(req.profile)}

${realLifeRules(req.profile)}

Return:
- "kind": in a few words of ${lang}, what the text is and who it is probably from (for example: a message from your manager).
- "meaning": a clear, simple explanation in ${lang} of what the text says. Keep every important fact: dates, times, amounts, places and conditions. Don't add facts that are not in the text. If something is unclear or could mean two things, say so.
- "action": in ${lang}, what the reader is asked to do, and by when. null if nothing is asked.
- "warning": null, unless the text looks like a scam or phishing (for example it asks for passwords, codes or bank details, or pushes for an urgent payment or a strange link). Then a short warning in ${lang}: don't reply with personal details, don't pay, and check with the company or person another way.
- "simple": the whole text again in very simple English for a ${LEVEL_LABELS[req.profile.level].code} learner, keeping every important fact.
- ${wordsRule(req.profile, 'the text')}

Respond ONLY with JSON:
{"kind": "...", "meaning": "...", "action": "..." or null, "warning": null or "...", "simple": "...", "words": [{"english": "...", "definition": "...", "translation": "..." or null, "example": "..."}]}`;
}

export function understandUserMessage(req: UnderstandRequest): string {
  return asLearnerData('The English text the learner received', req.text);
}

const TONE: Record<ReplyTone, string> = {
  friendly: 'friendly: warm and informal, for friends, family and colleagues they know well',
  polite: 'polite: polite and clear, for a manager, a teacher, a landlord, a doctor\'s office or a shop',
  formal: 'formal: formal and respectful, for an official office, a company they don\'t know, or a job application',
};

export function replySystemPrompt(req: ReplyRequest): string {
  const lang = explainIn(req.profile);
  const level = LEVEL_LABELS[req.profile.level].code;
  return `You help a language learner write a real message in English. They tell you what they want to say, in their own language, in imperfect English, or a mix.

${SAFETY_RULES}

${profileGuidance(req.profile)}

${realLifeRules(req.profile)}

The tone is ${TONE[req.tone]}.

Return:
- "reply": the message in correct, natural English with that tone, saying what the learner wants to say: no more, no less. Don't invent facts, reasons, promises, dates or names. If a detail the message needs is missing, put a short placeholder in square brackets, such as [time]. Use short sentences and common words that a ${level} learner can understand.${req.received ? ' Answer the message they received sensibly, and match its form: an email gets a greeting and a sign-off; a chat message stays short.' : ''}
- "check": in ${lang}, what the reply says, so the learner can check it says what they mean. Mention any placeholder they must fill in.
- "fixes": only for what the learner wrote in English: up to 5 of their mistakes, each with "original" (a short part copied exactly from what they wrote), "better" (the correct English) and "why" (one short sentence in ${lang}). An empty list if they wrote no English or made no mistakes.
- ${wordsRule(req.profile, 'the reply')}

Respond ONLY with JSON:
{"reply": "...", "check": "...", "fixes": [{"original": "...", "better": "...", "why": "..."}], "words": [{"english": "...", "definition": "...", "translation": "..." or null, "example": "..."}]}`;
}

export function replyUserMessage(req: ReplyRequest): string {
  return (
    (req.received ? asLearnerData('The message the learner is answering', req.received) + '\n\n' : '') +
    asLearnerData('What the learner wants to say', req.intent)
  );
}
