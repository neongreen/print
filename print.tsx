// deno-lint-ignore-file no-explicit-any ban-unused-ignore

import React, { useState } from "react"
import ReactDOM from "react-dom/client"
import { getContent, processContent } from "./content.ts"
import { Controls } from "./Controls.tsx"
import { MantineProvider } from "@mantine/core"
import root from "react-shadow"
import "@mantine/core/styles.css"

function PrintView({ content }: { content: { title: string; html: string } }) {
  const [fs, setFs] = useState(16)
  const [pad, setPad] = useState(16)
  const [iw, setIw] = useState(30)
  const [bind, setBind] = useState(10)
  const [kp, setKp] = useState(true)
  const [wrapFigures, setWrapFigures] = useState(false)

  const cssVars = {
    "--fs": `${fs}px`,
    "--pad": `${pad}px`,
    "--imgw": `${iw}%`,
    "--bind": `${bind}mm`,
  } as React.CSSProperties

  const processedHtml = processContent(content, { wrapFigures })

  return (
    <>
      {/* idk why but i have to load bundled styles (mantine) here */}
      <style>{`@import "${
        new URL("print.css", import.meta.url).href
      }";`}</style>

      <MantineProvider>
        <Controls
          fs={fs}
          setFs={setFs}
          pad={pad}
          setPad={setPad}
          iw={iw}
          setIw={setIw}
          bind={bind}
          setBind={setBind}
          kp={kp}
          setKp={setKp}
          wrapFigures={wrapFigures}
          setWrapFigures={setWrapFigures}
        />
      </MantineProvider>

      <root.div>
        <style>{`@import "${
          new URL("styles.css", import.meta.url).href
        }";`}</style>
        <main
          className={kp ? "keepP" : ""}
          style={cssVars}
          dangerouslySetInnerHTML={{ __html: processedHtml }}
        />
      </root.div>
    </>
  )
}

function main() {
  const content = getContent()

  // Erase everything we had on the page before
  document.documentElement.innerHTML = ""

  document.title = content.title
  const rootEl = document.getElementById("root") || document.body

  ReactDOM.createRoot(rootEl).render(<PrintView content={content} />)
}

main()

// javascript:(async ()=>{(await import('https://localhost/print.js')).default()})()
// javascript:(async ()=>{(await import('https://localhost/print.js'))})()
