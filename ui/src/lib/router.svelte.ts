//? Minimal hash router for Svelte 5 runes — no external dependency.
//? URLs look like:  #/  #/client/5  #/add-entry  #/add-entry/client/5

function readHash(): string {
  const hash = window.location.hash.replace(/^#/, "");
  return hash === "" ? "/" : hash;
}

export const router = $state({ path: readHash() });

window.addEventListener("hashchange", () => {
  router.path = readHash();
});

export function navigate(to: string): void {
  if (readHash() === to) return;
  window.location.hash = to;
}

//? "/client/:id" vs "/client/5" → { id: "5" }, or null when no match
export function matchPath(
  pattern: string,
  path: string,
): Record<string, string> | null {
  const actual = path.split("?")[0].split("/");
  const parts = pattern.split("/");
  if (actual.length !== parts.length) return null;

  const params: Record<string, string> = {};
  for (let i = 0; i < parts.length; i++) {
    if (parts[i].startsWith(":")) {
      params[parts[i].slice(1)] = decodeURIComponent(actual[i]);
    } else if (parts[i] !== actual[i]) {
      return null;
    }
  }
  return params;
}
