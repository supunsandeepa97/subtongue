// The Chrome Web Store package: the browser's own translator does the work on this computer. There is no built-in online service.
export const LOCAL = true, DEFAULT = 'browser', BUSY = 'The AI service is busy.';
export const EXTRA = { browser: { name: 'Built into the browser (nothing leaves this computer)', local: true } };
const NAMES = { gemini: 'Google Gemini', groq: 'Groq', openrouter: 'OpenRouter', mistral: 'Mistral' };
export const consent = s => s === 'browser' ? 'Subtongue reads the captions and title of what you watch, and your browser translates them on this computer. They are not sent anywhere. The first time, the browser downloads its language files.'
  : s === 'ollama' ? 'Subtongue reads the captions and title of what you watch, and passes them to Ollama on this computer. They are not sent anywhere else.'
  : `The captions and title of what you watch are sent to ${NAMES[s]}, the AI service you chose in Settings, to be translated with your own key. That service's own rules say what it keeps. It also sees your internet address, as any website does.`;
export const about = (k, key) => consent(k) + (k === 'ollama' ? ' Ollama must allow browser extensions (OLLAMA_ORIGINS=chrome-extension://*).' : key ? ' Your key stays in this browser and is sent only to that service. By saving, you agree to this.' : '');
export const GIVEN = ['Off. No captions are read until you press “Agree and translate” on Netflix.', 'You have agreed. Captions are read and translated while you watch.'];
export const NONE = 'This browser has no built-in translator. Google Chrome 138 or later has one. In any other browser, add your own AI key in Settings.', ELSE = ', or add your own AI key in Settings';
