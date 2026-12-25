import {
  createVividThemeColors,
  isThemeColor,
  readableThemeColorOn,
} from "@t3tools/shared/themeColors";
import type { ThemeColors, ThemeDefinition } from "@t3tools/shared/themePalettes";

export const ARDIA_THEME_ID = "ardia";

export interface ArdiaBackdrop {
  readonly columns: number;
  readonly colors: ReadonlyArray<string>;
  readonly grain: number;
}

export interface ArdiaTheme {
  readonly dark: boolean;
  readonly glass: boolean;
  readonly backdrop: ArdiaBackdrop | null;
  readonly tokens: Readonly<Record<string, string>>;
}

function parseBackdrop(value: unknown): ArdiaBackdrop | null {
  if (typeof value !== "object" || value === null) return null;
  const { columns, colors, grain } = value as Record<string, unknown>;
  if (!Array.isArray(colors) || colors.length > 4096) return null;
  if (!colors.every((color) => typeof color === "string" && /^#[0-9a-f]{6}$/.test(color)))
    return null;
  if (typeof columns !== "number" || !(columns > 1) || colors.length % columns !== 0) return null;
  if (colors.length < columns * 2) return null;
  const opacity = typeof grain === "number" && grain > 0 ? Math.min(grain, 1) : 0;
  return { columns, colors, grain: opacity };
}

function blend(color: string, over: string, amount: number): string {
  const channel = (hex: string, at: number) => Number.parseInt(hex.slice(at, at + 2), 16);
  if (![color, over].every((hex) => /^#[0-9a-f]{6}$/i.test(hex))) return color;
  const mixed = [1, 3, 5].map((at) =>
    Math.round(channel(color, at) * (1 - amount) + channel(over, at) * amount),
  );
  return `#${mixed.map((part) => part.toString(16).padStart(2, "0")).join("")}`;
}

export function parseArdiaTheme(value: unknown): ArdiaTheme | null {
  if (typeof value !== "object" || value === null) return null;
  const { dark, glass, tokens, backdrop } = value as Record<string, unknown>;
  if (typeof dark !== "boolean" || typeof tokens !== "object" || tokens === null) return null;
  const colors = Object.entries(tokens).filter(
    (entry): entry is [string, string] => typeof entry[1] === "string" && isThemeColor(entry[1]),
  );
  return {
    dark,
    glass: glass === true,
    backdrop: parseBackdrop(backdrop),
    tokens: Object.fromEntries(colors),
  };
}

export function ardiaThemeDefinition({ dark, tokens }: ArdiaTheme): ThemeDefinition | null {
  const { background, foreground, accent } = tokens;
  if (!background || !foreground || !accent) return null;
  const appearance = dark ? "dark" : "light";
  const base = createVividThemeColors(appearance, background, accent);
  const surface = blend(background, dark ? "#ffffff" : "#000000", dark ? 0.05 : 0.025);
  const raised = blend(background, "#ffffff", dark ? 0.09 : 0.7);
  const hover = tokens["surface-hover"] ?? base.sidebarRowHover;
  const selected = tokens.selected ?? base.sidebarRowSelected;
  const border = tokens.border ?? base.border;
  const muted = readableThemeColorOn(tokens.muted ?? base.textMuted, background, 4.6);
  const colors: ThemeColors = {
    ...base,
    canvas: background,
    chrome: background,
    toolbar: background,
    toolbarForeground: foreground,
    toolbarBorder: border,
    surface,
    surfaceRaised: raised,
    surfaceOverlay: raised,
    text: foreground,
    textMuted: muted,
    border,
    input: border,
    accent,
    focus: accent,
    accentForeground: tokens["accent-foreground"] ?? base.accentForeground,
    secondaryLabel: muted,
    iconMuted: muted,
    messageAction: accent,
    messageActionForeground: tokens["accent-foreground"] ?? base.accentForeground,
    messageActionHover: accent,
    update: accent,
    secondary: hover,
    secondaryForeground: foreground,
    muted: hover,
    mutedForeground: muted,
    placeholder: muted,
    accentSurface: hover,
    accentSurfaceForeground: foreground,
    toolbarControl: hover,
    toolbarControlForeground: foreground,
    toolbarControlHover: selected,
    messageSurface: hover,
    messageForeground: readableThemeColorOn(foreground, hover, 4.6),
    sidebar: background,
    sidebarForeground: foreground,
    sidebarMutedForeground: muted,
    sidebarBorder: border,
    sidebarRowHover: hover,
    sidebarRowActive: selected,
    sidebarRowSelected: selected,
    codeBackground: surface,
    sidebarControlSurface: hover,
    terminalBackground: background,
    terminalForeground: foreground,
  };
  // oxlint-disable-next-line t3code/no-untranslated-copy -- product name
  return { id: ARDIA_THEME_ID, label: "Ardia", appearance, colors };
}
