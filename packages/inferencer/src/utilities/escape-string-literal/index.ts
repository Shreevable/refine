/**
 * Returns a double-quoted, fully-escaped JS string literal (including the
 * surrounding quotes) for safely embedding an arbitrary value inside
 * generated source code. Used as a defense-in-depth layer wherever a field
 * key/accessor is spliced into a template string, in case it reaches the
 * renderer without having passed through `isSafeFieldKey` first.
 * See GHSA-r9jx-g8gh-4v7g.
 * @example escapeStringLiteral(`a"b`) === `"a\"b"`
 */
export const escapeStringLiteral = (value: string): string => {
  return JSON.stringify(value);
};
