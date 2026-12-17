<script lang="ts">
  import { api } from "../lib/api";
  import { errorMessage, formatDate } from "../lib/format";
  import { navigate } from "../lib/router.svelte";
  import type { Client } from "../lib/types";
  import Breadcrumb from "../components/Breadcrumb.svelte";
  import PageHeader from "../components/PageHeader.svelte";
  import Icon from "../components/Icon.svelte";

  let clients = $state<Client[]>([]);
  let loading = $state(true);
  let error = $state("");
  let search = $state("");

  $effect(() => {
    load();
  });

  async function load() {
    loading = true;
    error = "";
    try {
      clients = await api<Client[]>("/client");
    } catch (err) {
      error = errorMessage(err);
    } finally {
      loading = false;
    }
  }

  //? A–Z sorted + filtered by the search box (client-side — instant for ~70 clients)
  let filtered = $derived.by(() => {
    const query = search.trim().toLowerCase();
    return [...clients]
      .filter((c) => c.clientname.toLowerCase().includes(query))
      .sort((a, b) => a.clientname.localeCompare(b.clientname));
  });
</script>

<Breadcrumb items={[{ label: "Client ledger", to: "/" }, { label: "Clients" }]} />

<div class="page">
  <PageHeader
    label="Client ledger"
    title="Clients"
    subtitle="Find a client and open their transaction history."
  />

  <div class="search-wrap">
    <span class="search-icon"><Icon name="search" size={17} /></span>
    <input
      class="input search-input"
      type="text"
      placeholder="Search clients by name"
      bind:value={search}
    />
  </div>

  {#if loading}
    <p class="empty-hint">Loading clients…</p>
  {:else if error}
    <p class="error-text">{error}</p>
  {:else}
    <div class="list-meta">
      <span class="count">
        {filtered.length}
        {filtered.length === 1 ? "client" : "clients"}
      </span>
      <span class="sort-chip">A–Z</span>
    </div>

    {#if filtered.length === 0}
      <p class="empty-hint">
        {search.trim()
          ? "No clients match your search."
          : "No clients yet — add your first entry to create one."}
      </p>
    {:else}
      <div class="grid">
        {#each filtered as client (client.id)}
          <button
            class="client-card card"
            onclick={() => navigate(`/client/${client.id}`)}
          >
            <div class="card-top">
              <span class="name">{client.clientname}</span>
              <span class="chevron"><Icon name="chevron" size={16} /></span>
            </div>
            {#if client.phone}
              <div class="sub">{client.phone}</div>
            {/if}
            {#if client.lastEntry}
              <div class="sub">Last entry · {formatDate(client.lastEntry)}</div>
            {/if}
          </button>
        {/each}
      </div>
    {/if}
  {/if}
</div>

<style>
  .page {
    padding: 40px 48px 64px;
    max-width: 1240px;
  }

  .search-wrap {
    position: relative;
    margin-top: 28px;
  }

  .search-icon {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    color: var(--text-3);
    display: flex;
  }

  .search-input {
    padding-left: 42px;
  }

  .list-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 22px 0 16px;
  }

  .count {
    font-size: 14px;
    font-weight: 600;
    color: var(--ink);
  }

  .sort-chip {
    font-size: 12px;
    font-weight: 600;
    color: var(--text-2);
    background: var(--muted);
    border-radius: 7px;
    padding: 5px 10px;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 16px;
  }

  .client-card {
    padding: 18px 18px 20px;
    text-align: left;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }

  .client-card:hover {
    border-color: var(--border-strong);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  }

  .card-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .name {
    font-size: 17px;
    font-weight: 700;
    color: var(--ink);
  }

  .chevron {
    color: var(--text-3);
    display: flex;
  }

  .sub {
    margin-top: 8px;
    font-size: 13.5px;
    color: var(--text-2);
  }
</style>
