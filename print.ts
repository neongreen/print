// deno-lint-ignore-file prefer-const

import { type Selector } from "https://esm.sh/cash-dom@8.1.5/dist/cash.d.ts"

// Keep this code as minimal as possible - focus on core functionality
;(async () => {
  let { Readability } = await import(
    "https://esm.sh/@mozilla/readability@0.5.0"
  )
  let { default: DOMPurify } = await import("https://esm.sh/dompurify@3.1.6")
  await import("https://esm.sh/alpinejs@3.15.0/dist/cdn.min.js")
  let { default: $ } = await import("https://esm.sh/cash-dom@8.1.5")

  await import(
    "https://esm.sh/@shoelace-style/shoelace@2.20.1/dist/shoelace.js"
  )

  let a = new Readability(document).parse()
  if (!a || !a.content) throw new Error("reader failed")

  a.title = a.title || a.siteName || ""

  document.documentElement.replaceWith(document.createElement("html"))
  document.documentElement.innerHTML = `
<head><meta charset=utf-8>
<link rel="stylesheet" href="https://esm.sh/@shoelace-style/shoelace@2.20.1/cdn/themes/light.css">
<style>
body{font-family:system-ui,-apple-system,BlinkMacSystemFont,sans-serif;line-height:1.5}
main{
 font-size:var(--fs);
 figure{
  break-inside:avoid;
  img{max-width:100%;border:1px solid #eee}
  p{margin-top:0}
  figcaption{font-size:0.7em;line-height:1.4}
 }
 figure.side{
  float:right;clear:right;margin:1em 0 1em 2em;max-width:var(--imgw)
 }
 figure.wide{
  margin:1em auto;text-align:center;max-width:70%;
  img{max-height:3cm}
 }
 .wrap{
  clear:both;
  figure{clear:none}
 }
}
.keepP p{break-inside:avoid}
@media print{sl-card{display:none}}
</style></head>

<body x-data="{fs:16,pad:16,iw:30,bind:10,kp:true}" x-bind:style="'--fs:'+fs+'px;--pad:'+pad+'px;--imgw:'+iw+'%;--bind:'+bind+'mm'">
<div style="max-width:44rem;margin:0 auto;padding:var(--pad)">
<sl-card style="position:sticky;top:0">
 <sl-range label=font x-model=fs></sl-range>
 <sl-range label=margins x-model=pad></sl-range>
 <sl-range label=img-w x-model=iw></sl-range>
 <sl-range label=bind x-model=bind></sl-range>
 <sl-checkbox x-model=kp checked>keep paragraphs</sl-checkbox>
 <sl-button id=wrap>figures</sl-button>
</sl-card>
<main :class="{'keepP':kp}"><h1></h1></main>
</div></body>`

  document.title = a.title

  $("main").append(
    DOMPurify.sanitize(a.content, { USE_PROFILES: { html: true } })
  )

  $("h1").text(a.title)

  let singleChild = (x: Selector) => $(x).siblings().length === 0

  // Remove useless divs and images in links
  $("div>*, a>img")
    .filter((_, x) => singleChild(x))
    .unwrap()

  // Images not wrapped in a figure -> wrap in a figure
  $("img:not(figure img)").wrap("<figure>")

  // Remove lazy loading and width/height
  $("img").removeAttr("loading width height")

  // Handle wide images (>2:1 aspect ratio)
  let checkImageRatio = (img: HTMLImageElement) => {
    $(img)
      .closest("figure")
      .addClass(img.naturalWidth / img.naturalHeight > 2 ? "wide" : "side")
  }

  $("figure img").each((_, img) => {
    let htmlImg = img as HTMLImageElement
    if (htmlImg.complete) {
      checkImageRatio(htmlImg)
    } else {
      $(img).one("load error", () => checkImageRatio(htmlImg))
    }
  })

  // Bind images to their preceding paragraphs
  $("#wrap").on("click", () =>
    $("p+figure.side").each((_, fig) =>
      $(fig).add($(fig).prev()).wrapAll("<div class=wrap>")
    )
  )

  /* await import("https://unpkg.com/pagedjs/dist/paged.polyfill.js") */
})()
