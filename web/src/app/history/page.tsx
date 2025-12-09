import { Metadata } from "next";

import { prisma } from "@/lib/prisma";
import { HistoryTable } from "@/components/history/history-table";

export const metadata: Metadata = {
  title: "Generation history | LinkedIn Content Lab"
};

export default async function HistoryPage() {
  const entries = await prisma.generatedPost.findMany({
    orderBy: { createdAt: "desc" },
    take: 20
  });

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12">
      <div>
        <p className="text-sm uppercase tracking-wide text-slate-500">Archive</p>
        <h1 className="text-3xl font-semibold text-slate-900">Previous generations</h1>
        <p className="mt-2 text-slate-600">
          Quickly revisit a topic, copy ready-to-post content, or schedule it for later.
        </p>
      </div>
      <HistoryTable entries={entries} />
    </div>
  );
}
