<img src="logo/logo.svg" width="96" alt="">

# Subtongue
Watch Netflix in your own language. Subtongue reads the captions Netflix already offers, translates them with AI while you watch, and shows them on the picture. Free, open source, no account, no key.

- Over 140 languages in the list, or type any other
- Starts within seconds; the rest is translated while you watch, about 20 minutes ahead
- Reads the whole script first to learn who is who, so names and politeness stay the same
- Dual subtitles: show the original line below yours, change size, position and timing, or load your own `.srt` / `.zip`
- Finished lines are saved only on your computer

![Subtongue on the picture, with its panel open](store/screenshot-1.png)

## Install
### Firefox (140 or newer, on a computer)
Open [Subtongue in Mozilla's add-on store](https://addons.mozilla.org/firefox/addon/subtongue/?utm_source=github.com&utm_medium=readme), press **Add to Firefox**, then **Add**. It updates by itself.

### Chrome, Brave, Edge, Opera, Vivaldi
1. Download `subtongue-1.1.1.zip` from [Releases](../../releases/latest) and unzip it to a folder you will keep.
2. Open `chrome://extensions` (`brave://extensions`, `edge://extensions`) and turn on **Developer mode**.
3. Click **Load unpacked** and choose the unzipped folder.
4. Play something on Netflix, choose your language and press **Agree and translate**.

Keys: `[` earlier, `]` later, `h` show or hide.

## Updates
Language guides and the list of free AI models update by themselves from this page, at most once a day. Firefox installs full new versions by itself too. Chromium browsers do not let extensions from outside their store replace their own program files, so in Chrome, Brave and the like Subtongue shows a notice for a full new version: download the ZIP, unzip it over the same folder, and press **Reload** in Settings. Your settings and finished translations stay.

## The AI
The default is [Kilo's gateway](https://kilo.ai/docs/gateway/authentication), which allows its free models to be used without an account. It is shared and limited per internet address, so it can be busy; Subtongue then waits and carries on by itself. In Settings you can use your own Gemini, Groq, OpenRouter or Mistral key, or Ollama on your own computer. There are no keys in this code.

Machine translation makes mistakes, and quality differs between languages.

## Limits
Works on netflix.com in Firefox and Chromium browsers on a computer. The title needs text captions. Netflix can change its page at any time and break this. It does not unlock, download or copy video.

## Test
`npm i`, then `BROWSER="/path/to/browser" npm test`. For Firefox: `node build.mjs`, then `FIREFOX=... GECKODRIVER=... node test/firefox.mjs`. Uses a mock Netflix page, a mock AI and made-up dialogue. `bash test/run.sh live` uses the real free AI.

## Licence
MIT. See [LICENSE](LICENSE), [NOTICE](NOTICE) and [PRIVACY](PRIVACY.md). Not made by, or connected with, Netflix or Kilo.

## Make your language better

`extension/guides.js` has a short note for each language: how people really talk, the usual "you", and common mistakes. If a translation sounds wrong in your language, open an issue with the original line and what people would really say, or send a pull request. `node test/quality.mjs` compares rules on made-up dialogue with the real free AI.
