export const EMPTY_TIPTAP_DOCUMENT = Object.freeze({ type: "doc", content: [] });

export const normalizeReviewContent = (value) => {
  const content = value?.content && typeof value.content === "object" ? value.content : value;
  return content?.type === "doc" ? content : { type: "doc", content: [] };
};

export const hasReviewContent = (value) => {
  const content = normalizeReviewContent(value);
  return Array.isArray(content.content) && content.content.length > 0;
};

export const extractReviewPlainText = (value) => {
  const walk = (node) => {
    if (!node || typeof node !== "object") return "";
    if (node.type === "text") return String(node.text || "");
    const content = (Array.isArray(node.content) ? node.content : []).map(walk).join("");
    return ["paragraph", "heading", "listItem", "blockquote", "codeBlock", "tableRow"].includes(node.type)
      ? `${content}\n`
      : content;
  };
  return walk(normalizeReviewContent(value)).replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
};

export const normalizeSpecificationsForForm = (value) =>
  (Array.isArray(value) ? value : []).map((item, index) => ({
    label: String(item?.label || ""),
    valueType: item?.valueType === "boolean" ? "boolean" : "text",
    textValue: String(item?.textValue ?? item?.value ?? ""),
    booleanValue: Boolean(item?.booleanValue),
    order: index,
  }));
