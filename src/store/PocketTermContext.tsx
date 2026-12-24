"use client";

import * as React from "react";
import {
  convertFromUsd,
  convertPersonaCurrency,
  convertToUsd,
  STUDENT_PERSONAS,
  type BudgetCategory,
  type CurrencyCode,
  type MonthlyProfile,
  type SemesterEvent,
  type ShockEvent,
  type StudentPersona,
} from "@/engine";

const STORAGE_KEY = "pocketterm_state_v1";

export interface PocketTermState {
  personaId: StudentPersona["id"];
  currency: CurrencyCode;
  monthlyProfile: MonthlyProfile;
  semesterEvents: SemesterEvent[];
  aidPackage: StudentPersona["aidPackage"];
  shocks: ShockEvent[];
  /** Runway tab adjustable controls (stored in active currency) */
  monthlySinkingFund: number;
  partTimeHoursPerWeek: number;
  /** Lab tab adjustable control (stored in active currency) */
  monthlySavingsToTuition: number;
}

function buildInitialState(
  personaId: StudentPersona["id"] = "us-undergrad"
): PocketTermState {
  const persona = STUDENT_PERSONAS[personaId];
  return {
    personaId: persona.id,
    currency: persona.currency,
    monthlyProfile: persona.monthlyProfile,
    semesterEvents: persona.semesterEvents,
    aidPackage: persona.aidPackage,
    shocks: persona.shocks,
    monthlySinkingFund: convertFromUsd(60, persona.currency),
    partTimeHoursPerWeek: 6,
    monthlySavingsToTuition: convertFromUsd(75, persona.currency),
  };
}

interface PocketTermContextValue {
  state: PocketTermState;
  hydrated: boolean;
  selectPersona: (personaId: StudentPersona["id"]) => void;
  setCurrency: (currency: CurrencyCode) => void;
  updateMonthlyProfile: (
    updater: (prev: MonthlyProfile) => MonthlyProfile
  ) => void;
  updateCategoryWeight: (
    categoryId: string,
    weight: BudgetCategory["priorityWeight"]
  ) => void;
  toggleSemesterEvent: (eventId: string) => void;
  addSemesterEvent: (event: Omit<SemesterEvent, "id">) => void;
  setAidPackage: (aidPackage: StudentPersona["aidPackage"]) => void;
  setMonthlySinkingFund: (amount: number) => void;
  setPartTimeHoursPerWeek: (hours: number) => void;
  setMonthlySavingsToTuition: (amount: number) => void;
  toggleShock: (shockId: string) => void;
  resetToPreset: () => void;
  replaceState: (next: PocketTermState) => void;
}

const PocketTermContext = React.createContext<PocketTermContextValue | null>(
  null
);

export function PocketTermProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, setState] = React.useState<PocketTermState>(() =>
    buildInitialState("us-undergrad")
  );
  const [hydrated, setHydrated] = React.useState(false);

  // Hydrate from localStorage on client mount
  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PocketTermState>;
        if (parsed && parsed.monthlyProfile && parsed.currency) {
          setState((prev) => ({ ...prev, ...parsed }));
        }
      }
    } catch {
      // Ignore corrupt storage and fall back to default preset
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist changes after hydration
  React.useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in private browsing
    }
  }, [state, hydrated]);

  const selectPersona = React.useCallback((personaId: StudentPersona["id"]) => {
    setState(buildInitialState(personaId));
  }, []);

  const setCurrency = React.useCallback((nextCurrency: CurrencyCode) => {
    setState((prev) => {
      if (prev.currency === nextCurrency) return prev;
      const basePersona: StudentPersona = {
        id: prev.personaId,
        name: STUDENT_PERSONAS[prev.personaId].name,
        subtitle: STUDENT_PERSONAS[prev.personaId].subtitle,
        currency: prev.currency,
        monthlyProfile: prev.monthlyProfile,
        semesterEvents: prev.semesterEvents,
        aidPackage: prev.aidPackage,
        shocks: prev.shocks,
      };
      const converted = convertPersonaCurrency(basePersona, nextCurrency);
      const scale = (amount: number) =>
        convertFromUsd(convertToUsd(amount, prev.currency), nextCurrency);

      return {
        ...prev,
        currency: nextCurrency,
        monthlyProfile: converted.monthlyProfile,
        semesterEvents: converted.semesterEvents,
        aidPackage: converted.aidPackage,
        shocks: converted.shocks,
        monthlySinkingFund: scale(prev.monthlySinkingFund),
        monthlySavingsToTuition: scale(prev.monthlySavingsToTuition),
      };
    });
  }, []);

  const updateMonthlyProfile = React.useCallback(
    (updater: (prev: MonthlyProfile) => MonthlyProfile) => {
      setState((prev) => ({
        ...prev,
        monthlyProfile: updater(prev.monthlyProfile),
      }));
    },
    []
  );

  const updateCategoryWeight = React.useCallback(
    (categoryId: string, weight: BudgetCategory["priorityWeight"]) => {
      setState((prev) => ({
        ...prev,
        monthlyProfile: {
          ...prev.monthlyProfile,
          categories: prev.monthlyProfile.categories.map((cat) =>
            cat.id === categoryId ? { ...cat, priorityWeight: weight } : cat
          ),
        },
      }));
    },
    []
  );

  const toggleSemesterEvent = React.useCallback((eventId: string) => {
    setState((prev) => ({
      ...prev,
      semesterEvents: prev.semesterEvents.map((ev) =>
        ev.id === eventId ? { ...ev, active: !ev.active } : ev
      ),
    }));
  }, []);

  const addSemesterEvent = React.useCallback(
    (event: Omit<SemesterEvent, "id">) => {
      const id = `custom-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        semesterEvents: [...prev.semesterEvents, { ...event, id }].sort(
          (a, b) => a.week - b.week
        ),
      }));
    },
    []
  );

  const setAidPackage = React.useCallback(
    (aidPackage: StudentPersona["aidPackage"]) => {
      setState((prev) => ({ ...prev, aidPackage }));
    },
    []
  );

  const setMonthlySinkingFund = React.useCallback((amount: number) => {
    setState((prev) => ({ ...prev, monthlySinkingFund: Math.max(0, amount) }));
  }, []);

  const setPartTimeHoursPerWeek = React.useCallback((hours: number) => {
    setState((prev) => ({
      ...prev,
      partTimeHoursPerWeek: Math.max(0, Math.min(40, hours)),
    }));
  }, []);

  const setMonthlySavingsToTuition = React.useCallback((amount: number) => {
    setState((prev) => ({
      ...prev,
      monthlySavingsToTuition: Math.max(0, amount),
    }));
  }, []);

  const toggleShock = React.useCallback((shockId: string) => {
    setState((prev) => ({
      ...prev,
      shocks: prev.shocks.map((sh) =>
        sh.id === shockId ? { ...sh, active: !sh.active } : sh
      ),
    }));
  }, []);

  const resetToPreset = React.useCallback(() => {
    setState((prev) => buildInitialState(prev.personaId));
  }, []);

  const replaceState = React.useCallback((next: PocketTermState) => {
    setState(next);
  }, []);

  const value = React.useMemo<PocketTermContextValue>(
    () => ({
      state,
      hydrated,
      selectPersona,
      setCurrency,
      updateMonthlyProfile,
      updateCategoryWeight,
      toggleSemesterEvent,
      addSemesterEvent,
      setAidPackage,
      setMonthlySinkingFund,
      setPartTimeHoursPerWeek,
      setMonthlySavingsToTuition,
      toggleShock,
      resetToPreset,
      replaceState,
    }),
    [
      state,
      hydrated,
      selectPersona,
      setCurrency,
      updateMonthlyProfile,
      updateCategoryWeight,
      toggleSemesterEvent,
      addSemesterEvent,
      setAidPackage,
      setMonthlySinkingFund,
      setPartTimeHoursPerWeek,
      setMonthlySavingsToTuition,
      toggleShock,
      resetToPreset,
      replaceState,
    ]
  );

  return (
    <PocketTermContext.Provider value={value}>
      {children}
    </PocketTermContext.Provider>
  );
}

export function usePocketTerm() {
  const ctx = React.useContext(PocketTermContext);
  if (!ctx) {
    throw new Error("usePocketTerm must be used within a PocketTermProvider");
  }
  return ctx;
}
