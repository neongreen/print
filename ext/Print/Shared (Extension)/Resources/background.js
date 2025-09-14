// Handle toolbar button clicks
browser.action.onClicked.addListener(async (tab) => {
  try {
    // Inject the print script directly as a content script
    await browser.scripting.executeScript({
      target: { tabId: tab.id },
      func: async (url) => {
        await import(url)
      },
      args: [browser.runtime.getURL("print.js")],
    })
  } catch (error) {
    console.error("Error loading print script:", error)
  }
})
