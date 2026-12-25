import {
  getThemeSnapshot,
  refreshTheme,
  setAppearanceMode,
  setTheme,
  subscribeRenderedAppearance,
} from "../hooks/useTheme";
import { getCustomThemes, installCustomTheme, updateCustomTheme } from "../themePalette";
import { followWindow, paintBackdrop } from "./backdrop";
import { ARDIA_THEME_ID, ardiaThemeDefinition, parseArdiaTheme } from "./palette";
import "./ardia.css";

const EVENTS_PATH = "/__ardia/events";
const PAIR_ENDPOINT = "/__ardia/pair";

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
  document.documentElement.toggleAttribute("data-ardia-glass", theme.glass);
  paintBackdrop(theme.backdrop, theme.dark);
  const installed = getCustomThemes().some(({ id }) => id === ARDIA_THEME_ID);
  if (installed) updateCustomTheme(definition);
  else installCustomTheme(definition);
  followArdiaTheme();
  refreshTheme();
}

let pairing = false;

async function followPath(): Promise<void> {
  const { pathname, hash } = window.location;
  document.documentElement.toggleAttribute("data-ardia-settings", pathname.startsWith("/settings"));
  if (pathname !== "/pair" || hash || pairing) return;
  pairing = true;
  const response = await fetch(PAIR_ENDPOINT, { method: "POST" });
  if (!response.ok) return;
  const { code } = (await response.json()) as { code: string };
  window.history.replaceState(null, "", `/pair#token=${encodeURIComponent(code)}`);
  window.location.reload();
}

export function startArdiaLayer(): void {
  void followPath();
  followWindow();
  window.navigation?.addEventListener("currententrychange", () => void followPath());
  subscribeRenderedAppearance(followArdiaTheme);
  const events = new EventSource(
    `${EVENTS_PATH}?page=${encodeURIComponent(window.location.pathname)}`,
  );
  events.addEventListener("theme", (event: MessageEvent<string>) => applyArdiaTheme(event.data));
  let build: string | null = null;
  events.addEventListener("build", (event: MessageEvent<string>) => {
    if (build !== null && build !== event.data) window.location.reload();
    build = event.data;
  });
}
