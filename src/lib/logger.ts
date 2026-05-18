let debugEnabled = true;

export const logger = {
  setDebugEnabled(enabled: boolean) {
    debugEnabled = enabled;
  },

  debug(...args: unknown[]) {
    if (debugEnabled) console.debug(...args);
  },

  info(...args: unknown[]) {
    if (debugEnabled) console.info(...args);
  },

  warn(...args: unknown[]) {
    console.warn(...args);
  },

  error(...args: unknown[]) {
    console.error(...args);
  },
};
