import {
  createVividThemeColors,
  isThemeColor,
  readableThemeColorOn,
} from "@t3tools/shared/themeColors";
import type { ThemeColors, ThemeDefinition } from "@t3tools/shared/themePalettes";

export const ARDIA_THEME_ID = "ardia";

export interface ArdiaTheme {
  readonly dark: boolean;
  readonly glass: boolean;
  readonly tokens: Readonly<Record<string, string>>;
}

export function parseArdiaTheme(value: unknown): ArdiaTheme | null {
  if (typeof value !== "object" || value === null) return null;
  const { dark, glass, tokens } = value as { dark?: unknown; glass?: unknown; tokens?: unknown };
  if (typeof dark !== "boolean" || typeof tokens !== "object" || tokens === null) return null;
  const colors = Object.entries(tokens).filter(
    (entry): entry is [string, string] => typeof entry[1] === "string" && isThemeColor(entry[1]),
  );
  return { dark, glass: glass === true, tokens: Object.fromEntries(colors) };
}

export function ardiaThemeDefinition({ dark, tokens }: ArdiaTheme): ThemeDefinition | null {
  const { background, foreground, accent } = tokens;
  if (!background || !foreground || !accent) return null;
  const appearance = dark ? "dark" : "light";
  const base = createVividThemeColors(appearance, background, accent);
  const surface = tokens.surface ?? base.surface;
  const raised = tokens.elevated ?? base.surfaceRaised;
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
    terminalBackground: background,
    terminalForeground: foreground,
  };
  // oxlint-disable-next-line t3code/no-untranslated-copy -- product name
  return { id: ARDIA_THEME_ID, label: "Ardia", appearance, colors };
}
