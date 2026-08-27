import { removeRelationSuffix } from "../remove-relation-suffix";

// The output of this helper is spliced raw into both JS string literals and
// JSX text/attribute positions across the renderers, so any character capable
// of breaking out of either context is stripped rather than escaped (there's
// no single escaping rule that's correct for every destination context).
// See GHSA-r9jx-g8gh-4v7g.
const UNSAFE_DISPLAY_CHARS = /["'`<>{}\\]/g;

/**
 * This helper will prettify the string.
 */
export const prettyString = (str: string) => {
  const safe = str.replace(UNSAFE_DISPLAY_CHARS, "");
  const clean = removeRelationSuffix(safe);
  // Convert camelCase to camel Case
  const camelCase = clean.replace(/([a-z])([A-Z])/g, "$1 $2");
  // Convert snake_case to snake case
  const snakeCase = camelCase.replace(/_/g, " ");
  // Convert kebab-case to kebab case
  const kebabCase = snakeCase.replace(/-/g, " ");
  // Capitalize the string
  const capitalized = kebabCase
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  return capitalized;
};
