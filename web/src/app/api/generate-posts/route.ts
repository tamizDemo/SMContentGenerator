import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { GeneratePostsSchema } from "@/lib/validators";
import { generateLinkedInContent } from "@/services/ai";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const parsed = GeneratePostsSchema.parse(payload);

    const generation = await generateLinkedInContent({
      topic: parsed.topic,
      tone: parsed.tone,
      targetAudience: parsed.targetAudience,
      length: parsed.length
    });

    const record = await prisma.generatedPost.create({
      data: {
        topic: generation.topic,
        tone: generation.tone,
        targetAudience: generation.target_audience,
        length: generation.length,
        ideas: generation.ideas,
        hashtags: generation.hashtags,
        imageSuggestions: generation.image_suggestions
      }
    });

    return NextResponse.json({ id: record.id, data: generation }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unable to generate posts" },
      { status: 400 }
    );
  }
}
