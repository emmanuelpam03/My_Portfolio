export function parseTechnologyInput(value: string) {
  return [...new Set(value.split(/[,\n]+/).map((technology) => technology.trim()).filter(Boolean))];
}
