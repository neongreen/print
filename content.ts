// deno-lint-ignore-file no-explicit-any
import { Readability } from "@mozilla/readability"
import DOMPurify from "dompurify"
import cash from "cash-dom"
import { Selector } from "cash-dom"

// https://github.com/denoland/deno/issues/16458 causes the typeof shenanigans
const $ = cash as any as typeof cash.default

export type Content = { title: string; html: string }

export function getContent(): Content {
  const a = new Readability(document).parse()
  if (!a || !a.content) throw new Error("reader failed")
  const sanitized = DOMPurify.sanitize(a.content, {
    USE_PROFILES: { html: true },
  })

  const toAbs = (u: string) => {
    try {
      return new URL(u, document.baseURI).href
    } catch {
      return u
    }
  }
  const srcToDims = new Map<string, { w: number; h: number }>()
  Array.from(document.images).forEach((img) => {
    const raw = (img.currentSrc || img.src || "").trim()
    if (!raw) return
    const key = toAbs(raw)
    const w = img.naturalWidth
    const h = img.naturalHeight
    if (w && h) srcToDims.set(key, { w, h })
  })

  const doc = new DOMParser().parseFromString(sanitized, "text/html")
  doc.querySelectorAll("img").forEach((img) => {
    const raw = (img.getAttribute("src") || "").trim()
    if (!raw) return
    const key = toAbs(raw)
    const dims = srcToDims.get(key)
    if (dims && dims.w && dims.h) {
      img.setAttribute("data-width", String(dims.w))
      img.setAttribute("data-height", String(dims.h))
    }
  })

  return { title: a.title || a.siteName || "", html: doc.body.innerHTML }
}

export function processContent(
  content: Content,
  options: { wrapFigures: boolean }
): string {
  const doc = new DOMParser().parseFromString(content.html, "text/html")

  const main = doc.createElement("main")
  const h1 = doc.createElement("h1")
  h1.textContent = content.title
  main.appendChild(h1)

  while (doc.body.firstChild) {
    const node = doc.body.firstChild
    if (node === main) break
    main.appendChild(node)
  }
  doc.body.appendChild(main)

  const singleChild = (x: Selector) => $(x).siblings().length === 0

  $("div>*, a>img", doc)
    .filter((_, x) => singleChild(x))
    .unwrap()

  $("img:not(figure img)", doc).wrap("<figure>")
  $("img", doc).removeAttr("loading")

  $("figure img", doc).each((_, img) => {
    const htmlImg = img as HTMLImageElement
    const figure = $(img, doc).closest("figure")[0]
    const w = parseInt(htmlImg.getAttribute("data-width") || "0", 10)
    const h = parseInt(htmlImg.getAttribute("data-height") || "0", 10)
    const ratio = h ? w / h : 0
    $(figure, doc).addClass(ratio > 2 ? "wide" : "side")
  })

  if (options.wrapFigures) {
    $("p+figure.side", doc).each((_, fig: HTMLElement) => {
      $(fig).add($(fig).prev()).wrapAll("<div class=wrap>")
    })
  }

  return main.innerHTML
}
