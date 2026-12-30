import { NextRequest, NextResponse } from "next/server";
import {
  createScenario,
  DatabaseNotConfiguredError,
  isDatabaseConfigured,
  listScenarios,
} from "@/lib/db";
import { estimateWorkload } from "@/lib/engine";
import { saveScenarioSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { scenarios: [], databaseConfigured: false },
      { status: 200 }
    );
  }

  try {
    const scenarios = await listScenarios(50);
    return NextResponse.json(
      { scenarios, databaseConfigured: true },
      { status: 200 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load scenarios.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = saveScenarioSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const result = estimateWorkload(parsed.data);
    const saved = await createScenario(parsed.data, result);
    return NextResponse.json(saved, { status: 201 });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    const message =
      err instanceof Error ? err.message : "Failed to save scenario.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
