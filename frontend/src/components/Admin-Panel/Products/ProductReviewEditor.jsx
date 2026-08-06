"use client";

import { forwardRef, useImperativeHandle } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import TextStyle from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import Highlight from "@tiptap/extension-highlight";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import Table from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableHeader from "@tiptap/extension-table-header";
import TableCell from "@tiptap/extension-table-cell";
import {
  AlignCenter, AlignJustify, AlignLeft, AlignRight, Bold, Code2, Eraser,
  Heading1, Heading2, Heading3, Highlighter, ImagePlus, Italic, Link2,
  List, ListOrdered, Minus, Pilcrow, Quote, Redo2, Strikethrough, Table2,
  Underline as UnderlineIcon, Undo2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { normalizeReviewContent } from "@/lib/productContent";

function ToolButton({ active = false, title, children, onClick, disabled = false }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-35",
        active
          ? "border-[color:var(--adm-primary)] bg-[var(--adm-primary-soft)] text-[var(--adm-primary)]"
          : "border-[color:var(--adm-border)] bg-[var(--adm-surface)] text-[var(--adm-text-muted)] hover:bg-[var(--adm-surface-2)] hover:text-[var(--adm-text)]"
      )}
    >
      {children}
    </button>
  );
}

const ProductReviewEditor = forwardRef(function ProductReviewEditor({ value, onChange, onPickImage }, ref) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3, 4, 5, 6] } }),
      Underline,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      Link.configure({ openOnClick: false, autolink: true, HTMLAttributes: { rel: "noopener noreferrer nofollow" } }),
      Image.configure({ inline: false, allowBase64: false }),
      TextAlign.configure({ types: ["heading", "paragraph"], alignments: ["left", "right", "center", "justify"] }),
      Placeholder.configure({ placeholder: "بررسی تخصصی محصول را بنویسید…" }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: normalizeReviewContent(value),
    editorProps: {
      attributes: {
        class: "product-rich-editor min-h-[360px] px-5 py-4 text-right outline-none",
        dir: "rtl",
      },
    },
    onUpdate: ({ editor: currentEditor }) => onChange?.(currentEditor.getJSON()),
  });

  useImperativeHandle(ref, () => ({
    getJSON: () => editor?.getJSON() || normalizeReviewContent(value),
    insertImage: ({ src, alt = "", title = "" }) => {
      if (!editor || !src) return;
      editor.chain().focus().setImage({ src, alt, title }).run();
    },
  }), [editor, value]);

  if (!editor) {
    return <div className="min-h-[440px] animate-pulse rounded-2xl bg-[var(--adm-surface-2)]" />;
  }

  const setLink = () => {
    const current = editor.getAttributes("link").href || "";
    const href = window.prompt("آدرس لینک را وارد کنید", current);
    if (href === null) return;
    if (!href.trim()) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: href.trim(), target: "_blank" }).run();
  };

  const iconClass = "h-4 w-4";
  return (
    <div className="overflow-hidden rounded-2xl border border-[color:var(--adm-border)] bg-[var(--adm-surface)]">
      <div className="flex flex-wrap gap-1.5 border-b border-[color:var(--adm-border)] bg-[var(--adm-surface-2)] p-2" dir="rtl">
        <ToolButton title="برگشت" onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()}><Undo2 className={iconClass} /></ToolButton>
        <ToolButton title="انجام دوباره" onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()}><Redo2 className={iconClass} /></ToolButton>
        <ToolButton title="پاراگراف" active={editor.isActive("paragraph")} onClick={() => editor.chain().focus().setParagraph().run()}><Pilcrow className={iconClass} /></ToolButton>
        <ToolButton title="عنوان ۱" active={editor.isActive("heading", { level: 1 })} onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}><Heading1 className={iconClass} /></ToolButton>
        <ToolButton title="عنوان ۲" active={editor.isActive("heading", { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}><Heading2 className={iconClass} /></ToolButton>
        <ToolButton title="عنوان ۳" active={editor.isActive("heading", { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}><Heading3 className={iconClass} /></ToolButton>
        <ToolButton title="عنوان ۴" active={editor.isActive("heading", { level: 4 })} onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}>H4</ToolButton>
        <ToolButton title="عنوان ۵" active={editor.isActive("heading", { level: 5 })} onClick={() => editor.chain().focus().toggleHeading({ level: 5 }).run()}>H5</ToolButton>
        <ToolButton title="عنوان ۶" active={editor.isActive("heading", { level: 6 })} onClick={() => editor.chain().focus().toggleHeading({ level: 6 }).run()}>H6</ToolButton>
        <ToolButton title="ضخیم" active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()}><Bold className={iconClass} /></ToolButton>
        <ToolButton title="مورب" active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()}><Italic className={iconClass} /></ToolButton>
        <ToolButton title="زیرخط" active={editor.isActive("underline")} onClick={() => editor.chain().focus().toggleUnderline().run()}><UnderlineIcon className={iconClass} /></ToolButton>
        <ToolButton title="خط‌خورده" active={editor.isActive("strike")} onClick={() => editor.chain().focus().toggleStrike().run()}><Strikethrough className={iconClass} /></ToolButton>
        <label title="رنگ متن" className="relative inline-flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-lg border border-[color:var(--adm-border)] bg-[var(--adm-surface)]">
          <span className="text-sm font-black">A</span>
          <input type="color" className="absolute inset-0 cursor-pointer opacity-0" onInput={(event) => editor.chain().focus().setColor(event.currentTarget.value).run()} />
        </label>
        <label title="هایلایت" className="relative inline-flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-lg border border-[color:var(--adm-border)] bg-[var(--adm-surface)]">
          <Highlighter className={iconClass} />
          <input type="color" className="absolute inset-0 cursor-pointer opacity-0" onInput={(event) => editor.chain().focus().setHighlight({ color: event.currentTarget.value }).run()} />
        </label>
        <ToolButton title="لیست نقطه‌ای" active={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()}><List className={iconClass} /></ToolButton>
        <ToolButton title="لیست عددی" active={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()}><ListOrdered className={iconClass} /></ToolButton>
        <ToolButton title="نقل‌قول" active={editor.isActive("blockquote")} onClick={() => editor.chain().focus().toggleBlockquote().run()}><Quote className={iconClass} /></ToolButton>
        <ToolButton title="کد" active={editor.isActive("codeBlock")} onClick={() => editor.chain().focus().toggleCodeBlock().run()}><Code2 className={iconClass} /></ToolButton>
        <ToolButton title="خط افقی" onClick={() => editor.chain().focus().setHorizontalRule().run()}><Minus className={iconClass} /></ToolButton>
        <ToolButton title="شکست خط" onClick={() => editor.chain().focus().setHardBreak().run()}>BR</ToolButton>
        <ToolButton title="لینک" active={editor.isActive("link")} onClick={setLink}><Link2 className={iconClass} /></ToolButton>
        <ToolButton title="تصویر از رسانه‌ها" onClick={onPickImage}><ImagePlus className={iconClass} /></ToolButton>
        <ToolButton title="درج جدول" onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}><Table2 className={iconClass} /></ToolButton>
        {editor.isActive("table") ? (
          <>
            <ToolButton title="افزودن سطر" onClick={() => editor.chain().focus().addRowAfter().run()}>+ سطر</ToolButton>
            <ToolButton title="افزودن ستون" onClick={() => editor.chain().focus().addColumnAfter().run()}>+ ستون</ToolButton>
            <ToolButton title="حذف سطر" onClick={() => editor.chain().focus().deleteRow().run()}>− سطر</ToolButton>
            <ToolButton title="حذف ستون" onClick={() => editor.chain().focus().deleteColumn().run()}>− ستون</ToolButton>
            <ToolButton title="حذف جدول" onClick={() => editor.chain().focus().deleteTable().run()}>حذف جدول</ToolButton>
          </>
        ) : null}
        <ToolButton title="راست‌چین" active={editor.isActive({ textAlign: "right" })} onClick={() => editor.chain().focus().setTextAlign("right").run()}><AlignRight className={iconClass} /></ToolButton>
        <ToolButton title="وسط‌چین" active={editor.isActive({ textAlign: "center" })} onClick={() => editor.chain().focus().setTextAlign("center").run()}><AlignCenter className={iconClass} /></ToolButton>
        <ToolButton title="چپ‌چین" active={editor.isActive({ textAlign: "left" })} onClick={() => editor.chain().focus().setTextAlign("left").run()}><AlignLeft className={iconClass} /></ToolButton>
        <ToolButton title="هم‌تراز" active={editor.isActive({ textAlign: "justify" })} onClick={() => editor.chain().focus().setTextAlign("justify").run()}><AlignJustify className={iconClass} /></ToolButton>
        <ToolButton title="پاک‌کردن قالب‌بندی" onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}><Eraser className={iconClass} /></ToolButton>
      </div>
      <EditorContent editor={editor} />
      <div className="border-t border-[color:var(--adm-border)] px-4 py-2 text-xs text-[var(--adm-text-muted)]">
        محتوا به‌صورت JSON ساختاریافته ذخیره می‌شود؛ تصاویر داخل دیتابیس کپی نمی‌شوند.
      </div>
    </div>
  );
});

export default ProductReviewEditor;
