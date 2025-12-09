import { NextResponse } from "next/server";

import { processDueScheduledPosts } from "@/services/scheduler";

export async function POST() {
  try {
    await processDueScheduledPosts();
    return NextResponse.json({ status: "processed" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Job runner failed" }, { status: 500 });
  }
}
