import { useRef } from "react";

// Ignores clicks while the last one is still being handled. Otherwise a double tap
// sends a second request, which fails and looks as if the first one had failed.
export function useSingleAction()
{
  const isBusy = useRef(false);

  return async (action: () => Promise<void>) =>
  {
    if (isBusy.current)
    {
      return;
    }

    isBusy.current = true;

    try
    {
      await action();
    }
    finally
    {
      isBusy.current = false;
    }
  };
}
