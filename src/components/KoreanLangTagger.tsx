import { useEffect } from "react";

const HANGUL = /[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7A3]/;
const OTHER_LETTERS = /[A-Za-z\u00C0-\u024F\u0600-\u06FF\u4E00-\u9FFF]/;
const SKIP = "script,style,textarea,input,svg,code,pre,[contenteditable]";

/** Only Korean in this element's own text? Mixed sentences are left alone. */
export function ownTextIsKorean(el: Element): boolean {
  let text = "";
  el.childNodes.forEach((n) => { if (n.nodeType === 3) text += n.nodeValue ?? ""; });
  return HANGUL.test(text) && !OTHER_LETTERS.test(text);
}

export function tagKorean(el: Element): void {
  if (el.matches(SKIP)) return;
  const ours = el.hasAttribute("data-ko-auto");
  if (ownTextIsKorean(el)) {
    if (!ours && !el.hasAttribute("lang")) {
      el.setAttribute("lang", "ko");
      el.setAttribute("data-ko-auto", "");
    }
  } else if (ours) {
    el.removeAttribute("lang");
    el.removeAttribute("data-ko-auto");
  }
}

/**
 * Marks Korean text as Korean, so a screen reader says it with a Korean voice.
 *
 * About 60 screens (mostly the games) print Korean without lang="ko". One
 * watcher covers them and every screen added later; <Korean> stays the right
 * way to write new markup, and an element that already has a lang is not touched.
 */
export default function KoreanLangTagger() {
  useEffect(() => {
    const root = document.getElementById("root");
    if (!root || typeof MutationObserver === "undefined") return;
    const queue = new Set<Element>();
    let timer: ReturnType<typeof setTimeout> | null = null;
    const flush = () => {
      timer = null;
      queue.forEach((el) => { if (el.isConnected) tagKorean(el); });
      queue.clear();
    };
    const add = (n: Node) => {
      if (n.nodeType === 3) { if (n.parentElement) queue.add(n.parentElement); return; }
      if (n.nodeType !== 1) return;
      if (!HANGUL.test(n.textContent ?? "")) return;
      queue.add(n as Element);
      (n as Element).querySelectorAll("*").forEach((el) => queue.add(el));
    };
    const observer = new MutationObserver((records) => {
      for (const r of records) {
        if (r.type === "characterData") add(r.target);
        else { r.addedNodes.forEach(add); if (r.target.nodeType === 1) queue.add(r.target as Element); }
      }
      if (queue.size && !timer) timer = setTimeout(flush, 150);
    });
    add(root);
    flush();
    observer.observe(root, { childList: true, subtree: true, characterData: true });
    return () => { observer.disconnect(); if (timer) clearTimeout(timer); };
  }, []);
  return null;
}
