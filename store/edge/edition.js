// The Microsoft Edge Add-ons package: Edge's own translator does all the work on this computer. It has no online service and no keys.
export const LOCAL = true, DEFAULT = 'browser', BUSY = '';
export const NONE = 'Edge has no built-in translator here. It needs Microsoft Edge 148 or later on a computer.', ELSE = '';
export const consent = () => 'Subtongue reads the captions and title of what you watch, and Edge translates them on this computer. They are not sent anywhere. For a new language, Edge first downloads its language files, which can be about 200 MB. You can stop this at any time in Settings.';
export const GIVEN = ['Off. No captions are read until you press “Agree and translate” on Netflix.', 'You have agreed. Captions are read and translated on this computer while you watch.'];
