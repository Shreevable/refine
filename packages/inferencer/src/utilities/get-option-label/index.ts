import type { InferField } from "../../types";
import { escapeStringLiteral } from "../escape-string-literal";

export const getOptionLabel = (field: InferField) => {
  if (!field.relationInfer) return "";

  if (field.relationInfer?.accessor) {
    if (Array.isArray(field.relationInfer.accessor)) {
      return `optionLabel: ${escapeStringLiteral(
        field.relationInfer.accessor[0],
      )},`;
    }
    if (field.relationInfer.accessor !== "title") {
      return `optionLabel: ${escapeStringLiteral(
        field.relationInfer.accessor,
      )},`;
    }
    return "";
  }

  return "";
};
