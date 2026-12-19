import "./Skeleton.css";

// Shaped placeholder shown while real data loads, keeps the layout stable.
export function Skeleton({ width = "100%", height = "1em" }: { width?: string; height?: string })
{
  return <span className="skeleton" style={{ width, height }} aria-hidden="true" />;
}
