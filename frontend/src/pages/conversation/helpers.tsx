import { type ReactNode } from "react";
import { type Scenario } from "../../../../shared/scenarios";

/** The partner's first name when the role starts with one ("Maria, a waiter…"). */
export function partnerName(scenario: Scenario) {
  const first = scenario.aiRole.split(",")[0].trim();
  return /^[A-Z]/.test(first) && first.length <= 20 ? first : undefined;
}

export function ScrollPage({ children }: { children: ReactNode }) {
  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-2xl px-4 pt-6 pb-16 sm:px-6 lg:pt-10">
        {children}
      </div>
    </div>
  );
}
