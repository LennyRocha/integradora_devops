export abstract class FallaSSE extends Error {
  abstract readonly tipo: string;

  protected constructor(message: string) {
    super(message);
    this.name = new.target.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ErrorReintento extends FallaSSE {
  readonly tipo = "CONEXIÓN_PERDIDA";

  constructor() {
    super(
      "Se perdió la conexión con el servidor. Reintentando...",
    );
  }
}

export class ErrorFallido extends FallaSSE {
  readonly tipo = "FATAL_ERROR";

  constructor(message?: string) {
    super(
      message ||
        "Se perdió la conexión con el servidor y no se pudo reintentar. Por favor, recargue la página.",
    );
  }
}
