export interface Counts { a: number; b: number; c: number; d: number }
export interface Result {
  n: number; expected: number; chiSquare: number; ic: number; ic025: number;
  prr: number | null; prrCI: [number, number] | null;
  ror: number | null; rorCI: [number, number] | null;
  meetsEvansCriteria: boolean;
}
export function disproportionality(counts: Counts): Result;
export function scanReports(rows: { product: string; event: string }[]):
  (Counts & Result & { product: string; event: string })[];
