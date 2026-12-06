const key = mode => 'synapse-academy-name:' + mode;

export function sendAcademyName(mode, name) {
 const draft = name.trim();
 if (!draft || draft.length > 100) throw Error('Use an academy name of 1–100 characters.');
 try {
  sessionStorage.setItem(key(mode), draft);
 } catch {
  throw Error('Browser storage is unavailable. Enter the academy name in the other tool.');
 }
 location.assign('/academy?mode=' + mode);
}

export function takeAcademyName(mode) {
 try {
  const draft = sessionStorage.getItem(key(mode));
  sessionStorage.removeItem(key(mode));
  return draft?.length <= 100 ? draft : null;
 } catch {
  return null;
 }
}
