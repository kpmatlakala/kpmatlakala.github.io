import type { ReactNode } from "react";

interface StickySectionHeadingProps {
  id: string;
  title: string;
  description?: ReactNode;
}

export function StickySectionHeading({
  id,
  title,
  description,
}: StickySectionHeadingProps) {
  return (
    <div className="lg:sticky lg:top-28 lg:self-start">
      <h2 id={id} className="text-4xl font-audiowide lg:text-5xl">
        {title}
      </h2>
      {description && (
        <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  );
}
