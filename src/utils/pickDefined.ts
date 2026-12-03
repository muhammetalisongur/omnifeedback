/**
 * Copies the listed keys whose value is not undefined.
 *
 * Containers use it to pass only the options a caller actually set to an
 * adapter, so a theme keeps its own look for everything left unset
 * (and `exactOptionalPropertyTypes` stays satisfied).
 */
export function pickDefined<T extends object, K extends keyof T>(
  source: T,
  keys: readonly K[]
): { [P in K]?: Exclude<T[P], undefined> } {
  const result: { [P in K]?: Exclude<T[P], undefined> } = {};
  for (const key of keys) {
    const value = source[key];
    if (value !== undefined) {
      result[key] = value as Exclude<T[K], undefined>;
    }
  }
  return result;
}
