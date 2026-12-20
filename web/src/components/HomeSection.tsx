import { useEffect, useRef, useState, type ReactNode } from "react";

interface HomeSectionProps {
  drawing: ReactNode;
  // Puts the drawing beside the text instead of across the page.
  isSplit?: boolean;
  children: ReactNode;
}

// Text with a drawing that starts moving once most of it is on the screen.
export function HomeSection({ drawing, isSplit, children }: HomeSectionProps)
{
  const drawingRef = useRef<HTMLDivElement>(null);
  const [isWaiting, setIsWaiting] = useState(true);

  useEffect(() =>
  {
    const observer = new IntersectionObserver(([entry]) =>
    {
      if (entry.isIntersecting)
      {
        setIsWaiting(false);
        observer.disconnect();
      }
    }, { threshold: 0.75 });

    observer.observe(drawingRef.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <section className={`home-section${isSplit ? " is-split" : ""}`}>
      <div className="home-text">{children}</div>
      <div ref={drawingRef} className={`home-drawing${isWaiting ? " is-waiting" : ""}`}>{drawing}</div>
    </section>
  );
}
