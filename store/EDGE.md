# Microsoft Edge Add-ons listing
**Package:** `dist/subtongue-<version>.zip`  ·  **Logo:** `logo-300.png`  ·  **Small tile:** `promo-440x280.png`  ·  **Screenshots:** `screenshot-1.png` to `-3.png`

**Visibility:** Public  ·  **Markets:** all  ·  **Category:** Entertainment  ·  **Mature content:** no
**Website and support:** https://github.com/supunsandeepa97/subtongue and its `/issues` page

## Privacy page
**Single purpose:** Translate the captions of the Netflix title being played into the viewer's language and show them on the picture.

**Permissions**
- storage: keeps the viewer's settings and finished translations on their computer.
- unlimitedStorage: finished translations of many titles can pass the normal storage limit.
- Host, ai-gateway.kilo.ai: sends caption lines to be translated, only after the viewer presses "Agree and translate".
- www.netflix.com (content scripts): reads the caption track of the title being played and shows the translation over the picture.
- Optional hosts (Gemini, Groq, OpenRouter, Mistral, localhost): asked for only if the viewer chooses that AI service in Settings.

**Remote code:** No. Once a day it downloads one text file from GitHub (language notes, names of AI models, a version number). It is checked, used as text, and never run.
**Data collected:** website content (caption text and the title). Shared with the AI service the viewer uses, only to translate. Not sold, not used for advertising or credit decisions.
**Privacy policy:** https://github.com/supunsandeepa97/subtongue/blob/main/PRIVACY.md

## Store listing (English)
**Description**
Subtongue translates the captions of what you are watching on Netflix into the language you choose, and shows them on the picture.

- Over 140 languages, or type any other
- Starts within seconds, then keeps translating ahead while you watch
- Learns who is who first, so names and politeness stay the same
- Shows the original line below if you like; change size, position and timing
- Loads your own .srt or .zip file
- No account and no key needed. You can use your own AI key if you prefer

Before anything is sent, Subtongue asks you. The captions and title go to an AI service to be translated; the free one may keep them to improve its services. You can stop this at any time with "Stop sending captions" in Settings.

Translations are made by a machine and can contain mistakes. The free service is shared, has an hourly limit and can be busy at times.

You need your own Netflix subscription. Subtongue does not unlock, download or copy video. It is not made by, or connected with, Netflix. Netflix is a trademark of Netflix, Inc.

**Search terms:** subtitles, translate, captions, translation, foreign films, languages, subtitle translator

## Notes for certification
No account is needed for Subtongue itself. To test it you need a Netflix subscription.
1. Open netflix.com and play any title that has captions.
2. In the Subtongue box at the top right, choose a language and press "Agree and translate". Nothing is sent before this.
3. Translated lines appear within a few seconds. If the shared free AI has reached its limit, a message says so and the original captions stay on.
4. To take permission back: Settings, "Stop sending captions".
The source code is public: https://github.com/supunsandeepa97/subtongue
