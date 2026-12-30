import { NextResponse } from "next/server";
import { PROJECT_IDENTITY } from "@/config/cloudwise";

export const dynamic = "force-dynamic";

export async function GET() {
  const rollNo = process.env.ROLL_NO || PROJECT_IDENTITY.defaultRollNo;
  const problem = Number(process.env.PROBLEM_NUMBER || PROJECT_IDENTITY.problemNumber);
  const commit =
    process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ||
    process.env.BUILD_COMMIT_SHA ||
    "dev";

  return NextResponse.json({
    roll_no: rollNo,
    problem,
    commit,
  });
}
