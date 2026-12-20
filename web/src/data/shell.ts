import { useOutletContext } from "react-router-dom";

// What AppShell hands to every page inside it.
export interface ShellContext<Data> {
  data: Data;
  // Reloads the shared data after a change and announces the result.
  refresh: (message: string) => Promise<void>;
  announce: (message: string) => void;
  announceError: (message: string) => void;
}

export function useShell<Data>()
{
  return useOutletContext<ShellContext<Data>>();
}
