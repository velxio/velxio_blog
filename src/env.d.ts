interface Window {
  theme?: {
    /** The velxio.dev-wide preference: "dark" | "light" | "system". Set by
     *  the inline bootstrap in Layout.astro before the first paint, so it is
     *  readable from the very first script that runs. */
    mode: string;
    /** What `mode` currently resolves to — "dark" or "light". */
    themeValue: string;
    setPreference: () => void;
    reflectPreference: () => void;
    getTheme: () => string;
    setTheme: (val: string) => void;
  };
}
