import type { EventSourceMessage } from "@microsoft/fetch-event-source";

export type SSEProps = {
  url: string;
  onopen: () => void;
  onmessage: (msg: EventSourceMessage) => void;
  onerror: (err: unknown) => void;
  onclose: () => void;
};
