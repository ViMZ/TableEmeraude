"use client";

import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

/**
 * Éditeur rich text (TipTap / ProseMirror). Le contenu circule en **JSON**
 * stringifié (jamais d'HTML brut → pas de surface XSS). Non contrôlé après le
 * montage : le parent lui donne un `content` initial et remonte le composant via
 * une `key` (l'id de note) pour changer de note. `immediatelyRender: false` est
 * requis en App Router (SSR) pour éviter un mismatch d'hydratation.
 */
export function RichTextEditor({
  content,
  onChange,
  editable = true,
}: {
  content: string;
  onChange?: (json: string) => void;
  /** `false` = mode lecture seule épuré (aucune barre d'outils, aucun cadre). */
  editable?: boolean;
}) {
  const editor = useEditor({
    editable,
    extensions: [StarterKit],
    content: content ? safeParse(content) : undefined,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: editable ? "tiptap min-h-[16rem] px-4 py-3" : "tiptap",
      },
    },
    onUpdate: editable
      ? ({ editor }) => onChange?.(JSON.stringify(editor.getJSON()))
      : undefined,
  });

  // Mode lecture : contenu rendu tel quel, sans chrome.
  if (!editable) {
    return <EditorContent editor={editor} />;
  }

  return (
    <div className="rounded-lg border border-divider bg-base-900">
      <Toolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
}

function safeParse(json: string): object | undefined {
  try {
    return JSON.parse(json);
  } catch {
    return undefined;
  }
}

/* ------------------------------ Barre d'outils ------------------------------ */

const btn =
  "flex h-8 min-w-8 items-center justify-center rounded px-1.5 text-sm text-content-muted transition-colors hover:bg-base-500 hover:text-content-strong disabled:opacity-30";
const btnActive = "bg-blurple/30 text-content-strong";

/** Bouton de barre d'outils (hissé au module : pas de composant créé au render). */
function Btn({
  onClick,
  active,
  label,
  children,
}: {
  onClick: () => void;
  active?: boolean;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={`${btn} ${active ? btnActive : ""}`}
    >
      {children}
    </button>
  );
}

function Toolbar({ editor }: { editor: Editor | null }) {
  if (!editor) {
    return <div className="h-11 border-b border-divider" aria-hidden />;
  }

  return (
    <div className="flex flex-wrap items-center gap-0.5 border-b border-divider p-1.5">
      <Btn
        label="Gras"
        active={editor.isActive("bold")}
        onClick={() => editor.chain().focus().toggleBold().run()}
      >
        <strong>B</strong>
      </Btn>
      <Btn
        label="Italique"
        active={editor.isActive("italic")}
        onClick={() => editor.chain().focus().toggleItalic().run()}
      >
        <em>I</em>
      </Btn>
      <Btn
        label="Souligné"
        active={editor.isActive("underline")}
        onClick={() => editor.chain().focus().toggleUnderline().run()}
      >
        <span className="underline">U</span>
      </Btn>
      <Btn
        label="Barré"
        active={editor.isActive("strike")}
        onClick={() => editor.chain().focus().toggleStrike().run()}
      >
        <span className="line-through">S</span>
      </Btn>

      <span className="mx-1 h-5 w-px bg-divider" aria-hidden />

      <Btn
        label="Titre 1"
        active={editor.isActive("heading", { level: 1 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
      >
        H1
      </Btn>
      <Btn
        label="Titre 2"
        active={editor.isActive("heading", { level: 2 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
      >
        H2
      </Btn>
      <Btn
        label="Titre 3"
        active={editor.isActive("heading", { level: 3 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
      >
        H3
      </Btn>

      <span className="mx-1 h-5 w-px bg-divider" aria-hidden />

      <Btn
        label="Liste à puces"
        active={editor.isActive("bulletList")}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
      >
        • —
      </Btn>
      <Btn
        label="Liste numérotée"
        active={editor.isActive("orderedList")}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
      >
        1.
      </Btn>
      <Btn
        label="Citation"
        active={editor.isActive("blockquote")}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
      >
        ❝
      </Btn>
      <Btn
        label="Code"
        active={editor.isActive("code")}
        onClick={() => editor.chain().focus().toggleCode().run()}
      >
        {"</>"}
      </Btn>

      <span className="mx-1 h-5 w-px bg-divider" aria-hidden />

      <Btn label="Annuler" onClick={() => editor.chain().focus().undo().run()}>
        ↶
      </Btn>
      <Btn label="Rétablir" onClick={() => editor.chain().focus().redo().run()}>
        ↷
      </Btn>
    </div>
  );
}
