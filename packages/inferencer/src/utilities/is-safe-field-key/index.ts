// Field keys/accessors originate from API response data (Object.keys(record)),
// so before one is ever turned into a field or spliced into generated source we
// reject anything containing characters that could break out of a JS string
// literal, template literal, or JSX attribute/text context. See GHSA-r9jx-g8gh-4v7g.
const UNSAFE_FIELD_KEY_PATTERN = /["'`<>{}\\\r\n]/;

export const isSafeFieldKey = (key: unknown): key is string => {
  return (
    typeof key === "string" &&
    key.length > 0 &&
    !UNSAFE_FIELD_KEY_PATTERN.test(key)
  );
};
