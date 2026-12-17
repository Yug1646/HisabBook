<script lang="ts">
  import Icon from "./Icon.svelte";
  import { navigate } from "../lib/router.svelte";
  import type { Snippet } from "svelte";

  let {
    label,
    title,
    subtitle,
    back,
    children,
  }: {
    label: string;
    title: string;
    subtitle?: string;
    back?: { label: string; to: string };
    children?: Snippet;
  } = $props();
</script>

<div class="page-header">
  {#if back}
    <button class="back" onclick={() => navigate(back.to)}>
      <Icon name="arrowLeft" size={15} />
      <span>{back.label}</span>
    </button>
  {/if}

  <div class="label">{label}</div>

  <div class="row">
    <div class="left">
      <h1 class="title">{title}</h1>
      {#if subtitle}
        <p class="subtitle">{subtitle}</p>
      {/if}
    </div>
    {#if children}
      <div class="right">{@render children()}</div>
    {/if}
  </div>
</div>

<style>
  .page-header {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .back {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    font-weight: 600;
    color: var(--ink);
    width: fit-content;
    margin-bottom: 6px;
    transition: opacity 0.15s ease;
  }

  .back:hover {
    opacity: 0.65;
  }

  .row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 24px;
    flex-wrap: wrap;
  }

  .title {
    font-size: 52px;
    font-weight: 800;
    letter-spacing: -1.8px;
    line-height: 1.05;
    color: var(--ink);
  }

  .subtitle {
    margin-top: 10px;
    font-size: 16px;
    color: var(--text-2);
  }
</style>
