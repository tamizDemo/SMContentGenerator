"use client";

import * as React from "react";

import type { CarouselTemplate, GeneratedPost } from "@prisma/client";

import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { CarouselPreview } from "./carousel-preview";
import type { CarouselResult } from "@/types/content";

interface CarouselWorkbenchProps {
  templates: CarouselTemplate[];
  posts: GeneratedPost[];
}

export function CarouselWorkbench({ templates, posts }: CarouselWorkbenchProps) {
  const [templateId, setTemplateId] = React.useState(templates[0]?.id ?? "");
  const [postId, setPostId] = React.useState(posts[0]?.id ?? "");
  const [result, setResult] = React.useState<CarouselResult | null>(null);
  const [status, setStatus] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const templateOptions = templates.length
    ? templates.map((template) => ({ label: template.name, value: template.id }))
    : [{ label: "No templates available", value: "" }];
  const postOptions = posts.length
    ? posts.map((post) => ({ label: post.topic, value: post.id }))
    : [{ label: "No generated posts yet", value: "" }];

  const handleGenerate = async () => {
    if (!templateId || !postId) return;
    setIsLoading(true);
    setStatus(null);

    try {
      const response = await fetch("/api/generate-carousel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId, generatedPostId: postId })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message ?? "Unable to generate carousel");
      }

      const data = (await response.json()) as { data: CarouselResult };
      setResult(data.data);
      setStatus("Carousel ready — download or hand off to your designer.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Generation failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Template</label>
            <Select
              name="template"
              value={templateId}
              onChange={(event) => setTemplateId(event.target.value)}
              options={templateOptions}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Generated post</label>
            <Select
              name="generatedPost"
              value={postId}
              onChange={(event) => setPostId(event.target.value)}
              options={postOptions}
            />
          </div>
        </div>
        <Button onClick={handleGenerate} disabled={isLoading || !templateId || !postId}>
          {isLoading ? "Building carousel..." : "Generate carousel"}
        </Button>
        {status && <p className="text-sm text-slate-600">{status}</p>}
      </Card>

      <CarouselPreview slides={result?.slides ?? []} />
    </div>
  );
}
