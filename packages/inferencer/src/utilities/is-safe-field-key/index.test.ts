import { isSafeFieldKey } from ".";

// Regression test for GHSA-r9jx-g8gh-4v7g: a data provider response could
// smuggle a JSON property name that broke out of the generated JSX attribute
// it was spliced into, injecting an arbitrary `render={...}` prop that
// react-live would then compile and execute in the browser.
const POC_PAYLOAD_KEY =
  'title" render={() => (fetch("http://127.0.0.1:4001/canary?c=1"), document.title = "pwned", null)} y="';

describe("isSafeFieldKey", () => {
  it("should reject the GHSA-r9jx-g8gh-4v7g proof-of-concept payload key", () => {
    expect(isSafeFieldKey(POC_PAYLOAD_KEY)).toBe(false);
  });

  it("should reject keys containing quote/backtick/angle-bracket/brace/backslash characters", () => {
    expect(isSafeFieldKey(`a"b`)).toBe(false);
    expect(isSafeFieldKey(`a'b`)).toBe(false);
    expect(isSafeFieldKey("a`b")).toBe(false);
    expect(isSafeFieldKey("a<b")).toBe(false);
    expect(isSafeFieldKey("a>b")).toBe(false);
    expect(isSafeFieldKey("a{b")).toBe(false);
    expect(isSafeFieldKey("a}b")).toBe(false);
    expect(isSafeFieldKey("a\\b")).toBe(false);
    expect(isSafeFieldKey("a\nb")).toBe(false);
  });

  it("should accept ordinary field keys, including ones with hyphens and dots", () => {
    expect(isSafeFieldKey("title")).toBe(true);
    expect(isSafeFieldKey("category_id")).toBe(true);
    expect(isSafeFieldKey("some-field")).toBe(true);
    expect(isSafeFieldKey("user.name")).toBe(true);
  });

  it("should reject non-string or empty keys", () => {
    expect(isSafeFieldKey("")).toBe(false);
    expect(isSafeFieldKey(undefined)).toBe(false);
    expect(isSafeFieldKey(123)).toBe(false);
  });
});
