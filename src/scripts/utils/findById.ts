import type { Identifiable } from "./types.js";

/**
 * Generic lookup: finds the first element in `items` whose `id` matches.
 * Returns `undefined` if no match is found.
 */
export function getById<T extends Identifiable>(
  items: T[],
  id: string,
): T | undefined {
  return items.find((item) => item.id === id);
}
