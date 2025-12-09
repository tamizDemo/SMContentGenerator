import OpenAI from "openai";

import { getEnv, getFeatureFlags } from "@/lib/config";
import type { ContentIdea, GeneratedContent, GeneratePostParams } from "@/types/content";

const env = getEnv();
const featureFlags = getFeatureFlags();
const client = featureFlags.aiEnabled ? new OpenAI({ apiKey: env.OPENAI_API_KEY }) : null;

const responseSchema = {
  name: "LinkedInIdeas",
  schema: {
    type: "object",
    required: ["topic", "tone", "ideas", "hashtags", "image_suggestions"],
    properties: {
      topic: { type: "string" },
      tone: { type: "string" },
      target_audience: { type: "string" },
      length: { type: "string" },
      ideas: {
        type: "array",
        minItems: 3,
        items: {
          type: "object",
          required: ["title", "post_body", "angle", "cta"],
          properties: {
            title: { type: "string" },
            post_body: { type: "string" },
            angle: { type: "string" },
            cta: { type: "string" }
          }
        }
      },
      hashtags: {
        type: "array",
        minItems: 3,
        items: { type: "string" }
      },
      image_suggestions: {
        type: "array",
        minItems: 2,
        items: { type: "string" }
      }
    }
  }
};

export async function generateLinkedInContent(
  params: GeneratePostParams
): Promise<GeneratedContent> {
  if (!client) {
    return buildFallbackContent(params);
  }

  const prompt = buildPrompt(params);

  try {
    const response = await client.responses.create({
      model: env.OPENAI_MODEL ?? "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content:
            "You are a LinkedIn content strategist. Produce structured JSON for social posts."
        },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_schema", json_schema: responseSchema }
    });

    const raw = response.output_text?.[0];
    if (!raw) {
      throw new Error("Empty AI response");
    }

    const parsed = JSON.parse(raw) as AiResponse;
    return normalizeResponse(parsed, params.topic);
  } catch (error) {
    console.warn("AI generation failed, falling back", error);
    return buildFallbackContent(params);
  }
}

function buildPrompt({ topic, tone, targetAudience, length }: GeneratePostParams) {
  return `Generate three LinkedIn post ideas about "${topic}" with tone ${tone ?? "professional"}. Target audience: ${
    targetAudience ?? "general LinkedIn audience"
  }. Length preference: ${length ?? "medium"}. Respond with the JSON schema.`;
}

type AiResponse = {
  topic?: string;
  tone?: string;
  target_audience?: string;
  length?: string;
  ideas?: ContentIdea[];
  hashtags?: string[];
  image_suggestions?: string[];
};

function normalizeResponse(data: AiResponse | null | undefined, topic: string): GeneratedContent {
  const ideas = Array.isArray(data?.ideas) ? (data.ideas as ContentIdea[]).slice(0, 3) : [];
  const hashtags = Array.isArray(data?.hashtags)
    ? data.hashtags.filter((tag): tag is string => typeof tag === "string").slice(0, 8)
    : [];
  const imageSuggestions = Array.isArray(data?.image_suggestions)
    ? data.image_suggestions.filter((value): value is string => typeof value === "string").slice(0, 5)
    : [];

  return {
    topic: data?.topic ?? topic,
    tone: data?.tone ?? "professional",
    target_audience: data?.target_audience,
    length: data?.length,
    ideas,
    hashtags,
    image_suggestions: imageSuggestions
  } satisfies GeneratedContent;
}

function buildFallbackContent(params: GeneratePostParams): GeneratedContent {
  const base = params.topic;
  const tone = params.tone ?? "professional";
  const ideas = Array.from({ length: 3 }).map((_, idx) => ({
    title: `${base} insight #${idx + 1}`,
    post_body: `Here is a ${tone} perspective on ${base}. Share a concrete example, then close with a question to invite dialogue.`,
    angle: idx === 0 ? "playbook" : idx === 1 ? "story" : "data-backed POV",
    cta: "Comment with your experience or send a DM to keep the chat going."
  }));

  return {
    topic: base,
    tone,
    target_audience: params.targetAudience,
    length: params.length,
    ideas,
    hashtags: [
      `#${base.replace(/\s+/g, "")}`.slice(0, 30),
      "#LinkedIn",
      "#ContentMarketing"
    ],
    image_suggestions: [
      `${base} visual metaphor`,
      `${base} workflow diagram`
    ]
  };
}
