import { z } from "zod";

export const LengthEnum = z.enum(["short", "medium", "long"]);

export const GeneratePostsSchema = z.object({
  topic: z.string().min(3, "Topic must be at least 3 characters"),
  tone: z.string().optional(),
  targetAudience: z.string().optional(),
  length: LengthEnum.optional()
});

export type GeneratePostsInput = z.infer<typeof GeneratePostsSchema>;

export const PaginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10)
});

export type PaginationInput = z.infer<typeof PaginationSchema>;

export const SchedulePostSchema = z.object({
  generatedPostId: z.string().uuid(),
  ideaIndex: z.number().int().min(0),
  scheduledTime: z.string().datetime(),
  platform: z.literal("linkedin")
});

export type SchedulePostInput = z.infer<typeof SchedulePostSchema>;

export const CarouselRequestSchema = z.object({
  generatedPostId: z.string().uuid(),
  templateId: z.string().uuid()
});

export type CarouselRequestInput = z.infer<typeof CarouselRequestSchema>;
