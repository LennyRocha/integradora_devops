export default function formatDate(
  value: Date | string | undefined,
  fallback: string,
) {
  return value
    ? new Date(value).toLocaleString("es-MX")
    : fallback;
}
