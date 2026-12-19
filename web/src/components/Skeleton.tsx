import "./Skeleton.css";

interface SkeletonProps {
  width?: string;
  height?: string;
}

// Shaped placeholder shown while real data loads, keeps layout stable and
// gives the user something more informative than a blank screen or spinner.
export function Skeleton({ width = "100%", height = "1em" }: SkeletonProps) {
  return <span className="skeleton" style={{ width, height }} aria-hidden="true" />;
}
