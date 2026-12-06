import type { Mecanico } from "../../users/types/Mecanico";

export type Diagnostico = {
    resumen: string;
    observaciones: string[];
    cargoAdicional: number;
    responsable: Mecanico;
}