import { useEffect, useState } from "react";

interface UseDebounceProps<T> {
  value: T;
  delay?: number;
}

export const useDebounce = <T>({ value, delay = 300 }: UseDebounceProps<T>) => {
  const [debounceValue, setDebounceValue] = useState(value);

  useEffect(() => {
    if (value === undefined) return;

    const timer = setTimeout(() => {
      setDebounceValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return [debounceValue] as const;
};
