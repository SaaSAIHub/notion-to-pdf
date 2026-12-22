<p align="center">
  <img src="public/icons/icon-128.png" width="88" height="88" alt="Notion to PDF">
</p>

# Notion to PDF

Save a Notion page as a PDF using Chrome’s print preview. Include collapsed sections, adjust the scale, and check the page breaks before saving. Export runs in your browser and requires no subscription.

[**Add to Chrome**](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho) · [What’s new in 1.1.0](CHANGELOG.md)

## Save a page

1. Install the extension in Chrome 120 or later and refresh any open Notion tabs.
2. Open the document as a full page on `app.notion.com`, `notion.so`, or `notion.site`. Click the extension icon if you want to change the print settings.
3. Click **Export PDF** in the upper right of the Notion page. Keep the tab open and review any warnings about missing content.
4. In Chrome’s print preview, choose **Save as PDF**, check the layout, and click **Save**.

The extension removes its temporary print copy when you close the print dialog.

## Print settings

Chrome saves your preferences locally and applies them to the next export.

| Option | Default | Effect |
| --- | --- | --- |
| Avoid splitting images | On | Keeps images on one page when possible. Very tall images may shrink. |
| Expand toggles when exporting | Off | Opens nested toggles to capture their content, then restores their previous state. |
| Print scale | 100% | Scales the print copy from 50% to 100%. Chrome applies any additional print scaling on top. |

For a page with a database, protected images, or embedded content, check the preview carefully. The extension can only include content it can read from the page. Open side previews as full pages before exporting.

The interface follows your browser language by default. You can also choose English, 简体中文, 日本語, 한국어, Deutsch, Français, Español, Tiếng Việt, or Português (Brasil). The document stays in its original language.

## Privacy and permissions

The extension uses Chrome’s `storage` permission for language and print preferences. Its content script runs on supported Notion pages to prepare the print copy. It does not send the document to a conversion service.

The optional PDFTranslator link opens an external site with a referral tag. It does not include the page title, URL, or content, and clicking it does not upload a PDF.

## Build from source

Use Node.js 22 or later and npm.

```sh
npm ci
npm run build
```

Open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, and select the generated `dist` directory. After rebuilding, reload the extension and refresh the Notion tab.

### Test and package

```sh
npx playwright install chromium
npm run check
npm run zip
```

`npm run check` runs unit tests, builds the extension, and runs Chromium tests on synthetic pages. The tests intercept the print dialog. To check the final save step, export a page manually in Chrome.

`npm run zip` builds a versioned extension archive. To regenerate the bundled icons after changing the [source image](assets/icons/notion-pdf-origami-blue.png), run `npm run icons` before building.
