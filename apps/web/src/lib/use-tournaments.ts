"use client";

import { useMemo, useSyncExternalStore } from "react";
import { getServerSnapshot, getSnapshot, parseAll, subscribe, type Tournament } from "./tournaments";

/** All tournaments saved in this browser; `null` until the browser store has been read. */
export function useTournaments(): Tournament[] | null {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return useMemo(() => (raw === undefined ? null : parseAll(raw)), [raw]);
}
