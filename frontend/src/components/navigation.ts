import {
  BookBookmark,
  ChartLine,
  CircleQuestionMark,
  Dumbbell,
  GraduationCap,
  House,
  KeyRound,
  Library,
  MailOpen,
  MessageCircle,
  PenLine,
  Settings,
  Sparkles,
} from "lucide-react";

export const navItems = {
  home: House,
  reallife: MailOpen,
  learn: GraduationCap,
  practise: Dumbbell,
  vocabulary: BookBookmark,
  grammar: Library,
  tutor: Sparkles,
  conversation: MessageCircle,
  writing: PenLine,
  ownkey: KeyRound,
  progress: ChartLine,
  settings: Settings,
  help: CircleQuestionMark,
};
export type Destination = keyof typeof navItems;
export const learnLinks: Destination[] = [
  "home",
  "reallife",
  "learn",
  "practise",
  "vocabulary",
  "grammar",
];
export const aiLinks: Destination[] = ["tutor", "conversation", "writing"];
/** The sidebar's own section: AI that runs from this device with the learner's own key. */
export const ownKeyLinks: Destination[] = ["ownkey"];
export const accountLinks: Destination[] = ["progress", "settings", "help"];
export const bottomLinks: Destination[] = [
  "home",
  "learn",
  "tutor",
  "practise",
];
