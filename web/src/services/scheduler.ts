import { ScheduledStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import type { SchedulePostInput } from "@/lib/validators";
import type { ContentIdea } from "@/types/content";
import { postToLinkedIn } from "./linkedin";

export async function createScheduledPost(input: SchedulePostInput) {
  const generatedPost = await prisma.generatedPost.findUnique({
    where: { id: input.generatedPostId }
  });

  if (!generatedPost) {
    throw new Error("Generated post not found");
  }

  const ideas = generatedPost.ideas as ContentIdea[];
  if (!ideas[input.ideaIndex]) {
    throw new Error("Invalid idea index");
  }

  return prisma.scheduledPost.create({
    data: {
      generatedPostId: generatedPost.id,
      ideaIndex: input.ideaIndex,
      scheduledTime: new Date(input.scheduledTime),
      platform: input.platform,
      status: ScheduledStatus.PENDING
    }
  });
}

export async function processDueScheduledPosts(now = new Date()) {
  const due = await prisma.scheduledPost.findMany({
    where: {
      status: ScheduledStatus.PENDING,
      scheduledTime: { lte: now }
    },
    include: { generatedPost: true }
  });

  for (const job of due) {
    try {
      const idea = (job.generatedPost.ideas as ContentIdea[])[job.ideaIndex];
      if (!idea) {
        throw new Error("Idea not found on generated post");
      }

      const hashtags = Array.isArray(job.generatedPost.hashtags)
        ? (job.generatedPost.hashtags as string[])
        : [];

      const payload = {
        text: buildLinkedInText(idea, hashtags)
      };

      const result = await postToLinkedIn(payload);

      await prisma.scheduledPost.update({
        where: { id: job.id },
        data: {
          status: ScheduledStatus.POSTED,
          platformPostId: result.remotePostId,
          errorMessage: null
        }
      });
    } catch (error) {
      await prisma.scheduledPost.update({
        where: { id: job.id },
        data: {
          status: ScheduledStatus.FAILED,
          errorMessage: error instanceof Error ? error.message : "Unknown error"
        }
      });
    }
  }
}

function buildLinkedInText(idea: ContentIdea, hashtags: string[]) {
  const hashtagLine = hashtags.length ? `\n\n${hashtags.join(" ")}` : "";
  return `${idea.title}\n\n${idea.post_body}\n\n${idea.cta}${hashtagLine}`;
}
