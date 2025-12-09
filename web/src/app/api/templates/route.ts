import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const templates = await prisma.carouselTemplate.findMany({
      orderBy: { createdAt: "asc" }
    });
    return NextResponse.json({ data: templates });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Unable to load templates" }, { status: 500 });
  }
}
