import type { ErrorOrigin } from "../types/ErrorOrigin";

export abstract class FallaRed extends Error {
  abstract readonly tipo: string;

  protected constructor(message: string) {
    super(message);
    this.name = new.target.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class SinConexion extends FallaRed {
  readonly tipo = "SIN_CONEXION";

  constructor() {
    super("No fue posible conectar con el servidor.");
  }
}

export class TiempoAgotado extends FallaRed {
  readonly tipo = "TIEMPO_AGOTADO";

  constructor() {
    super("La solicitud excedió el tiempo de espera.");
  }
}

export class ErrorServidor extends FallaRed {
  readonly tipo = "ERROR_SERVIDOR";
  readonly codigo: number;

  constructor(codigo: number) {
    super("El servidor presentó un error.");
    this.codigo = codigo;
  }
}

export class PeticionRechazada extends FallaRed {
  readonly tipo = "PETICION_RECHAZADA";
  readonly codigo: number;

  constructor(codigo: number) {
    super("El servidor rechazó la solicitud.");
    this.codigo = codigo;
  }
}

export class ErrorAutenticacion extends FallaRed {
  readonly tipo = "ERROR_AUTENTICACION";
  readonly codigo: number;

  constructor(codigo: number, mensaje: string) {
    super(mensaje);
    this.codigo = codigo;
  }
}

export class RecursoNoEncontrado extends FallaRed {
  readonly tipo = "RECURSO_NO_ENCONTRADO";

  constructor(
    message: string = "El recurso solicitado no fue encontrado.",
  ) {
    super(message);
  }
}

export class RespuestaInvalida extends FallaRed {
  readonly tipo = "RESPUESTA_INVALIDA";
  readonly errores: Record<string, string[]> | null;
  readonly origen: ErrorOrigin;

  constructor(
    mensaje: string,
    errores: Record<string, string[]> | null,
    origen: ErrorOrigin,
  ) {
    super(mensaje);
    this.errores = errores;
    this.origen = origen;
  }
}

export class ErrorDesconocido extends FallaRed {
  readonly tipo = "DESCONOCIDO";

  constructor() {
    super("Ocurrió un error inesperado.");
  }
}
