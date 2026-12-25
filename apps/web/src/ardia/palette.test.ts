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
    expect(theme).toEqual({ dark: true, glass: false, backdrop: null, tokens });
  });

  it("takes a backdrop only when it is a full grid of plain colors", () => {
    const grid = { columns: 2, colors: ["#101010", "#202020", "#303030", "#404040"], grain: 3 };
    const parsed = (backdrop: unknown) =>
      parseArdiaTheme({ dark: true, tokens, backdrop })?.backdrop;
    expect(parsed(grid)).toEqual({ ...grid, grain: 1 });
    for (const bad of [
      null,
      { ...grid, columns: 3 },
      { ...grid, columns: 0 },
      { ...grid, colors: ["#101010", "url(x)", "#303030", "#404040"] },
      { ...grid, colors: ["#101010", "#202020"] },
    ]) {
      expect(parsed(bad)).toBeNull();
    }
  });

  it("rejects malformed messages", () => {
    for (const value of [null, 1, {}, { dark: "yes", tokens }, { dark: true, tokens: null }]) {
      expect(parseArdiaTheme(value)).toBeNull();
    }
  });
});

describe("ardiaThemeDefinition", () => {
  it("paints the canvas, sidebar and accent with Ardia's own colors", () => {
    const theme = ardiaThemeDefinition({ dark: true, glass: true, backdrop: null, tokens });
    expect(theme?.appearance).toBe("dark");
    expect(theme?.colors).toMatchObject({
      canvas: tokens.background,
      sidebar: tokens.background,
      accent: tokens.accent,
      border: tokens.border,
    });
  });

  it("keeps surfaces neutral when Ardia's raised color is blue", () => {
    const theme = ardiaThemeDefinition({
      dark: true,
      glass: false,
      backdrop: null,
      tokens: { ...tokens, elevated: "#151c30" },
    });
    for (const color of [
      theme?.colors.surface,
      theme?.colors.surfaceRaised,
      theme?.colors.surfaceOverlay,
      theme?.colors.codeBackground,
    ]) {
      const [red, green, blue] = [1, 3, 5].map((at) =>
        Number.parseInt(String(color).slice(at, at + 2), 16),
      ) as [number, number, number];
      expect(blue - red).toBeLessThanOrEqual(0);
      expect(Math.max(red, green, blue) - Math.min(red, green, blue)).toBeLessThanOrEqual(4);
    }
  });

  it("needs a background, foreground and accent", () => {
    expect(
      ardiaThemeDefinition({
        dark: false,
        glass: false,
        backdrop: null,
        tokens: { background: "#fff" },
      }),
    ).toBeNull();
  });
});
