import { useEffect, useRef } from "react";
import { ApiSSE } from "../api/ApiSSE";
import type { SSEProps } from "../types/SseProps";

export default function useSSE({
  url,
  onopen,
  onmessage,
  onerror,
  onclose,
}: SSEProps) {
  const controllerRef = useRef<AbortController | null>(
    null,
  );

  const abort = () => {
    controllerRef.current?.abort();
    controllerRef.current = null;
  };

  useEffect(() => {
    const controller = new AbortController();

    controllerRef.current = controller;

    const api = ApiSSE({
      url,
      onopen,
      onmessage,
      onerror,
      onclose,
      signal: controller.signal,
    });

    api.catch((err) => {
      if (!controller.signal.aborted) {
        onerror(err);
      }
    });

    return () => {
      controller.abort();
      controllerRef.current = null;
    };
  }, [url, onopen, onmessage, onerror, onclose]);

  return { abort };
}
