import type { IResourceItem } from "@refinedev/core";
import { prettyString } from "../pretty-string";
import { escapeStringLiteral } from "../escape-string-literal";
import type { InferField } from "../../types";

export const translatePrettyString = (payload: {
  resource: IResourceItem;
  field: InferField;
  i18n?: boolean;
  noQuotes?: boolean;
  noBraces?: boolean;
}) => {
  const { resource, field, i18n } = payload;

  if (i18n) {
    const translationKey = escapeStringLiteral(
      `${resource.name}.fields.${field.key}`,
    );
    const translate = `translate(${translationKey})`;

    if (payload.noBraces) {
      return `${translate}`;
    }
    return `{${translate}}`;
  }

  const prettedString = prettyString(field.key);
  if (payload.noQuotes) {
    return prettedString;
  }

  return escapeStringLiteral(prettedString);
};
