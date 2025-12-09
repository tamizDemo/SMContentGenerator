import { Card } from "@/components/ui/card";
import type { CarouselResult } from "@/types/content";

interface CarouselPreviewProps {
  slides: CarouselResult["slides"];
}

export function CarouselPreview({ slides }: CarouselPreviewProps) {
  if (!slides.length) {
    return <p className="text-sm text-slate-500">Generate a carousel to preview the slides.</p>;
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {slides.map((slide, index) => (
        <Card key={`${slide.type}-${index}`} className="space-y-3 border-dashed">
          <p className="text-xs uppercase tracking-wide text-slate-500">
            Slide {index + 1} · {slide.type}
          </p>
          <div className="space-y-2">
            {Object.entries(slide.fields).map(([field, value]) => (
              <div key={field}>
                <p className="text-xs font-semibold uppercase text-slate-500">{field}</p>
                <p className="text-sm text-slate-800">{value}</p>
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}
