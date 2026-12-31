/**
 * Minimal pub/sub so non-React modules (the axios client) can notify
 * React context providers (ErrorContext, AuthContext) without a circular
 * import or prop drilling.
 */
function createBus() {
  const listeners = new Set();
  return {
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    publish(payload) {
      listeners.forEach((fn) => fn(payload));
    },
  };
}

export const errorBus = createBus();
export const authBus = createBus(); // used to broadcast forced logout (401/expired token)
