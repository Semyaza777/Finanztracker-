"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useReducer, useRef, type ReactNode } from "react";
import { createRepository, type LifeOSRepository } from "@/lib/data";
import { toISODate } from "@/lib/date";
import { createDemoData } from "@/lib/demo-data";
import { createId } from "@/lib/id";
import type { CollectionKey, EntityMap, ID, ISODate, LifeOSData, NewEntity, Settings } from "@/lib/types";
import { useToast } from "@/components/ui/toast";

type Status = "loading" | "ready" | "error";

interface State {
  status: Status;
  error: string | null;
  data: LifeOSData | null;
  /** Local "today", only known in the browser. */
  today: ISODate;
}

type Action =
  | { type: "loading" }
  | { type: "loaded"; data: LifeOSData; today: ISODate }
  | { type: "failed"; error: string }
  | { type: "replace"; data: LifeOSData }
  | { type: "create"; key: CollectionKey; item: EntityMap[CollectionKey] }
  | { type: "update"; key: CollectionKey; id: ID; patch: Partial<EntityMap[CollectionKey]> }
  | { type: "remove"; key: CollectionKey; id: ID }
  | { type: "settings"; settings: Settings };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "loading":
      return { ...state, status: "loading", error: null };
    case "loaded":
      return { status: "ready", error: null, data: action.data, today: action.today };
    case "failed":
      return { ...state, status: "error", error: action.error };
    case "replace":
      return { ...state, data: action.data };
  }
  if (!state.data) return state;
  const data = state.data;
  switch (action.type) {
    case "create":
      return { ...state, data: { ...data, [action.key]: [action.item, ...data[action.key]] } };
    case "update":
      return {
        ...state,
        data: {
          ...data,
          [action.key]: (data[action.key] as { id: ID }[]).map((e) => (e.id === action.id ? { ...e, ...action.patch } : e)),
        },
      };
    case "remove":
      return { ...state, data: { ...data, [action.key]: (data[action.key] as { id: ID }[]).filter((e) => e.id !== action.id) } };
    case "settings":
      return { ...state, data: { ...data, settings: action.settings } };
  }
}

const EMPTY: Omit<LifeOSData, "settings"> = { tasks: [], events: [], transactions: [], goals: [], habits: [], workouts: [] };

interface StoreValue extends State {
  retry: () => void;
  create: <K extends CollectionKey>(key: K, item: NewEntity<K>) => Promise<EntityMap[K]>;
  update: <K extends CollectionKey>(key: K, id: ID, patch: Partial<EntityMap[K]>) => Promise<void>;
  remove: <K extends CollectionKey>(key: K, id: ID) => Promise<void>;
  saveSettings: (settings: Settings) => Promise<void>;
  loadDemoData: () => Promise<void>;
  clearAllData: () => Promise<void>;
}

const StoreContext = createContext<StoreValue | null>(null);

export function LifeOSProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { status: "loading", error: null, data: null, today: "" });
  const repoRef = useRef<LifeOSRepository | null>(null);
  const stateRef = useRef(state);
  useLayoutEffect(() => {
    stateRef.current = state;
  });
  const toast = useToast();

  const load = useCallback(async () => {
    dispatch({ type: "loading" });
    try {
      repoRef.current ??= createRepository();
      const today = toISODate(new Date());
      let data = await repoRef.current.load();
      if (!data) {
        data = createDemoData(today);
        await repoRef.current.replaceAll(data);
      }
      dispatch({ type: "loaded", data, today });
    } catch (e) {
      dispatch({ type: "failed", error: e instanceof Error ? e.message : "Unbekannter Fehler" });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  /** Applies a change optimistically and rolls back if persisting fails. */
  const commit = useCallback(
    async (action: Action, persist: (repo: LifeOSRepository) => Promise<void>) => {
      const previous = stateRef.current.data;
      dispatch(action);
      try {
        await persist(repoRef.current!);
      } catch (e) {
        if (previous) dispatch({ type: "replace", data: previous });
        toast.show({ tone: "error", message: e instanceof Error ? e.message : "Änderungen konnten nicht gespeichert werden." });
        throw e;
      }
    },
    [toast],
  );

  const value = useMemo<StoreValue>(
    () => ({
      ...state,
      retry: load,
      async create(key, input) {
        const item = { ...input, id: createId() } as EntityMap[typeof key];
        await commit({ type: "create", key, item }, (r) => r.create(key, item));
        return item;
      },
      update: (key, id, patch) => commit({ type: "update", key, id, patch }, (r) => r.update(key, id, patch)),
      remove: (key, id) => commit({ type: "remove", key, id }, (r) => r.remove(key, id)),
      saveSettings: (settings) => commit({ type: "settings", settings }, (r) => r.saveSettings(settings)),
      async loadDemoData() {
        const data = createDemoData(state.today || toISODate(new Date()));
        await commit({ type: "replace", data }, (r) => r.replaceAll(data));
      },
      async clearAllData() {
        const data = { ...EMPTY, settings: { ...stateRef.current.data!.settings, demoMode: false } };
        await commit({ type: "replace", data }, (r) => r.replaceAll(data));
      },
    }),
    [state, load, commit],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useLifeOS(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useLifeOS must be used inside <LifeOSProvider>");
  return ctx;
}

/** Convenience hook for components rendered only once data is ready. */
export function useLifeOSData() {
  const store = useLifeOS();
  if (!store.data) throw new Error("useLifeOSData called before data was loaded");
  return { ...store, data: store.data };
}
