/**
 * RichTextEditor — thin wrapper around Quill 2.x
 * Uses a ref-based mount so it works with React 19 without react-quill.
 *
 * Props:
 *   value    {string}  HTML string (controlled)
 *   onChange {fn}      called with new HTML string on every keystroke
 *   placeholder {string}
 */
import { useEffect, useRef, useState } from "react";
import styles from "../styles/RichTextEditor.module.css";

const TOOLBAR = [
  [{ header: [2, 3, false] }],
  ["bold", "italic", "underline", "strike"],
  [{ list: "ordered" }, { list: "bullet" }],
  ["blockquote", "link"],
  ["clean"],
];

export default function RichTextEditor({ value = "", onChange, placeholder }) {
  const containerRef = useRef(null); // stable outer wrapper
  const quillRef = useRef(null);
  const skipSync = useRef(false);
  const [isReady, setIsReady] = useState(false);

  // Mount Quill dynamically once
  useEffect(() => {
    let cancelled = false;

    async function initQuill() {
      if (!containerRef.current) return;

      const [{ default: Quill }] = await Promise.all([
        import("quill"),
        import("quill/dist/quill.snow.css"),
      ]);

      if (cancelled || !containerRef.current) return;

      // Wipe any DOM left by a previous mount (StrictMode runs effects twice)
      containerRef.current.innerHTML = "";

      // Give Quill a fresh target element inside the stable container
      const editorDiv = document.createElement("div");
      containerRef.current.appendChild(editorDiv);

      const q = new Quill(editorDiv, {
        theme: "snow",
        placeholder: placeholder || "Write product description…",
        modules: { toolbar: TOOLBAR },
      });

      if (value) {
        const delta = q.clipboard.convert({ html: value });
        q.setContents(delta, "silent");
      }

      q.on("text-change", () => {
        if (!onChange) return;
        skipSync.current = true;
        const html =
          typeof q.getSemanticHTML === "function"
            ? q.getSemanticHTML()
            : q.root.innerHTML;
        onChange(html === "<p><br></p>" || html === "<p></p>" ? "" : html);
        skipSync.current = false;
      });

      quillRef.current = q;
      setIsReady(true);
    }

    const currentContainer = containerRef.current;
    initQuill();

    return () => {
      cancelled = true;
      quillRef.current = null;
      if (currentContainer) currentContainer.innerHTML = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync value prop → Quill when parent changes it externally (form reset, load)
  useEffect(() => {
    const q = quillRef.current;
    if (!q || skipSync.current) return;
    const current =
      typeof q.getSemanticHTML === "function"
        ? q.getSemanticHTML()
        : q.root.innerHTML;
    const normalised = current === "<p><br></p>" || current === "<p></p>" ? "" : current;
    if (value !== normalised) {
      const delta = q.clipboard.convert({ html: value || "" });
      q.setContents(delta, "silent");
    }
  }, [value]);

  return (
    <div className={styles.wrap} ref={containerRef}>
      {!isReady && (
        <div className="flex h-32 w-full animate-pulse items-center justify-center rounded border border-neutral-200 bg-neutral-50 text-xs text-neutral-400 dark:border-neutral-800 dark:bg-neutral-900">
          Loading editor...
        </div>
      )}
    </div>
  );
}
