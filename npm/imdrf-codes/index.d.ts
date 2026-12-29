export type Annex = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
export const ANNEXES: Readonly<Record<Annex, string>>;
export interface ParsedCode { code: string; annex: Annex; annexTitle: string; level: 1 | 2 | 3; parent: string | null }
export function parse(input: unknown): ParsedCode | null;
export function isValidFormat(input: unknown): boolean;
export function rollUp(input: string, level?: 1 | 2 | 3): string;
export function tally(codes: string[], level?: 1 | 2 | 3): { counts: Record<string, number>; invalid: string[] };
