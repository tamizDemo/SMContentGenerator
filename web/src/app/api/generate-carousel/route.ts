import { NextResponse } from "next/server";

import { CarouselRequestSchema } from "@/lib/validators";
import { generateCarouselFromTemplate } from "@/services/carousel";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const parsed = CarouselRequestSchema.parse(payload);
    const result = await generateCarouselFromTemplate(parsed);

    return NextResponse.json({ data: result }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unable to generate carousel" },
      { status: 400 }
    );
  }
}
