"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SchedulerModal } from "@/components/scheduler/scheduler-modal";
import { IdeaCard } from "./idea-card";
import type { GeneratedContent } from "@/types/content";

const toneOptions = [
  { label: "Professional", value: "professional" },
  { label: "Casual", value: "casual" },
  { label: "Storytelling", value: "storytelling" },
  { label: "Technical", value: "technical" }
];

const lengthOptions = [
  { label: "Short", value: "short" },
  { label: "Medium", value: "medium" },
  { label: "Long", value: "long" }
];

interface GeneratorFormProps {
  prefillTopic?: string;
}

interface GenerationResponse {
  id: string;
  data: GeneratedContent;
}

export function GeneratorForm({ prefillTopic }: GeneratorFormProps) {
  const [formState, setFormState] = React.useState({
    topic: prefillTopic ?? "How AI is reshaping product management",
    tone: toneOptions[0].value,
    targetAudience: "Product leaders",
    length: lengthOptions[1].value
  });

  React.useEffect(() => {
    if (prefillTopic) {
      setFormState((prev) => ({ ...prev, topic: prefillTopic }));
    }
  }, [prefillTopic]);

  const [result, setResult] = React.useState<GenerationResponse | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [schedulerState, setSchedulerState] = React.useState<{
    open: boolean;
    ideaIndex: number | null;
  }>({ open: false, ideaIndex: null });

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/generate-posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formState)
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message ?? "Generation failed");
      }

      const data = (await response.json()) as GenerationResponse;
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to generate posts");
    } finally {
      setIsSubmitting(false);
    }
  };

  const openScheduler = (ideaIndex: number) => {
    setSchedulerState({ open: true, ideaIndex });
  };

  const closeScheduler = () => setSchedulerState({ open: false, ideaIndex: null });

  return (
    <div className="space-y-10">
      <Card>
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Topic</label>
            <Input
              name="topic"
              value={formState.topic}
              onChange={handleChange}
              placeholder="What do you want to talk about?"
              required
            />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Tone</label>
              <Select name="tone" value={formState.tone} onChange={handleChange} options={toneOptions} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Length</label>
              <Select
                name="length"
                value={formState.length}
                onChange={handleChange}
                options={lengthOptions}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Target audience</label>
              <Input
                name="targetAudience"
                value={formState.targetAudience}
                onChange={handleChange}
                placeholder="e.g. product leaders, data scientists"
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <Button type="submit" disabled={isSubmitting} className="w-full md:w-auto">
            {isSubmitting ? "Generating..." : "Generate ideas"}
          </Button>
        </form>
      </Card>

      {result && (
        <div className="space-y-6">
          <div>
            <p className="text-sm uppercase tracking-wide text-slate-500">Generated for</p>
            <h2 className="text-2xl font-semibold text-slate-900">{result.data.topic}</h2>
          </div>
          <div className="space-y-4">
            {result.data.ideas.map((idea, idx) => (
              <IdeaCard
                key={`${result.id}-${idx}`}
                idea={idea}
                ideaIndex={idx}
                generatedPostId={result.id}
                hashtags={result.data.hashtags ?? []}
                imageSuggestions={result.data.image_suggestions ?? []}
                onSchedule={openScheduler}
              />
            ))}
          </div>
        </div>
      )}

      <SchedulerModal
        open={schedulerState.open}
        ideaIndex={schedulerState.ideaIndex}
        generatedPostId={result?.id ?? null}
        onClose={closeScheduler}
      />
    </div>
  );
}
