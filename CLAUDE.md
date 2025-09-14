# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

All commands are run via `mise`:

- `mise run build` - Build the print.js bundle and copy styles to dist/
- `mise run check` - Type check TypeScript/TSX files
- `mise run deploy` - Build and deploy to Vercel production
- `mise run copy` - Deploy and copy bookmarklet to clipboard
- `mise run build-extension` - Build Safari web extension with bundled assets

## Architecture

This is a web-based print optimization tool that transforms web pages for better printing. It has two deployment targets:

### Web Bookmarklet
- **Entry point**: `print.tsx` - Main React component that replaces page content
- **Content processing**: `content.ts` - Extracts and processes page content using Mozilla Readability
- **UI**: `Controls.tsx` - Control panel for print settings (font size, padding, image width, etc.)
- **Deployment**: Bundled to `dist/print.js` and deployed to Vercel as a static site

### Safari Web Extension
- **Location**: `ext/Print/` - Xcode project for macOS Safari extension
- **Architecture**: Uses `browser.scripting.executeScript()` to inject the bundled print.js on toolbar button click
- **Build process**: Copies bundled assets to extension resources, builds with Xcode, and packages to `ext/dist/Print.app`

### Content Processing Pipeline
1. **Extract**: Uses Mozilla Readability to extract main content from any webpage
2. **Sanitize**: DOMPurify cleans the HTML
3. **Process**: Custom logic wraps images in figures, handles aspect ratios, optionally wraps figures with text
4. **Render**: React replaces the entire page with optimized print-friendly version

### Key Technical Details
- **Deno runtime**: Uses Deno 2.5.0 with npm imports for dependencies
- **Bundling**: `deno bundle` creates browser-compatible JavaScript with CSS imports
- **Shadow DOM**: Uses react-shadow to isolate styles from the host page
- **Extension manifest**: Manifest v3 with `activeTab` and `scripting` permissions for on-demand execution

The extension is designed for on-demand use - it only activates when the user clicks the toolbar button, transforming the current page into a print-optimized version with customizable settings.

## Documentation

- [Safari Web Extension Browser Compatibility](https://developer.apple.com/documentation/safariservices/assessing-your-safari-web-extension-s-browser-compatibility) - Apple's guide for Safari extension development and cross-browser compatibility
- [Chrome Extension activeTab Tutorial](https://developer.chrome.com/docs/extensions/get-started/tutorial/scripts-activetab) - Chrome's guide for script injection using activeTab permissions
- [Apple Safari Extension Sample](https://docs-assets.developer.apple.com/published/cdc20af77aa3/DevelopingASafariWebExtension.zip) - Official Apple sample project showing Safari web extension patterns
- do not copy any files into the built extension. what xcodebuild produces is what we should get