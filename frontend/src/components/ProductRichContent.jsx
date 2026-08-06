import { normalizeReviewContent } from "@/lib/productContent";

const safeUrl = (value, image = false) => {
  const raw = String(value || "").trim();
  if (!raw) return "";
  try {
    const parsed = new URL(raw);
    const allowed = image ? ["http:", "https:"] : ["http:", "https:", "mailto:"];
    return allowed.includes(parsed.protocol) ? parsed.toString() : "";
  } catch {
    return "";
  }
};

const markText = (value, marks = [], key) => marks.reduce((child, mark, index) => {
  const markKey = `${key}-mark-${index}`;
  if (mark.type === "bold") return <strong key={markKey}>{child}</strong>;
  if (mark.type === "italic") return <em key={markKey}>{child}</em>;
  if (mark.type === "underline") return <u key={markKey}>{child}</u>;
  if (mark.type === "strike") return <s key={markKey}>{child}</s>;
  if (mark.type === "code") return <code key={markKey}>{child}</code>;
  if (mark.type === "textStyle" && mark?.attrs?.color) return <span key={markKey} style={{ color: mark.attrs.color }}>{child}</span>;
  if (mark.type === "highlight") return <mark key={markKey} style={{ backgroundColor: mark?.attrs?.color || undefined }}>{child}</mark>;
  if (mark.type === "link") {
    const href = safeUrl(mark?.attrs?.href);
    return href ? <a key={markKey} href={href} target="_blank" rel="noopener noreferrer nofollow">{child}</a> : child;
  }
  return child;
}, value);

function RichNode({ node, nodeKey }) {
  if (!node || typeof node !== "object") return null;
  if (node.type === "text") return markText(node.text || "", node.marks, nodeKey);
  const children = (Array.isArray(node.content) ? node.content : []).map((child, index) => (
    <RichNode key={`${nodeKey}-${index}`} node={child} nodeKey={`${nodeKey}-${index}`} />
  ));
  const textAlign = ["left", "right", "center", "justify"].includes(node?.attrs?.textAlign)
    ? { textAlign: node.attrs.textAlign }
    : undefined;

  if (node.type === "doc") return children;
  if (node.type === "paragraph") return <p style={textAlign}>{children}</p>;
  if (node.type === "heading") {
    const level = Math.min(6, Math.max(1, Number(node?.attrs?.level) || 2));
    const Tag = `h${level}`;
    return <Tag style={textAlign}>{children}</Tag>;
  }
  if (node.type === "bulletList") return <ul>{children}</ul>;
  if (node.type === "orderedList") return <ol start={Number(node?.attrs?.start) || 1}>{children}</ol>;
  if (node.type === "listItem") return <li>{children}</li>;
  if (node.type === "blockquote") return <blockquote>{children}</blockquote>;
  if (node.type === "codeBlock") return <pre><code>{children}</code></pre>;
  if (node.type === "hardBreak") return <br />;
  if (node.type === "horizontalRule") return <hr />;
  if (node.type === "table") return <div className="overflow-x-auto"><table><tbody>{children}</tbody></table></div>;
  if (node.type === "tableRow") return <tr>{children}</tr>;
  if (node.type === "tableHeader") return <th colSpan={node?.attrs?.colspan || 1} rowSpan={node?.attrs?.rowspan || 1}>{children}</th>;
  if (node.type === "tableCell") return <td colSpan={node?.attrs?.colspan || 1} rowSpan={node?.attrs?.rowspan || 1}>{children}</td>;
  if (node.type === "image") {
    const src = safeUrl(node?.attrs?.src, true);
    if (!src) return null;
    return (
      <figure className="my-7 overflow-hidden rounded-3xl bg-slate-50 p-3 ring-1 ring-slate-200">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={node?.attrs?.alt || ""} title={node?.attrs?.title || undefined} className="mx-auto max-h-[720px] w-auto max-w-full object-contain" loading="lazy" />
        {node?.attrs?.title ? <figcaption className="mt-2 text-center text-xs text-slate-500">{node.attrs.title}</figcaption> : null}
      </figure>
    );
  }
  return children;
}

export default function ProductRichContent({ content }) {
  return (
    <div className="product-rich-output text-right text-slate-700" dir="rtl">
      <RichNode node={normalizeReviewContent(content)} nodeKey="root" />
    </div>
  );
}

