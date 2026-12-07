import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { BRAND } from "../../../shared/brand";
import { LANGUAGE_NAMES, type UiLanguage } from "../../../shared/constants";
import en from "./locales/en.json";
import { usePreferences } from "../components/PreferencesProvider";

export type MessageKey = keyof typeof en;
type Dictionary = Partial<Record<MessageKey, string>>;
type Translate = (
  key: MessageKey,
  values?: Record<string, string | number>,
) => string;
const dictionaries = import.meta.glob<{ default: Dictionary }>([
  "./locales/*.json",
  "!./locales/en.json",
]);
function format(
  messages: Dictionary,
  key: MessageKey,
  values?: Record<string, string | number>,
) {
  const args: Record<string, string | number> = {
    brand: BRAND.name,
    tutor: BRAND.tutorName,
    ...values,
  };
  return (messages[key] ?? en[key] ?? key).replace(
    /\{(\w+)\}/g,
    (placeholder, name) => (name in args ? String(args[name]) : placeholder),
  );
}
/** The messages of the language the app shows now, for text made outside components. */
let shown: Dictionary = en;
/** Translates outside React (messages made in lib code, the error boundary), in the language the app shows now. */
export const translate: Translate = (key, values) =>
  format(shown, key, values);
const Context = createContext<Translate>(translate);
/** A language as a lang attribute: Chinese is Simplified Chinese. */
const langAttribute = (language: UiLanguage) =>
  language === "zh" ? "zh-Hans" : language;
/** The locale for dates and times (Intl) in the app's language: the browser's own variant of that language if it lists
 * one (en-GB, pt-PT), so dates come in the order the learner is used to, with Western digits like the numbers in the
 * app's text. Chinese stays Simplified, like the app. */
function intlLocale(language: UiLanguage) {
  const base = langAttribute(language);
  const own =
    language === "zh"
      ? undefined
      : navigator.languages.find(
          (tag) => tag.split("-")[0].toLowerCase() === language,
        );
  try {
    return new Intl.Locale(own ?? base, { numberingSystem: "latn" }).toString();
  } catch {
    return `${base}-u-nu-latn`;
  }
}
/** The app's language as a lang attribute, and its locale for dates and times. */
const LocaleContext = createContext({ lang: "en", locale: "en-u-nu-latn" });
export function LanguageProvider({ children }: { children: ReactNode }) {
  const {
    prefs: { uiLanguage },
  } = usePreferences();
  const [state, setState] = useState<{
    language: UiLanguage;
    messages: Dictionary;
  }>({ language: "en", messages: en });
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const messages =
          uiLanguage === "en"
            ? en
            : (await dictionaries[`./locales/${uiLanguage}.json`]()).default;
        if (active) {
          shown = messages;
          setState({ language: uiLanguage, messages });
        }
      } catch {
        if (active) {
          shown = en;
          setState({ language: "en", messages: en });
        }
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [uiLanguage]);
  useEffect(() => {
    document.documentElement.lang = langAttribute(state.language);
    document.documentElement.dir = LANGUAGE_NAMES[state.language].rtl
      ? "rtl"
      : "ltr";
  }, [state.language]);
  const shownLanguage = useMemo(
    () => ({
      lang: langAttribute(state.language),
      locale: intlLocale(state.language),
    }),
    [state.language],
  );
  const t: Translate = (key, values) => format(state.messages, key, values);
  return (
    <Context.Provider value={t}>
      <LocaleContext.Provider value={shownLanguage}>
        {children}
      </LocaleContext.Provider>
    </Context.Provider>
  );
}
export const useTranslate = () => useContext(Context);
/** The locale to format dates and times with, in the language the app shows now. */
export const useIntlLocale = () => useContext(LocaleContext).locale;
/** The language the app shows now, as a lang attribute: for its own words inside text in another language. */
export const useUiLang = () => useContext(LocaleContext).lang;
