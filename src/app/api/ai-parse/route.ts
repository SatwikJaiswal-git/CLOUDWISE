import { NextRequest, NextResponse } from "next/server";
import { parseWorkloadFromPlainEnglish } from "@/lib/ai-parser";
import { aiParseRequestSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = aiParseRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const aiResult = await parseWorkloadFromPlainEnglish(parsed.data.description);
  return NextResponse.json(aiResult, { status: 200 });
}
