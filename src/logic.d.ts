import type { SpecDocument } from './types';
export const MAX_INPUT: number;
export function clampNumber(value: unknown, min?: number, max?: number): number;
export function clampPercent(value: unknown): number;
export function clampText(value: unknown, max?: number): string;
export function sanitizeDoc(doc: unknown): SpecDocument;
export function slugify(value: unknown): string;
