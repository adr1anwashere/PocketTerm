import type {
  AidPackage,
  CurrencyCode,
  MonthlyProfile,
  SemesterEvent,
  ShockEvent,
  StudentPersona,
} from "./types";

const VALID_CURRENCIES = new Set<CurrencyCode>(["USD", "SGD", "EUR", "IDR"]);
const VALID_PERSONAS = new Set<StudentPersona["id"]>([
  "us-undergrad",
  "jakarta-student",
  "exchange-student",
]);

export interface ExportablePocketTermState {
  personaId: StudentPersona["id"];
  currency: CurrencyCode;
  monthlyProfile: MonthlyProfile;
  semesterEvents: SemesterEvent[];
  aidPackage: AidPackage;
  shocks: ShockEvent[];
  monthlySinkingFund: number;
  partTimeHoursPerWeek: number;
  monthlySavingsToTuition: number;
}

export interface PocketTermBackupEnvelope {
  app: "PocketTerm";
  version: 1;
  exportedAt: string;
  state: ExportablePocketTermState;
}

export function exportStateToJson(state: ExportablePocketTermState): string {
  const envelope: PocketTermBackupEnvelope = {
    app: "PocketTerm",
    version: 1,
    exportedAt: new Date().toISOString(),
    state,
  };
  return JSON.stringify(envelope, null, 2);
}

export type JsonImportResult =
  | { ok: true; state: ExportablePocketTermState }
  | { ok: false; error: string };

/**
 * Validates and parses an imported PocketTerm JSON backup.
 * Accepts either the versioned envelope or a raw state object.
 */
export function parseImportedJson(raw: string): JsonImportResult {
  if (!raw.trim()) {
    return { ok: false, error: "The uploaded file is empty." };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: "Invalid JSON syntax. Please upload a valid PocketTerm .json backup." };
  }

  if (!parsed || typeof parsed !== "object") {
    return { ok: false, error: "Backup file must contain a JSON object." };
  }

  const candidate =
    "state" in parsed && parsed.state && typeof parsed.state === "object"
      ? (parsed.state as Record<string, unknown>)
      : (parsed as Record<string, unknown>);

  const currency = candidate.currency as CurrencyCode;
  if (!VALID_CURRENCIES.has(currency)) {
    return { ok: false, error: "Unsupported or missing currency code (expected USD, SGD, EUR, or IDR)." };
  }

  const personaId = candidate.personaId as StudentPersona["id"];
  if (!VALID_PERSONAS.has(personaId)) {
    return { ok: false, error: "Missing or unrecognized persona ID in backup." };
  }

  const mp = candidate.monthlyProfile as Partial<MonthlyProfile> | undefined;
  if (
    !mp ||
    typeof mp.monthlyAllowance !== "number" ||
    !Number.isFinite(mp.monthlyAllowance) ||
    !Array.isArray(mp.fixedCosts) ||
    !Array.isArray(mp.categories)
  ) {
    return { ok: false, error: "Monthly profile data is incomplete or corrupted." };
  }

  if (!Array.isArray(candidate.semesterEvents) || !Array.isArray(candidate.shocks)) {
    return { ok: false, error: "Semester events or shock definitions are missing." };
  }

  const aid = candidate.aidPackage as Partial<AidPackage> | undefined;
  if (!aid || typeof aid.annualTuitionAndFees !== "number") {
    return { ok: false, error: "Tuition & aid package data is missing." };
  }

  return {
    ok: true,
    state: candidate as unknown as ExportablePocketTermState,
  };
}

function csvCell(value: string | number | boolean): string {
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Generates a clean spreadsheet-ready CSV summary of the student's monthly budget
 * and 16-week semester events.
 */
export function exportBudgetToCsv(state: ExportablePocketTermState): string {
  const rows: Array<Array<string | number | boolean>> = [
    ["Section", "Item", "Currency", "Amount", "Notes"],
    [
      "Monthly Income",
      "Monthly Allowance",
      state.currency,
      state.monthlyProfile.monthlyAllowance,
      `Day ${state.monthlyProfile.currentDayOfMonth}/${state.monthlyProfile.daysInMonth}`,
    ],
    [
      "Monthly Income",
      "Part-Time Income",
      state.currency,
      state.monthlyProfile.partTimeMonthlyIncome,
      `${state.partTimeHoursPerWeek} hrs/wk`,
    ],
    [
      "Monthly Spend",
      "Spent So Far (Weeks 1-2)",
      state.currency,
      state.monthlyProfile.spentSoFar,
      "Logged discretionary spend",
    ],
  ];

  for (const fc of state.monthlyProfile.fixedCosts) {
    rows.push(["Fixed Cost", fc.name, state.currency, -fc.amount, "Monthly fixed obligation"]);
  }

  for (const sp of state.monthlyProfile.upcomingSpikes) {
    rows.push(["Upcoming Spike", sp.name, state.currency, -sp.amount, `Week ${sp.week}`]);
  }

  for (const ev of state.semesterEvents) {
    rows.push([
      "Semester Event",
      ev.name,
      state.currency,
      ev.amount,
      `Week ${ev.week} (${ev.active ? "Active" : "Paused"})`,
    ]);
  }

  rows.push([
    "Education Financing",
    state.aidPackage.schoolName,
    state.currency,
    state.aidPackage.annualTuitionAndFees,
    `Grants: ${state.aidPackage.grantsAndScholarships}, Sub Loans: ${state.aidPackage.subsidizedLoans}, Unsub Loans: ${state.aidPackage.unsubsidizedLoans}`,
  ]);

  return rows.map((r) => r.map(csvCell).join(",")).join("\n");
}
