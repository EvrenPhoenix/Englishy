import { useMemo } from "react";
import { usePreferences } from "../components/PreferencesProvider";
import { progressStores, readProgressRecords } from "./database";
import { todayPlan } from "./today-plan";
import { useAiStatus } from "./use-ai-status";
import { useOnline } from "./use-online";
import { useStoredValue } from "./use-stored-value";

/** The learner's records and today's plan, kept up to date as they change; undefined while loading. */
export function useTodayPlan() {
  const { prefs } = usePreferences();
  const records = useStoredValue(progressStores, readProgressRecords, undefined);
  const ai = useAiStatus();
  const online = useOnline();
  // Until the AI status is known, plan the role-play: it is available for most learners.
  const canRolePlay = online && ai?.available !== false;
  return useMemo(
    () =>
      records && {
        records,
        plan: todayPlan(records, prefs.level, canRolePlay),
      },
    [records, prefs.level, canRolePlay],
  );
}
