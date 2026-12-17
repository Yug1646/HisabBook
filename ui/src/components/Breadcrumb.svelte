<script lang="ts">
  import Icon from "./Icon.svelte";
  import { navigate } from "../lib/router.svelte";

  //? items: last one is the current page (bold), earlier ones are links
  let { items }: { items: { label: string; to?: string }[] } = $props();
</script>

<header class="crumb">
  {#each items as item, i}
    {#if i > 0}
      <span class="sep"><Icon name="chevron" size={13} /></span>
    {/if}
    {#if item.to}
      <button class="link" onclick={() => navigate(item.to!)}>{item.label}</button>
    {:else}
      <span class="current">{item.label}</span>
    {/if}
  {/each}
</header>

<style>
  .crumb {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 22px 48px;
    border-bottom: 1px solid var(--border);
  }

  .link {
    font-size: 14px;
    font-weight: 500;
    color: var(--text-2);
    transition: color 0.15s ease;
  }

  .link:hover {
    color: var(--ink);
  }

  .sep {
    display: flex;
    color: var(--text-3);
  }

  .current {
    font-size: 14px;
    font-weight: 600;
    color: var(--ink);
  }
</style>
