// Handle toolbar button clicks
browser.action.onClicked.addListener(async (tab) => {
    try {
        // Execute the print script in the active tab
        await browser.scripting.executeScript({
            target: { tabId: tab.id },
            func: loadPrintScript
        });
    } catch (error) {
        console.error('Error loading print script:', error);
    }
});

function loadPrintScript() {
    // Load and execute the print script from your deployment
    const script = document.createElement('script');
    script.type = 'module';
    script.textContent = `
        (async () => {
            try {
                console.log('Loading print script...');
                await import('https://print-sooty.vercel.app/print.js');
            } catch (error) {
                console.error('Failed to load print script:', error);
            }
        })();
    `;
    document.head.appendChild(script);
}

// Keep the original message listener for compatibility
browser.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log("Print extension received message:", request);

    if (request.action === "loadPrintScript") {
        loadPrintScript();
        sendResponse({ success: true });
    }
});
