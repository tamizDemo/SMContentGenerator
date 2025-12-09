"use client";

import { Lightbulb, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import type { ContentIdea } from "@/types/content";

interface IdeaCardProps {
  idea: ContentIdea;
  ideaIndex: number;
  generatedPostId: string;
  hashtags: string[];
  imageSuggestions: string[];
  onSchedule: (ideaIndex: number) => void;
}

export function IdeaCard({
  idea,
  ideaIndex,
  generatedPostId,
  hashtags,
  imageSuggestions,
  onSchedule
}: IdeaCardProps) {
  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500">
            Idea {ideaIndex + 1}
          </p>
          <h3 className="text-lg font-semibold text-slate-900">{idea.title}</h3>
        </div>
        <div className="flex gap-2">
          <CopyButton value={idea.post_body} label="Copy post" />
          <Button variant="secondary" onClick={() => onSchedule(ideaIndex)}>
            Schedule
          </Button>
        </div>
      </div>

      <p className="text-sm text-slate-700 whitespace-pre-line">{idea.post_body}</p>

      <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/40">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <Lightbulb className="h-4 w-4" />
          Angle & CTA
        </div>
        <p className="mt-2 text-sm text-slate-600">{idea.angle}</p>
        <p className="mt-2 text-sm font-medium text-slate-900">CTA: {idea.cta}</p>
      </div>

      <div>
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
          <Sparkles className="h-4 w-4" /> Hashtags
          <CopyButton value={hashtags.join(" ")} label="Copy tags" />
        </div>
        <div className="flex flex-wrap gap-2">
          {hashtags.map((tag) => (
            <Badge key={`${generatedPostId}-${tag}`}>{tag}</Badge>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold text-slate-800">Image ideas</p>
        <ul className="mt-2 space-y-1 text-sm text-slate-600">
          {imageSuggestions.map((ideaText, idx) => (
            <li key={`${generatedPostId}-image-${idx}`}>• {ideaText}</li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
