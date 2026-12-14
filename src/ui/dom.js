export const byId = (id) => document.getElementById(id);
export const setPressed = (id, pressed) => byId(id).setAttribute('aria-pressed', String(pressed));
