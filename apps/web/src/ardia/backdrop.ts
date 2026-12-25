import type { ArdiaBackdrop } from "./palette";

const ORIGIN_KEY = "ardia:page-left";
const EDGE = 9;
const TILE = 128;
const GRAIN = 0.211;

let current: ArdiaBackdrop | null = null;

function picture(width: number, height: number, paint: (pixels: ImageData) => void): string {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return "none";
  const pixels = context.createImageData(width, height);
  paint(pixels);
  context.putImageData(pixels, 0, 0);
  return `url("${canvas.toDataURL()}")`;
}

function gradient({ columns, colors }: ArdiaBackdrop): string {
  return picture(columns, colors.length / columns, ({ data }) => {
    colors.forEach((color, at) => {
      const channels = [1, 3, 5].map((from) => Number.parseInt(color.slice(from, from + 2), 16));
      data.set([...channels, 255], at * 4);
    });
  });
}

export function grainTile(opacity: number, dark: boolean): Uint8ClampedArray<ArrayBuffer> {
  let seed = 0x9e3779b9;
  const noise = Array.from({ length: TILE * TILE }, () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    const value = ((seed >>> 0) % 10000) / 10000;
    return value * value * GRAIN;
  });
  const pivot = noise.reduce((sum, value) => sum + value, 0) / noise.length / 3;
  const tile = new Uint8ClampedArray(noise.length * 4);
  noise.forEach((value, at) => {
    const light = dark && value > 0 ? (Math.max(0, value - pivot) / value) * 255 : 0;
    tile.set([light, light, light, value * opacity * 255], at * 4);
  });
  return tile;
}

function pageLeft(): number {
  const spare = window.outerWidth - window.innerWidth;
  const saved = Number(window.localStorage.getItem(`${ORIGIN_KEY}:${spare}`) ?? Number.NaN);
  return Number.isFinite(saved) ? saved : Math.max(0, spare - EDGE);
}

function place(): void {
  const { style } = document.documentElement;
  const top = Math.max(0, window.outerHeight - window.innerHeight - EDGE);
  style.setProperty("--ardia-window", `${window.outerWidth}px ${window.outerHeight}px`);
  style.setProperty("--ardia-origin", `${-pageLeft()}px ${-top}px`);
}

function learnPageLeft(event: PointerEvent): void {
  const spare = window.outerWidth - window.innerWidth;
  const left = Math.round(event.screenX - event.clientX - window.screenX);
  if (left < 0 || left > spare || left === pageLeft()) return;
  window.localStorage.setItem(`${ORIGIN_KEY}:${spare}`, String(left));
  place();
}

export function paintBackdrop(backdrop: ArdiaBackdrop | null, dark: boolean): void {
  const root = document.documentElement;
  root.toggleAttribute("data-ardia-backdrop", backdrop !== null);
  if (JSON.stringify(backdrop) === JSON.stringify(current) || !backdrop) {
    current = backdrop;
    return;
  }
  current = backdrop;
  root.style.setProperty("--ardia-gradient", gradient(backdrop));
  root.style.setProperty(
    "--ardia-grain",
    picture(TILE, TILE, (pixels) => pixels.data.set(grainTile(backdrop.grain, dark))),
  );
  place();
}

export function followWindow(): void {
  window.addEventListener("resize", place);
  window.addEventListener("pointerdown", learnPageLeft, { passive: true });
  window.addEventListener("pointerenter", learnPageLeft, { passive: true });
}
