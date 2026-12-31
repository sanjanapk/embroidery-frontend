/**
 * Plain in-memory token store.
 *
 * Deliberately NOT backed by localStorage/sessionStorage/cookies — the token
 * lives only in JS memory for the lifetime of the tab, per the requirement
 * that the JWT never touches persistent storage. This means a hard refresh
 * logs the user out; AuthContext below sends them back to /login when that
 * happens.
 */
let currentToken = null;

export function setToken(token) {
  currentToken = token;
}

export function getToken() {
  return currentToken;
}

export function clearToken() {
  currentToken = null;
}
