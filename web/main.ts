import { CONSONANTS, VOWELS, convertLegacy, toSinglish, transliterate } from "../src/index.js";

type Mode = "singlish" | "fm-abhaya" | "dl-manel" | "reverse";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const input = $<HTMLTextAreaElement>("input");
const output = $<HTMLOutputElement>("output");
const status = $<HTMLSpanElement>("status");
const STORE = "singlish-kit:v1";

const PLACEHOLDERS: Record<Mode, string> = {
  singlish: "mama gedara yanawaa",
  "fm-abhaya": "Paste FM Abhaya text, e.g. Y%S ,xld",
  "dl-manel": "Paste DL-Manel text, e.g. isxy,",
  reverse: "සිංහල අකුරු මෙතන අලවන්න",
};

let mode: Mode = "singlish";

function convert(text: string): string {
  switch (mode) {
    case "singlish":
      return transliterate(text);
    case "reverse":
      return toSinglish(text);
    default:
      return convertLegacy(text, mode);
  }
}

function update(): void {
  output.value = convert(input.value);
  output.lang = mode === "reverse" ? "en" : "si";
  try {
    localStorage.setItem(STORE, JSON.stringify({ mode, text: input.value }));
  } catch {
    // Private mode or storage full: nothing to do.
  }
}

function setMode(next: Mode): void {
  mode = next;
  document.querySelectorAll<HTMLButtonElement>("[data-mode]").forEach((b) => {
    b.setAttribute("aria-selected", String(b.dataset.mode === mode));
  });
  input.placeholder = PLACEHOLDERS[mode];
  $("help").hidden = mode !== "singlish";
  update();
}

function flash(message: string): void {
  status.textContent = message;
  setTimeout(() => (status.textContent = ""), 1800);
}

function buildTable(): void {
  const cells = [
    ...Object.entries(VOWELS).map(([k, v]) => [k, v.letter]),
    ...Object.entries(CONSONANTS).map(([k, c]) => [k, `${c}`]),
    ["x", "ං"],
    ["H", "ඃ"],
  ];
  $("table").replaceChildren(
    ...cells.map(([key, value]) => {
      const div = document.createElement("div");
      const code = document.createElement("code");
      code.textContent = key ?? "";
      const b = document.createElement("b");
      b.textContent = value ?? "";
      div.append(code, b);
      return div;
    }),
  );
}

document
  .querySelectorAll<HTMLButtonElement>("[data-mode]")
  .forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode as Mode)));
input.addEventListener("input", update);
$("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(output.value);
    flash("Copied ✓");
  } catch {
    flash("Select the result and copy it manually.");
  }
});
$("download").addEventListener("click", () => {
  const blob = new Blob([output.value], { type: "text/plain;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "sinhala.txt";
  a.click();
  URL.revokeObjectURL(a.href);
});
$("clear").addEventListener("click", () => {
  input.value = "";
  update();
  input.focus();
});

buildTable();
// Links like #mode=fm-abhaya&text=... prefill the page. The part after # never reaches a server.
const shared = new URLSearchParams(location.hash.slice(1));
try {
  if (shared.has("text")) {
    input.value = shared.get("text") ?? "";
    setMode((shared.get("mode") as Mode | null) ?? "singlish");
    history.replaceState(null, "", location.pathname);
  } else {
    const saved = JSON.parse(localStorage.getItem(STORE) ?? "null") as {
      mode: Mode;
      text: string;
    } | null;
    if (saved) input.value = saved.text;
    setMode(saved?.mode ?? "singlish");
  }
} catch {
  setMode("singlish");
}
