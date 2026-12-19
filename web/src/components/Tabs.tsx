import { useId, useState, type KeyboardEvent, type ReactNode } from "react";

interface TabsProps {
  label: string;
  tabs: { title: string; content: ReactNode }[];
}

// Follows the standard tab pattern: Tab enters the list, arrow keys move between tabs.
export function Tabs({ label, tabs }: TabsProps)
{
  const [active, setActive] = useState(0);
  const id = useId();

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>)
  {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];

    if (step)
    {
      const next = (active + step + tabs.length) % tabs.length;
      setActive(next);
      (event.currentTarget.children[next] as HTMLElement).focus();
    }
  }

  return (
    <>
      <div role="tablist" aria-label={label} className="tab-list" onKeyDown={handleKeyDown}>
        {tabs.map((tab, index) => (
          <button
            key={index}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-selected={index === active}
            aria-controls={`${id}-panel`}
            tabIndex={index === active ? 0 : -1}
            onClick={() => setActive(index)}
          >
            {tab.title}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${active}`}>
        {tabs[active].content}
      </div>
    </>
  );
}
