import type { ServerEvent } from "../../../types/ServerEvent";

export type OrdenEvent = {
  event: ServerEvent;
  data: {
    modified: boolean;
    ordenId: string;
    diagnosticoId?: string;
    by: string;
    newEstado?: string;
    to?: string[];
  };
};
