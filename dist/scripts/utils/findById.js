/**
 * Generic lookup: finds the first element in `items` whose `id` matches.
 * Returns `undefined` if no match is found.
 */
export function getById(items, id) {
    return items.find((item) => item.id === id);
}
