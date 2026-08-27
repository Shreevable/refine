import type { InferField } from "../../types";
import { escapeStringLiteral } from "../escape-string-literal";
import { isSafeFieldKey } from "../is-safe-field-key";

const dotAccessableRegex = /^[a-zA-Z_$][a-zA-Z_$0-9]*$/;

export const shouldDotAccess = (property: string) => {
  return dotAccessableRegex.test(property);
};

// Falls back to bracket access for any property that isn't a bare identifier.
// The property still originates from API response data, so it's escaped as a
// real JS string literal rather than spliced in raw. See GHSA-r9jx-g8gh-4v7g.
function bracketAccess(property: string) {
  if (!isSafeFieldKey(property)) {
    return "";
  }
  return `[${escapeStringLiteral(property)}]`;
}

function accessorSingle(variableName: string, key?: string, accessor?: string) {
  let base = `${variableName}`;

  if (key) {
    base += "?.";
    if (shouldDotAccess(key)) {
      base += key;
    } else {
      base += bracketAccess(key);
    }
  }

  if (accessor) {
    base += "?.";
    if (shouldDotAccess(accessor)) {
      base += accessor;
    } else {
      base += bracketAccess(accessor);
    }
  }

  return base;
}

function accessorMultiple(variable: string, key?: string, accessor?: string[]) {
  const all = (accessor ?? []).map((a) => accessorSingle(variable, key, a));

  return all;
}

/**
 * Returns a string that can be used to access the given field.
 * @example accessor("myVar", "some", "thing") === "myVar?.some?.thing"
 * @example accessor("myVar", "so-me", th.ing") === "myVar?.['so-me']['th.ing']"
 */
export const accessor = (
  variable: string,
  key?: string,
  accessor?: string | string[],
  joiner: string | false = ' + " " + ',
): string => {
  if (Array.isArray(accessor)) {
    if (joiner) {
      return accessorMultiple(variable, key, accessor).join(joiner);
    }
    return accessorSingle(variable, key, accessor[0]);
  }
  return accessorSingle(variable, key, accessor);
};

// Builds a dot-path expression (e.g. `variable.key.accessor`) for contexts that
// don't support bracket notation. Falls back to bracket access (escaped, see
// `bracketAccess` above) for any segment that isn't a bare identifier, instead
// of blindly concatenating attacker-controlled data. See GHSA-r9jx-g8gh-4v7g.
function appendDotSegment(base: string, segment: string) {
  if (shouldDotAccess(segment)) {
    return `${base}.${segment}`;
  }
  return `${base}${bracketAccess(segment)}`;
}

export const dotAccessor = (
  variable: string,
  key?: string,
  accessor?: string | string[],
) => {
  let str = variable;

  if (key) {
    str = appendDotSegment(str, key);
  }

  if (accessor) {
    if (Array.isArray(accessor)) {
      str = appendDotSegment(str, accessor[0]);
    } else {
      str = appendDotSegment(str, accessor);
    }
  }

  return str;
};

export const getAccessorKey = (field: InferField) => {
  return Array.isArray(field.accessor) || field.multiple
    ? `accessorKey: ${escapeStringLiteral(field.key)}`
    : field.accessor
      ? `accessorKey: ${escapeStringLiteral(
          dotAccessor(field.key, undefined, field.accessor),
        )}`
      : `accessorKey: ${escapeStringLiteral(field.key)}`;
};
