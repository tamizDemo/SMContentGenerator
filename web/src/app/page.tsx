import type { Metadata } from "next";

import { GeneratorForm } from "@/components/generator/generator-form";

export const metadata: Metadata = {
  title: "LinkedIn Content Lab | Generator"
};

interface HomeProps {
  searchParams?: {
    prefill?: string;
  };
}

export default function Home({ searchParams }: HomeProps) {
  const prefillTopic = searchParams?.prefill ? decodeURIComponent(searchParams.prefill) : undefined;

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-12 px-4 py-12">
      <section className="space-y-4 text-center md:text-left">
        <p className="text-sm uppercase tracking-[0.3em] text-blue-600">Phase 1 · MVP ready</p>
        <h1 className="text-4xl font-semibold text-slate-900 md:text-5xl">
          Social media content generator for LinkedIn power users
        </h1>
        <p className="text-lg text-slate-600 md:max-w-3xl">
          Turn any topic into structured LinkedIn post ideas, ready-to-use hashtags, image prompts, and a scheduling
          workflow that scales into carousels and auto-posting.
        </p>
        <div className="flex flex-wrap justify-center gap-6 text-sm text-slate-600 md:justify-start">
          <div>
            <p className="text-2xl font-semibold text-slate-900">3x</p>
            Faster campaign ideation
          </div>
          <div>
            <p className="text-2xl font-semibold text-slate-900">Phase 2</p>
            Scheduler · Carousels · API hooks
          </div>
        </div>
      </section>

      <GeneratorForm prefillTopic={prefillTopic} />
    </div>
  );
}
