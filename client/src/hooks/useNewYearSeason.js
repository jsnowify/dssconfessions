import { useEffect, useState } from "react";

// The note disappears after the first week of January, Philippine time.
export const NEW_YEAR_END = Date.parse("2027-01-08T00:00:00+08:00");
const MAX_TIMEOUT = 2 ** 31 - 1;

export function useNewYearSeason() {
  const [active, setActive] = useState(() => Date.now() < NEW_YEAR_END);
  useEffect(() => {
    if (!active) return;
    // Also remove it from tabs that stay open past the deadline.
    let timer;
    const check = () => {
      const left = NEW_YEAR_END - Date.now();
      if (left <= 0) setActive(false);
      else timer = setTimeout(check, Math.min(left, MAX_TIMEOUT));
    };
    check();
    return () => clearTimeout(timer);
  }, [active]);
  return active;
}
