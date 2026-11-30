export const generateUserPassword = (
  nombre: string,
  apellidoP: string,
) => {
  const firstName = nombre.trim().split(/\s+/)[0];
  const year = new Date().getFullYear();

  const normalize = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

  return `#PASS${normalize(firstName).slice(0, 2)}${normalize(apellidoP.trim()).slice(0, 2)}${year}`;
};
