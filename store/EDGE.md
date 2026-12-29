# Microsoft Edge Add-ons listing (1.2.0)
This package uses only Edge's own translator. It has no online service.

**Package:** `dist/subtongue-1.2.0-edge-store.zip` (made with `EDGE=1.2.0 node build.mjs`)
**Logo:** `store/logo-300.png`  ·  **Small tile:** `promo-440x280.png`  ·  **Screenshots (1280x800):** `store/edge/screenshot-1.png` to `-3.png`
**Visibility:** Public  ·  **Markets:** all  ·  **Category:** Entertainment  ·  **Mature content:** no
**Website:** https://sandeepagroup.us.ci/  ·  **Support:** https://github.com/supunsandeepa97/subtongue/issues

## Privacy page
**Single purpose:** Translate the captions of the Netflix title being played and show them on the picture.

**Permission reasons**
- storage: keeps the viewer's settings and finished translations on their computer.
- unlimitedStorage: finished translations of many titles can pass the normal storage limit.
- www.netflix.com (content scripts): reads the caption track of the title being played and shows the translation over the picture. It runs on no other site.

**Remote code:** No.

**Data use, tick one:** Website content (caption text and the title being played). It is read on the viewer's computer, translated there by Edge, and not sent anywhere.

**Statements to certify**: not sold or passed to third parties; not used for anything unrelated to the single purpose; not used for creditworthiness or lending.

**Privacy policy:** https://github.com/supunsandeepa97/subtongue/blob/main/PRIVACY-EDGE.md (must be public before sending)

## Store listing (English)
**Short description (from the package):** Watch Netflix in your own language. Edge translates the captions on your computer. Free, open source, no account.

**Description**
Subtongue shows the captions of what you are watching on Netflix in your own language, on the picture.

- Free, with no account and no payment
- Private: Edge translates on your own computer, so captions are not sent anywhere
- More than 100 languages, among them Arabic, Bangla, Chinese, French, German, Hindi, Indonesian, Japanese, Korean, Portuguese, Sinhala, Spanish, Tamil, Thai, Turkish and Urdu
- See the original line below the translation, handy when you are learning a language
- Change the text size, position and timing
- Load your own .srt or .zip subtitle file
- Open source

For a new language, Edge first downloads its language files. They can be about 200 MB, so it takes a minute or more. Keep watching with the original captions until it is ready.

Good to know
- You need Microsoft Edge 148 or later on a computer.
- Translations are made by a machine and can contain mistakes. Jokes and sayings are sometimes translated word for word.
- You need your own Netflix subscription. Subtongue does not unlock, download or copy video.

Subtongue is not made by, or connected with, Netflix or Microsoft. Netflix is a trademark of Netflix, Inc. Microsoft Edge is a trademark of Microsoft.

**Search terms (7):** subtitles · captions · translate subtitles · subtitle translator · foreign films · dual subtitles · language learning

## Notes for certification
Subtongue needs no account. To see it work you need a Netflix subscription.
1. Open netflix.com and play a title with English captions.
2. In the Subtongue box at the top right choose a language, for example Spanish, and press "Agree and translate". No captions are read before this.
3. The first time, Edge downloads its language files. If a button "Download and translate" appears, press it. The box shows the progress.
4. Translated lines appear over the picture. No network request carries captions.
5. To take permission back: Settings, "Stop translating".
Translation uses Edge's built-in Translator API (local.js). The source is public: https://github.com/supunsandeepa97/subtongue
