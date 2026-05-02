export function parseJsonLoose<T = unknown>(text: string): T {
  const start = text.indexOf("{");
  const startArr = text.indexOf("[");
  let slice = text;
  if (start === -1 && startArr === -1) throw new Error("No JSON object or array in model output");
  if (start !== -1 && (startArr === -1 || start < startArr)) {
    const end = text.lastIndexOf("}");
    if (end <= start) throw new Error("Invalid JSON object span");
    slice = text.slice(start, end + 1);
  } else if (startArr !== -1) {
    const end = text.lastIndexOf("]");
    if (end <= startArr) throw new Error("Invalid JSON array span");
    slice = text.slice(startArr, end + 1);
  }
  return JSON.parse(slice) as T;
}
