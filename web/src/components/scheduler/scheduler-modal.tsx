"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";

interface SchedulerModalProps {
  open: boolean;
  generatedPostId: string | null;
  ideaIndex: number | null;
  onClose: () => void;
}

export function SchedulerModal({ open, generatedPostId, ideaIndex, onClose }: SchedulerModalProps) {
  const [scheduledTime, setScheduledTime] = React.useState<string>("");
  const [status, setStatus] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setStatus(null);
      setIsSubmitting(false);
      setScheduledTime(formatForInput(new Date(Date.now() + 60 * 60 * 1000)));
    }
  }, [open]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!generatedPostId || ideaIndex === null) return;

    setIsSubmitting(true);
    setStatus(null);

    try {
      const response = await fetch("/api/schedule-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          generatedPostId,
          ideaIndex,
          scheduledTime: new Date(scheduledTime).toISOString(),
          platform: "linkedin"
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message ?? "Failed to schedule post");
      }

      setStatus("Post scheduled successfully. We'll attempt to auto-post at the selected time.");
      setScheduledTime(formatForInput(new Date(Date.now() + 2 * 60 * 60 * 1000)));
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to schedule post");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Schedule on LinkedIn"
      description="Pick a time and we'll queue the post for publishing."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm font-medium text-slate-700">Publish date & time</label>
          <Input
            type="datetime-local"
            value={scheduledTime}
            onChange={(event) => setScheduledTime(event.target.value)}
            required
          />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Platform</label>
          <Input value="LinkedIn" readOnly className="bg-slate-100" />
        </div>
        {status && <p className="text-sm text-slate-600">{status}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting || !generatedPostId}>
            {isSubmitting ? "Scheduling..." : "Schedule"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function formatForInput(date: Date) {
  const pad = (value: number) => value.toString().padStart(2, "0");
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}
