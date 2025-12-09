import Link from "next/link";

import type { GeneratedPost } from "@prisma/client";

import { Card } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";

interface HistoryTableProps {
  entries: GeneratedPost[];
}

export function HistoryTable({ entries }: HistoryTableProps) {
  if (!entries.length) {
    return <p className="text-sm text-slate-500">No generations yet. Run your first idea!</p>;
  }

  return (
    <div className="space-y-4">
      {entries.map((entry) => (
        <Card key={entry.id} className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">
              {formatDistanceToNow(entry.createdAt, { addSuffix: true })}
            </p>
            <h3 className="text-lg font-semibold text-slate-900">{entry.topic}</h3>
            <p className="text-sm text-slate-600">
              {entry.tone ?? "—"} • {entry.targetAudience ?? "General audience"}
            </p>
          </div>
          <Link
            href={`/?prefill=${encodeURIComponent(entry.topic)}`}
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            Re-run idea →
          </Link>
        </Card>
      ))}
    </div>
  );
}
