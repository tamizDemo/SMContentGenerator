import { Metadata } from "next";

import { prisma } from "@/lib/prisma";
import { CarouselWorkbench } from "@/components/carousels/carousel-workbench";

export const metadata: Metadata = {
  title: "Carousel templates | LinkedIn Content Lab"
};

export default async function CarouselPage() {
  const [templates, posts] = await Promise.all([
    prisma.carouselTemplate.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.generatedPost.findMany({ orderBy: { createdAt: "desc" }, take: 10 })
  ]);

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12">
      <div>
        <p className="text-sm uppercase tracking-wide text-slate-500">Carousel studio</p>
        <h1 className="text-3xl font-semibold text-slate-900">Transform posts into slides</h1>
        <p className="mt-2 text-slate-600">
          Apply structured templates to your generated posts and preview a share-ready carousel.
        </p>
      </div>
      <CarouselWorkbench templates={templates} posts={posts} />
    </div>
  );
}
