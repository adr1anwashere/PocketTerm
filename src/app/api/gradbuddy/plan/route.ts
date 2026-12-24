import { NextRequest, NextResponse } from "next/server";

interface BorrowingEntry {
  amount?: number;
  year?: number;
  source?: string;
}

interface GradBuddyRawResponse {
  context?: {
    college_id?: string;
    college_name?: string;
    state?: string;
    housing?: string;
  };
  defaults?: {
    costs?: {
      tuition?: number;
      room_and_board?: number;
      other_expenses?: number;
      total?: number;
    };
    aid?: {
      grants?: number;
    };
    salary?: {
      amount?: number;
      major?: string;
    };
  };
  person?: {
    tuition?: number;
    room_and_board?: number;
    other_expenses?: number;
    starting_income?: number;
    federal_unsubsidized_rate?: number;
  };
  outcome?: {
    kind?: string;
    result?: {
      borrowing_strategy?: Record<string, BorrowingEntry>;
    };
  };
  explanation?: {
    kind?: string;
    title?: string;
    lead?: string;
    details?: string[];
  };
  result?: {
    total_borrowed?: number;
    total_cost?: number;
  };
  minimum?: {
    total_cost?: number;
  };
  link?: {
    url?: string;
  };
  error?: string;
  message?: string;
}

export async function POST(request: NextRequest) {
  let body: {
    college?: string | number;
    major?: string;
    state?: string;
    familyIncome?: number;
    studentContribution?: number;
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const college = body.college ?? 174066;
  const major = (body.major || "Economics").trim();
  const state = (body.state || "MN").trim().toUpperCase().slice(0, 2);
  const familyIncome = Math.max(0, Math.round(Number(body.familyIncome ?? 48000)));
  const studentContribution = Math.max(
    0,
    Math.round(Number(body.studentContribution ?? 0))
  );

  try {
    const upstream = await fetch("https://plan.gradbuddy.io/v1/plan", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "User-Agent": "PocketTerm/1.0 (CosmoHacks2026)",
      },
      body: JSON.stringify({
        partner: "pocketterm",
        person: {
          college,
          major,
          degree_type: "bachelors",
          state,
          family_income: familyIncome,
          student_employment_contribution: studentContribution,
        },
      }),
    });

    const raw = (await upstream.json()) as GradBuddyRawResponse;

    if (!upstream.ok) {
      return NextResponse.json(
        {
          error:
            raw.message ||
            raw.error ||
            `GradBuddy Plan API returned HTTP ${upstream.status}.`,
        },
        { status: upstream.status }
      );
    }

    const annualTotal =
      raw.defaults?.costs?.total ??
      (raw.person?.tuition ?? 0) +
        (raw.person?.room_and_board ?? 0) +
        (raw.person?.other_expenses ?? 0);
    const annualGrants = raw.defaults?.aid?.grants ?? 0;

    // Extract Year-1 (year === 0) subsidized vs. unsubsidized/private borrowing from borrowing_strategy
    const entries = Object.values(raw.outcome?.result?.borrowing_strategy ?? {});
    let year1Sub = 0;
    let year1Unsub = 0;
    for (const entry of entries) {
      if (entry.year === 0 && typeof entry.amount === "number") {
        if ((entry.source ?? "").toLowerCase().includes("subsidized") && !(entry.source ?? "").toLowerCase().includes("unsubsidized")) {
          year1Sub += entry.amount;
        } else {
          year1Unsub += entry.amount;
        }
      }
    }

    const outOfPocketGap = Math.max(
      0,
      Math.round(annualTotal - annualGrants - year1Sub - year1Unsub)
    );

    return NextResponse.json({
      outcomeKind: raw.outcome?.kind ?? raw.explanation?.kind ?? "plan",
      schoolName: raw.context?.college_name ?? "Selected College",
      state: raw.context?.state ?? state,
      major: raw.defaults?.salary?.major ?? major,
      startingSalaryUsd: Math.round(
        raw.defaults?.salary?.amount ?? raw.person?.starting_income ?? 0
      ),
      annualCostUsd: Math.round(annualTotal),
      annualGrantsUsd: Math.round(annualGrants),
      annualSubsidizedLoansUsd: Math.round(year1Sub),
      annualUnsubsidizedLoansUsd: Math.round(year1Unsub),
      outOfPocketGapUsd: outOfPocketGap,
      unsubsidizedApr: raw.person?.federal_unsubsidized_rate ?? 0.0652,
      totalBorrowedUsd: Math.round(raw.result?.total_borrowed ?? 0),
      totalRepayCostUsd: Math.round(raw.result?.total_cost ?? 0),
      minimumRepayCostUsd: Math.round(raw.minimum?.total_cost ?? 0),
      title: raw.explanation?.title ?? "GradBuddy Plan Generated",
      lead: raw.explanation?.lead ?? "",
      details: raw.explanation?.details ?? [],
      planUrl: raw.link?.url ?? null,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to reach GradBuddy Plan API right now." },
      { status: 502 }
    );
  }
}
