import { convertFromUsd, convertToUsd } from "./currency";
import type { CurrencyCode, StudentPersona } from "./types";

/**
 * 1-Click Realistic Student Personas across USD, IDR, and SGD.
 * Every persona uses authentic local figures (never naive 1:1 symbol swaps).
 */
export const STUDENT_PERSONAS: Record<StudentPersona["id"], StudentPersona> = {
  "us-undergrad": {
    id: "us-undergrad",
    name: "Alex",
    subtitle: "US Undergrad · Aid + Campus Job",
    currency: "USD",
    monthlyProfile: {
      currency: "USD",
      monthlyAllowance: 550,
      partTimeMonthlyIncome: 300,
      currentDayOfMonth: 16,
      daysInMonth: 30,
      spentSoFar: 310,
      fixedCosts: [
        { id: "rent", name: "Shared Utilities & Dorm Fee", amount: 180 },
        { id: "transit", name: "Campus Transit Pass", amount: 45 },
        { id: "subs", name: "Phone & Study Subscriptions", amount: 35 },
      ],
      upcomingSpikes: [
        { id: "books", name: "Lab Manual & Textbooks", amount: 90, week: 3 },
      ],
      categories: [
        { id: "food", name: "Food & Essentials", minFloor: 70, priorityWeight: 5, spentSoFar: 150 },
        { id: "study", name: "Study & Tools", minFloor: 20, priorityWeight: 3, spentSoFar: 45 },
        { id: "social", name: "Social & Life", minFloor: 15, priorityWeight: 2, spentSoFar: 85 },
        { id: "buffer", name: "Emergency & Tuition Buffer", minFloor: 30, priorityWeight: 4, spentSoFar: 30 },
      ],
    },
    semesterEvents: [
      { id: "aid", name: "Financial Aid / Scholarship Drop", week: 1, amount: 1200, active: true },
      { id: "books", name: "Textbooks & Lab Software", week: 2, amount: -280, active: true },
      { id: "tuition1", name: "Tuition Installment #1", week: 6, amount: -950, active: true },
      { id: "midterm", name: "Midterm Study & Project Supplies", week: 9, amount: -160, active: true },
      { id: "tuition2", name: "Tuition Installment #2", week: 12, amount: -950, active: true },
    ],
    aidPackage: {
      schoolName: "Public State University (In-State)",
      annualTuitionAndFees: 24000,
      grantsAndScholarships: 11500,
      subsidizedLoans: 4500,
      unsubsidizedLoans: 5200,
      unsubsidizedApr: 0.065,
      outOfPocketGap: 2800,
    },
    shocks: [
      { id: "laptop", name: "Laptop Repair / Replacement", cost: 450, semesterProbability: 0.24, active: true },
      { id: "med", name: "Unexpected Clinic / Dental Bill", cost: 240, semesterProbability: 0.32, active: true },
      { id: "fee", name: "Sudden Course / Lab Fee Hike", cost: 160, semesterProbability: 0.38, active: false },
    ],
  },

  "jakarta-student": {
    id: "jakarta-student",
    name: "Raka",
    subtitle: "Jakarta College Student · Monthly Allowance",
    currency: "IDR",
    monthlyProfile: {
      currency: "IDR",
      monthlyAllowance: 3800000,
      partTimeMonthlyIncome: 700000,
      currentDayOfMonth: 16,
      daysInMonth: 30,
      spentSoFar: 1350000,
      fixedCosts: [
        { id: "kost", name: "Kost & Electricity Token", amount: 1450000 },
        { id: "transit", name: "MRT / TransJakarta / Fuel", amount: 300000 },
        { id: "data", name: "Mobile Data & Cloud Tools", amount: 150000 },
      ],
      upcomingSpikes: [
        { id: "project", name: "Lab Kit & Printing Spike", amount: 350000, week: 3 },
      ],
      categories: [
        { id: "food", name: "Food & Essentials", minFloor: 350000, priorityWeight: 5, spentSoFar: 750000 },
        { id: "study", name: "Study & Tools", minFloor: 100000, priorityWeight: 3, spentSoFar: 150000 },
        { id: "social", name: "Social & Hangouts", minFloor: 80000, priorityWeight: 2, spentSoFar: 350000 },
        { id: "buffer", name: "Emergency & UKT Savings", minFloor: 150000, priorityWeight: 4, spentSoFar: 100000 },
      ],
    },
    semesterEvents: [
      { id: "aid", name: "Semester Stipend / Scholarship", week: 1, amount: 5500000, active: true },
      { id: "books", name: "Textbooks & Course Modules", week: 2, amount: -950000, active: true },
      { id: "tuition1", name: "UKT / Tuition Installment #1", week: 6, amount: -4200000, active: true },
      { id: "midterm", name: "Midterm Project & Printing", week: 9, amount: -600000, active: true },
      { id: "tuition2", name: "UKT / Tuition Installment #2", week: 12, amount: -3800000, active: true },
    ],
    aidPackage: {
      schoolName: "National Public University (UKT)",
      annualTuitionAndFees: 16000000,
      grantsAndScholarships: 6000000,
      subsidizedLoans: 2500000,
      unsubsidizedLoans: 1500000,
      unsubsidizedApr: 0.06,
      outOfPocketGap: 6000000,
    },
    shocks: [
      { id: "laptop", name: "Laptop Repair / SSD Upgrade", cost: 2200000, semesterProbability: 0.24, active: true },
      { id: "med", name: "Unexpected Clinic / Dental Visit", cost: 900000, semesterProbability: 0.32, active: true },
      { id: "fee", name: "Sudden Lab / Field Trip Fee", cost: 650000, semesterProbability: 0.38, active: false },
    ],
  },

  "exchange-student": {
    id: "exchange-student",
    name: "Mei",
    subtitle: "Exchange Student · Fixed Stipend",
    currency: "SGD",
    monthlyProfile: {
      currency: "SGD",
      monthlyAllowance: 1450,
      partTimeMonthlyIncome: 250,
      currentDayOfMonth: 16,
      daysInMonth: 30,
      spentSoFar: 460,
      fixedCosts: [
        { id: "hall", name: "Campus Hall Residence", amount: 580 },
        { id: "mrt", name: "Student MRT Concession", amount: 90 },
        { id: "phone", name: "SIM Plan & Subscriptions", amount: 35 },
      ],
      upcomingSpikes: [
        { id: "books", name: "Course Reader & Materials", amount: 120, week: 3 },
      ],
      categories: [
        { id: "food", name: "Hawker & Campus Meals", minFloor: 140, priorityWeight: 5, spentSoFar: 220 },
        { id: "study", name: "Study & Software", minFloor: 30, priorityWeight: 3, spentSoFar: 60 },
        { id: "social", name: "Travel & Social", minFloor: 40, priorityWeight: 2, spentSoFar: 130 },
        { id: "buffer", name: "Emergency Buffer", minFloor: 60, priorityWeight: 4, spentSoFar: 50 },
      ],
    },
    semesterEvents: [
      { id: "aid", name: "Exchange Bursary Disbursement", week: 1, amount: 1800, active: true },
      { id: "books", name: "Textbooks & Orientation Fees", week: 2, amount: -320, active: true },
      { id: "tuition1", name: "Host Hall & Insurance Fee", week: 6, amount: -1250, active: true },
      { id: "midterm", name: "Regional Study Trip", week: 9, amount: -280, active: true },
      { id: "tuition2", name: "Semester Fee Installment #2", week: 12, amount: -1150, active: true },
    ],
    aidPackage: {
      schoolName: "Singapore Host University (Exchange)",
      annualTuitionAndFees: 29500,
      grantsAndScholarships: 14000,
      subsidizedLoans: 6500,
      unsubsidizedLoans: 4500,
      unsubsidizedApr: 0.055,
      outOfPocketGap: 4500,
    },
    shocks: [
      { id: "laptop", name: "Laptop Repair / Replacement", cost: 600, semesterProbability: 0.24, active: true },
      { id: "med", name: "Unexpected Clinic / Dental Bill", cost: 320, semesterProbability: 0.32, active: true },
      { id: "fee", name: "Sudden Course / Lab Fee Hike", cost: 220, semesterProbability: 0.38, active: false },
    ],
  },
};

export const PERSONA_LIST: StudentPersona[] = Object.values(STUDENT_PERSONAS);

/**
 * Scale a persona cleanly into another currency (e.g., switching USD -> EUR or IDR)
 * while preserving proportional financial ratios.
 */
export function convertPersonaCurrency(
  persona: StudentPersona,
  targetCurrency: CurrencyCode
): StudentPersona {
  if (persona.currency === targetCurrency) return persona;

  const scale = (amount: number): number => {
    const usd = convertToUsd(amount, persona.currency);
    const sign = usd < 0 ? -1 : 1;
    return sign * convertFromUsd(Math.abs(usd), targetCurrency);
  };

  return {
    ...persona,
    currency: targetCurrency,
    monthlyProfile: {
      ...persona.monthlyProfile,
      currency: targetCurrency,
      monthlyAllowance: scale(persona.monthlyProfile.monthlyAllowance),
      partTimeMonthlyIncome: scale(persona.monthlyProfile.partTimeMonthlyIncome),
      spentSoFar: scale(persona.monthlyProfile.spentSoFar),
      fixedCosts: persona.monthlyProfile.fixedCosts.map((c) => ({
        ...c,
        amount: scale(c.amount),
      })),
      upcomingSpikes: persona.monthlyProfile.upcomingSpikes.map((s) => ({
        ...s,
        amount: scale(s.amount),
      })),
      categories: persona.monthlyProfile.categories.map((cat) => ({
        ...cat,
        minFloor: scale(cat.minFloor),
        spentSoFar: scale(cat.spentSoFar),
      })),
    },
    semesterEvents: persona.semesterEvents.map((ev) => ({
      ...ev,
      amount: scale(ev.amount),
    })),
    aidPackage: {
      ...persona.aidPackage,
      annualTuitionAndFees: scale(persona.aidPackage.annualTuitionAndFees),
      grantsAndScholarships: scale(persona.aidPackage.grantsAndScholarships),
      subsidizedLoans: scale(persona.aidPackage.subsidizedLoans),
      unsubsidizedLoans: scale(persona.aidPackage.unsubsidizedLoans),
      outOfPocketGap: scale(persona.aidPackage.outOfPocketGap),
    },
    shocks: persona.shocks.map((sh) => ({
      ...sh,
      cost: scale(sh.cost),
    })),
  };
}
