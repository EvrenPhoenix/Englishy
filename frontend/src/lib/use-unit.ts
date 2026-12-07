import { useEffect, useState } from "react";
import { loadUnit, loadedUnit, type UnitContent } from "./unit-content";

/**
 * A unit's lessons, story and words. A unit that has downloaded before shows at once; otherwise `content` is
 * undefined while it downloads, and `failed` is true when the download failed (offline before the unit was ever
 * opened). `retry` tries again.
 */
export function useUnit(unitId: string | undefined) {
  const [state, setState] = useState<{
    unitId?: string;
    content?: UnitContent;
    failed?: boolean;
  }>({});
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!unitId) return;
    let active = true;
    loadUnit(unitId).then(
      (content) => active && setState({ unitId, content }),
      () => active && setState({ unitId, failed: true }),
    );
    return () => {
      active = false;
    };
  }, [unitId, attempt]);
  const mine = state.unitId === unitId ? state : {};
  const content = (unitId && loadedUnit(unitId)) || mine.content;
  return {
    content,
    failed: !content && mine.failed === true,
    retry: () => {
      setState({});
      setAttempt((n) => n + 1);
    },
  };
}
