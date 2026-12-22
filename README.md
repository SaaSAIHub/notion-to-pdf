English · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Tiếng Việt](README.vi.md) · [Português (Brasil)](README.pt-BR.md)

[![Notion to PDF — Add to Chrome](docs/images/en-landing.webp)](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=en)

[↓ Add to Chrome](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=en)

# Notion to PDF — Save a Notion page as a PDF

Keep a copy of your meeting notes, a project brief or a travel plan for offline reading. Export directly from the page and check the layout in Chrome’s print preview before saving.

**Local export · No subscription · Desktop Chrome 120+ · 9 interface languages**

![Kyoto in spring — PDF](docs/images/en-workspace.webp)

*This PDF came from a fictional travel note. The itinerary and checklist are preserved, while the Notion toolbar stays out of the file.*

## Make Notion documents easier to print and read

- **Avoid splitting images** · Keep each image on a single page when possible. Very tall images may shrink to fit.
- **Expand toggles when exporting** · Include content inside supported toggles, even nested ones. The extension restores their original state after capture.
- **Print scale** · Choose preset scales from 50% to 100%. Adjust paper size, orientation and page range in the browser print preview.

## How to export Notion to PDF

1. Install the extension from the [Chrome Web Store](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=en) and refresh your Notion tab.
2. Open the document as a full page. Click the extension icon to adjust the print settings.
3. Click **Export PDF** at the top right. Keep the tab open and review any warnings.
4. Choose Save as PDF in the browser print preview. Check the layout and save your file.

![Kyoto in spring — Export PDF](docs/images/en-export.webp)

*The red circle marks the extension’s button on a sample page.*

## Set it once, reuse it

![Print options — Choose language](docs/images/en-settings.webp)

Your language and print settings are saved on this device. Changing the interface language leaves your document in its original language. The extension uses Chrome’s `storage` permission for your preferences. The interface follows Chrome’s language unless you select another one.

**Defaults** · Avoid splitting images (on) · Expand toggles when exporting (off) · Print scale (100%)

## Useful to know

- Incomplete content is reported before printing. Databases, protected images and external embeds may have limitations.
- Chrome applies its own scaling on top of the extension’s scale. Leave Chrome at 100% to use only the extension’s setting.

## Local export and privacy

**Notion** · `app.notion.com` · `notion.so` · `notion.site`

Document content is processed locally and is not uploaded to a remote conversion service. Loading the Notion page and its images may still contact their original sources. [View extension privacy policy](https://cdn.pdftranslator.org/tam/cdn/chrome-notion-to-pdf-ext/privacy-policy.html)

## Need a translation?

The optional [PDFTranslator.org](https://pdftranslator.org/) link opens a separate service. The extension sends no document content with the link. You choose whether to upload your saved PDF.

## Build from source

Node.js 22+ · npm

```sh
npm ci
npm run build
```

Enable **Developer mode** at `chrome://extensions` and use **Load unpacked** to select `dist`. Run the following commands to test the extension and build a ZIP archive.

```sh
npx playwright install chromium
npm run check
npm run zip
```

[Release notes](CHANGELOG.md)
