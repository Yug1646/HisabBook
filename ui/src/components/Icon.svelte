<script lang="ts">
  //? Inline SVG icon set (lucide-style, stroke-based) — keeps the app dependency-free
  let { name, size = 18 }: { name: string; size?: number } = $props();

  const paths: Record<string, string[]> = {
    plus: ["M12 5v14", "M5 12h14"],
    users: [
      "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
      "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
      "M22 21v-2a4 4 0 0 0-3-3.87",
      "M16 3.13a4 4 0 0 1 0 7.75",
    ],
    search: [
      "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z",
      "M21 21l-4.35-4.35",
    ],
    chevron: ["M9 18l6-6-6-6"],
    arrowLeft: ["M19 12H5", "M12 19l-7-7 7-7"],
    calendar: [
      "M8 2v4",
      "M16 2v4",
      "M3 10h18",
      "M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
    ],
    check: ["M20 6L9 17l-5-5"],
    user: [
      "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2",
      "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
    ],
    logout: [
      "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4",
      "M16 17l5-5-5-5",
      "M21 12H9",
    ],
    pencil: [
      "M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z",
    ],
    trash: [
      "M3 6h18",
      "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
      "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6",
    ],
  };

  const segments = $derived(paths[name] ?? []);
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  {#each segments as d}
    <path {d} />
  {/each}
</svg>
