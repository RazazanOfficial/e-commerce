const test = require("node:test");
const assert = require("node:assert/strict");
const {
  normalizeExpertReview,
  normalizeSpecifications,
} = require("../controllers/Admin-Panel/Products/product/productHelpers");

test("normalizes text and boolean product specifications", () => {
  const result = normalizeSpecifications([
    { label: "اندازه صفحه", valueType: "text", textValue: "۶ اینچ" },
    { label: "مقاومت در برابر آب", valueType: "boolean", booleanValue: false },
  ]);

  assert.deepEqual(result, [
    { label: "اندازه صفحه", valueType: "text", textValue: "۶ اینچ", booleanValue: false, order: 0 },
    { label: "مقاومت در برابر آب", valueType: "boolean", textValue: "", booleanValue: false, order: 1 },
  ]);
});

test("extracts plain text and removes unsafe rich-text links", () => {
  const result = normalizeExpertReview({
    content: {
      type: "doc",
      content: [{
        type: "paragraph",
        content: [{
          type: "text",
          text: "بررسی محصول",
          marks: [{ type: "bold" }, { type: "link", attrs: { href: "javascript:alert(1)" } }],
        }],
      }],
    },
  });

  assert.equal(result.plainText, "بررسی محصول");
  assert.deepEqual(result.content.content[0].content[0].marks, [{ type: "bold" }]);
});

test("rejects unsafe image URLs in expert review", () => {
  assert.throws(
    () => normalizeExpertReview({
      type: "doc",
      content: [{ type: "image", attrs: { src: "data:image/png;base64,abc" } }],
    }),
    /آدرس تصویر/
  );
});

