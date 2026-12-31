import { jwtDecode } from 'jwt-decode';

/**
 * Decodes a JWT and returns its payload.
 * Returns null if the token is missing or malformed.
 */
export function decodeToken(token) {
  if (!token) return null;
  try {
    return jwtDecode(token);
  } catch (err) {
    console.error('Failed to decode token', err);
    return null;
  }
}

/**
 * Pulls a role (or list of roles) out of common JWT claim shapes.
 * Adjust the claim names here if your Spring Security token uses
 * different keys (e.g. "roles", "authorities", "scope").
 */
export function extractRoles(payload) {
  if (!payload) return [];

  const raw =
    payload.role ??
    payload.roles ??
    payload.authorities ??
    payload.scope ??
    [];

  if (Array.isArray(raw)) {
    return raw.map((r) => normalizeRole(r));
  }
  if (typeof raw === 'string') {
    return raw
      .split(/[,\s]+/)
      .filter(Boolean)
      .map((r) => normalizeRole(r));
  }
  return [];
}

function normalizeRole(role) {
  return String(role).replace(/^ROLE_/, '').toUpperCase();
}

export function isTokenExpired(payload) {
  if (!payload?.exp) return false;
  return Date.now() >= payload.exp * 1000;
}

export function extractUsername(payload) {
  return payload?.username || payload?.sub || payload?.preferred_username || '';
}
