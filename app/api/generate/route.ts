import { NextResponse } from "next/server";
import { runGenerationJob } from "@/lib/engine";
import { createJob, serializeJob } from "@/lib/jobs";
import { generateRequestSchema } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const input = generateRequestSchema.safeParse(await request.json());
    if (!input.success) {
      return NextResponse.json({ error: input.error.issues[0].message }, { status: 400 });
    }

    const job = createJob(input.data);

    void runGenerationJob(job.id);

    return NextResponse.json(serializeJob(job), { status: 202 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid generation request.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
