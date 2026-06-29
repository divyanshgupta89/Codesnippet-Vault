export const LANGUAGES = [
  "javascript",
  "typescript",
  "react",
  "node",
  "python",
  "java",
  "cpp",
  "c",
  "html",
  "css",
  "sql",
  "shell",
  "other",
];

export const STARTER_SNIPPET = {
  title: "React debounce hook",
  description: "Reusable hook to debounce any fast-changing value before API search.",
  language: "react",
  category: "frontend",
  tags: "react, hooks, performance",
  code: `import { useEffect, useState } from "react";

export function useDebounce(value, delay = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}`,
};
