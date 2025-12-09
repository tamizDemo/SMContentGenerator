export type ToneOption = "professional" | "casual" | "storytelling" | "technical";
export type LengthOption = "short" | "medium" | "long";

export interface ContentIdea {
  title: string;
  post_body: string;
  angle: string;
  cta: string;
}

export interface GeneratedContent {
  topic: string;
  tone: ToneOption | string;
  target_audience?: string;
  length?: LengthOption | string;
  ideas: ContentIdea[];
  hashtags: string[];
  image_suggestions: string[];
}

export interface GeneratePostParams {
  topic: string;
  tone?: string;
  targetAudience?: string;
  length?: string;
}

export interface CarouselSlide {
  type: string;
  fields: Record<string, string>;
}

export interface CarouselResult {
  templateId: string;
  generatedPostId: string;
  slides: CarouselSlide[];
}
