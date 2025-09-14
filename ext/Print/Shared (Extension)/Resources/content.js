// Content script for Print extension
// This script runs in the context of web pages and can be used for communication with the popup

browser.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log("Print extension received message:", request);

    if (request.action === "loadPrintScript") {
        loadPrintScript();
        sendResponse({ success: true });
    }
});

function loadPrintScript() {
    // Alternative method to load the print script if needed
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
