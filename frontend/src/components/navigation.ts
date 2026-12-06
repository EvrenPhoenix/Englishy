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
  type LucideIcon,
} from "lucide-react";
import type { MessageKey } from "../i18n/provider";

/** Every page with its own address (`/<id>`) and its icon. The router makes one route for each. */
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

/**
 * The five places in the main navigation. Each owns the pages under its addresses; a place with tabs shows them
 * at the top of those pages. Labels are message keys.
 */
export interface Place {
  id: Destination;
  icon: LucideIcon;
  owns: Destination[];
  tabs?: { to: Destination; label: MessageKey }[];
}
export const places: Place[] = [
  { id: "home", icon: House, owns: ["home"] },
  {
    id: "learn",
    icon: GraduationCap,
    owns: ["learn", "grammar"],
    tabs: [
      { to: "learn", label: "nav.course" },
      { to: "grammar", label: "nav.grammar" },
    ],
  },
  {
    id: "practise",
    icon: Dumbbell,
    owns: ["practise", "vocabulary"],
    tabs: [
      { to: "practise", label: "nav.exercises" },
      { to: "vocabulary", label: "nav.vocabulary" },
    ],
  },
  { id: "reallife", icon: MailOpen, owns: ["reallife"] },
  {
    id: "tutor",
    icon: Sparkles,
    owns: ["tutor", "conversation", "writing"],
    tabs: [
      { to: "tutor", label: "nav.newChat" },
      { to: "conversation", label: "nav.conversation" },
      { to: "writing", label: "nav.writing" },
    ],
  },
];
/** The profile menu: everything about you and the app. */
export const accountLinks: Destination[] = ["progress", "settings", "ownkey", "help"];

/** The place and the page an address belongs to, e.g. "/grammar/articles" → Learn, Grammar. */
export function placeOf(pathname: string) {
  const page = pathname.split("/")[1] as Destination;
  return { place: places.find((place) => place.owns.includes(page)), page };
}
