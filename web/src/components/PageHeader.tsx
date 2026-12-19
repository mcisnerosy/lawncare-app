import { useEffect, type ReactNode } from "react";

export function PageHeader({ title, children }: { title: string; children?: ReactNode })
{
  useEffect(() =>
  {
    document.title = `${title} | Cisneros Landscaping`;
  }, [title]);

  return (
    <div className="page-header">
      <h1>{title}</h1>
      {children}
    </div>
  );
}
