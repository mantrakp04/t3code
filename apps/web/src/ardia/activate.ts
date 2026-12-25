const ENABLED_KEY = "ardia:enabled";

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

function enabled(): boolean {
  try {
    return readEnabled();
  } catch {
    return false;
  }
}

if (enabled()) {
  document.documentElement.dataset.ardia = "";
  void import("./layer").then(({ startArdiaLayer }) => startArdiaLayer());
}
