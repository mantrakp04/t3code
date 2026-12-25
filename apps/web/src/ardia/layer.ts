import {
  getThemeSnapshot,
  refreshTheme,
  setAppearanceMode,
  setTheme,
  subscribeRenderedAppearance,
} from "../hooks/useTheme";
import { getCustomThemes, installCustomTheme, updateCustomTheme } from "../themePalette";
import { ARDIA_THEME_ID, ardiaThemeDefinition, parseArdiaTheme } from "./palette";
import "./ardia.css";

const EVENTS_PATH = "/__ardia/events";

function followArdiaTheme(): void {
  const { theme, appearanceMode } = getThemeSnapshot();
  const definition = getCustomThemes().find(({ id }) => id === ARDIA_THEME_ID);
  if (!definition) return;
  if (appearanceMode !== definition.appearance) setAppearanceMode(definition.appearance);
  if (theme !== ARDIA_THEME_ID) setTheme(ARDIA_THEME_ID);
}

function applyArdiaTheme(message: string): void {
  const theme = parseArdiaTheme(JSON.parse(message));
  const definition = theme && ardiaThemeDefinition(theme);
  if (!definition) return;
  const installed = getCustomThemes().some(({ id }) => id === ARDIA_THEME_ID);
  if (installed) updateCustomTheme(definition);
  else installCustomTheme(definition);
  followArdiaTheme();
  refreshTheme();
}

export function startArdiaLayer(): void {
  subscribeRenderedAppearance(followArdiaTheme);
  const events = new EventSource(EVENTS_PATH);
  events.addEventListener("theme", (event: MessageEvent<string>) => applyArdiaTheme(event.data));
  let build: string | null = null;
  events.addEventListener("build", (event: MessageEvent<string>) => {
    if (build !== null && build !== event.data) window.location.reload();
    build = event.data;
  });
}
