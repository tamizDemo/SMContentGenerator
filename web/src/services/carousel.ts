import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import type { CarouselRequestInput } from "@/lib/validators";
import type { CarouselResult, ContentIdea } from "@/types/content";

export async function generateCarouselFromTemplate(
  input: CarouselRequestInput
): Promise<CarouselResult> {
  const [generatedPost, template] = await Promise.all([
    prisma.generatedPost.findUnique({ where: { id: input.generatedPostId } }),
    prisma.carouselTemplate.findUnique({ where: { id: input.templateId } })
  ]);

  if (!generatedPost) {
    throw new Error("Generated post not found");
  }

  if (!template) {
    throw new Error("Template not found");
  }

  const schema = template.schema as TemplateSchema;
  if (!schema?.slides?.length) {
    throw new Error("Template schema does not contain slides");
  }

  const primaryIdea = (generatedPost.ideas as ContentIdea[])[0];

  const slides = schema.slides.map((slide, index) => ({
    type: slide.type,
    fields: buildFields(slide.fields, primaryIdea, generatedPost, index)
  }));

  const draft = await prisma.carouselDraft.create({
    data: {
      generatedPostId: generatedPost.id,
      templateId: template.id,
      content: slides as unknown as Prisma.JsonValue
    }
  });

  return {
    templateId: template.id,
    generatedPostId: generatedPost.id,
    slides: draft.content as CarouselResult["slides"]
  };
}

type TemplateSchema = {
  slides: {
    type: string;
    fields: string[];
  }[];
};

function buildFields(
  fields: string[],
  idea: ContentIdea | undefined,
  post: { topic: string; targetAudience: string | null; ideas: Prisma.JsonValue },
  index: number
) {
  const result: Record<string, string> = {};
  for (const fieldName of fields) {
    result[fieldName] = resolveField(fieldName, idea, post, index);
  }
  return result;
}

function resolveField(
  fieldName: string,
  idea: ContentIdea | undefined,
  post: { topic: string; targetAudience: string | null; ideas: Prisma.JsonValue },
  index: number
): string {
  const normalized = fieldName.toLowerCase();

  if (!idea) {
    return fallbackFromField(normalized, post, index);
  }

  if (normalized.includes("headline")) return idea.title;
  if (normalized.includes("subheadline")) return idea.angle;
  if (normalized.includes("pain") || normalized.includes("challenge")) {
    return idea.angle;
  }
  if (normalized.includes("story")) return idea.post_body.split(".")[0] ?? idea.post_body;
  if (normalized.includes("cta")) return idea.cta;
  if (normalized.includes("steps") || normalized.includes("bullet")) {
    return `• Insight ${index + 1}: ${idea.post_body}`;
  }
  if (normalized.includes("takeaway")) {
    return `Remember: ${idea.cta}`;
  }

  return idea.post_body;
}

function fallbackFromField(
  fieldName: string,
  post: { topic: string; targetAudience: string | null },
  index: number
) {
  if (fieldName.includes("headline")) {
    return `${post.topic} insight #${index + 1}`;
  }

  if (fieldName.includes("cta")) {
    return "Save this carousel for later and share it with your team.";
  }

  return post.targetAudience
    ? `What this means for ${post.targetAudience}`
    : `Key idea ${index + 1}`;
}
