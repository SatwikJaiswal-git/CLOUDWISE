import { NextRequest, NextResponse } from "next/server";
import {
  DatabaseNotConfiguredError,
  deleteScenarioById,
  getScenarioById,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!id || id.length > 40) {
    return NextResponse.json({ error: "Invalid scenario ID." }, { status: 400 });
  }

  try {
    const scenario = await getScenarioById(id);
    if (!scenario) {
      return NextResponse.json({ error: "Scenario not found." }, { status: 404 });
    }
    return NextResponse.json(scenario, { status: 200 });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    const message =
      err instanceof Error ? err.message : "Failed to fetch scenario.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!id || id.length > 40) {
    return NextResponse.json({ error: "Invalid scenario ID." }, { status: 400 });
  }

  try {
    const deleted = await deleteScenarioById(id);
    if (!deleted) {
      return NextResponse.json({ error: "Scenario not found." }, { status: 404 });
    }
    return NextResponse.json({ deleted: true, id }, { status: 200 });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    const message =
      err instanceof Error ? err.message : "Failed to delete scenario.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
