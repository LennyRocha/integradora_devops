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

  useEffect(() => {
    const controller = new AbortController();

    controllerRef.current = controller;

    ApiSSE({
      url,
      onopen,
      onmessage,
      onerror,
      onclose,
      signal: controller.signal,
    }).catch((err) => {
      if (!controller.signal.aborted) {
        console.error("Conexión SSE finalizada:", err);
      }
    });

    return () => {
      controller.abort();

      if (controllerRef.current === controller) {
        controllerRef.current = null;
      }
    };
  }, [url, onopen, onmessage, onerror, onclose]);

  const abort = () => {
    controllerRef.current?.abort();
    controllerRef.current = null;
  };

  return { abort };
}
