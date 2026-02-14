/**
 * Compares input vs target character-by-character and returns
 * a map of target characters to the number of times they were typed incorrectly.
 */
export function analyzeCharErrors(input: string, target: string): Record<string, number> {
  const errors: Record<string, number> = {};
  const len = Math.min(input.length, target.length);

  for (let i = 0; i < len; i++) {
    if (input[i] !== target[i]) {
      const targetChar = target[i];
      errors[targetChar] = (errors[targetChar] || 0) + 1;
    }
  }

  return errors;
}
