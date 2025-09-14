document.addEventListener('DOMContentLoaded', () => {
    const printButton = document.getElementById('printButton');

    printButton.addEventListener('click', async () => {
        try {
            // Get the active tab
            const [tab] = await browser.tabs.query({ active: true, currentWindow: true });

            // Execute the print script in the active tab
            await browser.scripting.executeScript({
                target: { tabId: tab.id },
                func: loadPrintScript
            });

            // Close the popup
            window.close();
        } catch (error) {
            console.error('Error loading print script:', error);
        }
    });
});

function loadPrintScript() {
    // Load and execute the print script from your deployment
    const script = document.createElement('script');
    script.type = 'module';
    script.textContent = `
        (async () => {
            try {
                await import('https://print-sooty.vercel.app/print.js');
            } catch (error) {
                console.error('Failed to load print script:', error);
            }
        })();
    `;
    document.head.appendChild(script);
}
