export {}; // convierte el archivo en módulo, necesario para `declare global`

declare global {
  interface String {
    toPascalCase(): string;
  }
}

function toPascalCase(str: string) {
  return str
    .split(/[-_]/g)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join("");
}

String.prototype.toPascalCase = function (this: string) {
  return toPascalCase(this.toString());
};
