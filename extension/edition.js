// What differs between the packages. This one is for GitHub and Firefox; store/chrome/edition.js replaces it in the Chrome Web Store package.
export const LOCAL = false, DEFAULT = 'free', BUSY = 'The free AI is busy.';
export const EXTRA = {};
export const consent = () => 'The captions and title of what you watch are sent to a free AI service (Kilo, which passes them to AI companies) to be translated. They may keep them to improve their services. The service also sees your internet address, as any website does. You can use your own AI key instead in Settings.';
export const about = k => k === 'free' ? 'Works straight away. It is shared, so it can be busy at times. Captions and titles go to Kilo and the AI companies behind it, which may keep them to improve their services.' : k === 'ollama' ? 'Runs on your own computer. Nothing leaves it. Ollama must allow browser extensions (OLLAMA_ORIGINS=chrome-extension://*,moz-extension://*).' : 'Uses your own account with this service. Your key stays in this browser and is sent only to that service.';
export const GIVEN = ['Off. Nothing is sent until you press “Agree and translate” on Netflix.', 'You have agreed. Captions are sent while you watch.'];
export const NONE = '', ELSE = '';
