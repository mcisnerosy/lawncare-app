import type { ReactNode } from "react";
import { useTitle } from "../data/useTitle";

export function PageHeader({ title, children }: { title: string; children?: ReactNode })
{
  useTitle(title);

  return (
    <div className="page-header">
      <h1>{title}</h1>
      {children}
    </div>
  );
}
