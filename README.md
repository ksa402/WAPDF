<div align="center">

<img src="src/icons/icon128.png" width="96" alt="">

# WhatsApp Web PDF Viewer Bypass

Makes downloading from WhatsApp Web faster: one click saves documents (and, optionally, pictures and albums) without opening the viewer.

**Completely free and open source** (MIT): no ads, no accounts, no paid version.

<a href="https://chromewebstore.google.com/detail/kbjgdphjagkijdfkidenhoogajcjffjc">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="store/chrome-web-store-dark.png">
    <img src="store/chrome-web-store-light.png" width="280" alt="Available in the Chrome Web Store">
  </picture>
</a>

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-Support-FFDD00?logo=buy-me-a-coffee&logoColor=black)](https://buymeacoffee.com/ksa402)

</div>

> **بالعربية:** أزرار تنزيل مباشر للمستندات والصور والألبومات في واتساب ويب دون فتح العارض. مجانية تماماً ومفتوحة المصدر.

![Screenshot](store/screenshot1_1280x800.png)

## Features

- 18 languages: Arabic, English, Spanish, Portuguese, French, German, Italian, Turkish, Indonesian, Filipino, Russian, Chinese, Japanese, Korean, Hindi, Bengali, Urdu and Persian; light or dark with your system
- Download button on every document (PDF, Office, archives and more), whatever the WhatsApp language
- Optional (off by default, turn it on in the popup): download buttons for pictures, and for albums (even with "+4"), each picture on its own or all in one zip, named by sender, date and time
- Marks files you have downloaded, and says so when a download fails
- Button labels follow the WhatsApp interface language

![Screenshot](store/screenshot2_1280x800.png)

## Install

Get it from the [Chrome Web Store](https://chromewebstore.google.com/detail/kbjgdphjagkijdfkidenhoogajcjffjc).

Or download the zip from the [latest release](https://github.com/ksa402/WAPDF/releases/latest), extract it, and add the folder with **Load unpacked** in `chrome://extensions` (Developer mode).

To run it from source:

1. Clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Choose **Load unpacked** and select the `src` folder.

> The code here may be newer than the version in the store.

## Usage

1. Open [WhatsApp Web](https://web.whatsapp.com).
2. Press the download button under a document.

## Permissions and privacy

| Access | Why |
| --- | --- |
| `web.whatsapp.com` | Runs only on WhatsApp Web |
| `storage` | Remembers which album buttons you show |

The extension makes no network requests of its own. The optional "Remember downloaded files" keeps only WhatsApp message ids (no names or content) in your own browser, never sent anywhere, and "Restore default settings" erases it. Picture downloads use the bundled [WA-JS](https://github.com/wppconnect-team/wa-js) engine (Apache-2.0) inside the page, loaded only when you press a picture button, and the `storage` permission keeps your two button choices.

## Project structure

```text
src/                 # the extension itself
├── manifest.json
├── _locales/        # store name and description translations
├── content/         # scripts and styles that run on the page
├── icons/           # extension icons
├── popup/           # toolbar popup
└── shared/          # the design and code every popup shares
tools/package.py     # builds the store upload
```

## Development

```sh
npm install
npm run lint
npm run format
npm run package    # creates dist/<name>-<version>.zip
```

## Support

If this saves you time, you can [buy me a coffee](https://buymeacoffee.com/ksa402).

This is an independent project, not affiliated with or endorsed by WhatsApp or Meta.

## License

[MIT](LICENSE)
