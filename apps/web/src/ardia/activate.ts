import "./ardia.css";

const ENABLED_KEY = "ardia:enabled";
const RETURN_KEY = "ardia:return-to";
const PAIR_PATH = "/pair";

function readEnabled(): boolean {
  const url = new URL(window.location.href);
  const requested = url.searchParams.get("ardia");
  if (requested === null) return window.localStorage.getItem(ENABLED_KEY) === "1";
  if (requested === "1") window.localStorage.setItem(ENABLED_KEY, "1");
  else window.localStorage.removeItem(ENABLED_KEY);
  url.searchParams.delete("ardia");
  window.history.replaceState(window.history.state, "", url);
  return requested === "1";
}

function restorePath(): void {
  const { pathname } = window.location;
  if (pathname === "/") {
    const path = window.sessionStorage.getItem(RETURN_KEY);
    if (path) window.history.replaceState(window.history.state, "", path);
    window.sessionStorage.removeItem(RETURN_KEY);
  } else if (pathname !== PAIR_PATH) window.sessionStorage.setItem(RETURN_KEY, pathname);
}

function enabled(): boolean {
  try {
    if (!readEnabled()) return false;
    restorePath();
    return true;
  } catch {
    return false;
  }
}

if (enabled()) {
  document.documentElement.dataset.ardia = "";
  void import("./layer").then(({ startArdiaLayer }) => startArdiaLayer());
}
