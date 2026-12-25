import { describe, expect, it } from "vite-plus/test";

import { ardiaThemeDefinition, parseArdiaTheme } from "./palette";

const tokens = {
  background: "#1e1b1c",
  foreground: "#ffffff",
  accent: "#4a78d8",
  border: "#3a3637",
};

describe("parseArdiaTheme", () => {
  it("keeps colors and drops anything that could carry other CSS", () => {
    const theme = parseArdiaTheme({
      dark: true,
      tokens: { ...tokens, bad: "url(https://x)", n: 1 },
    });
    expect(theme).toEqual({ dark: true, glass: false, tokens });
  });

  it("rejects malformed messages", () => {
    for (const value of [null, 1, {}, { dark: "yes", tokens }, { dark: true, tokens: null }]) {
      expect(parseArdiaTheme(value)).toBeNull();
    }
  });
});

describe("ardiaThemeDefinition", () => {
  it("paints the canvas, sidebar and accent with Ardia's own colors", () => {
    const theme = ardiaThemeDefinition({ dark: true, glass: true, tokens });
    expect(theme?.appearance).toBe("dark");
    expect(theme?.colors).toMatchObject({
      canvas: tokens.background,
      sidebar: tokens.background,
      accent: tokens.accent,
      border: tokens.border,
    });
  });

  it("needs a background, foreground and accent", () => {
    expect(
      ardiaThemeDefinition({ dark: false, glass: false, tokens: { background: "#fff" } }),
    ).toBeNull();
  });
});
