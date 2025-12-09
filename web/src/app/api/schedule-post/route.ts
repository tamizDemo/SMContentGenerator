import { NextResponse } from "next/server";

import { SchedulePostSchema } from "@/lib/validators";
import { createScheduledPost } from "@/services/scheduler";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const parsed = SchedulePostSchema.parse(payload);
    const record = await createScheduledPost(parsed);

    return NextResponse.json({ id: record.id, status: record.status }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unable to schedule post" },
      { status: 400 }
    );
  }
}
