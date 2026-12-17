<script lang="ts">
  import { api } from "../lib/api";
  import { errorMessage, formatDate, toPaise, todayISO } from "../lib/format";
  import { navigate } from "../lib/router.svelte";
  import type { Bill, Client } from "../lib/types";
  import Breadcrumb from "../components/Breadcrumb.svelte";
  import PageHeader from "../components/PageHeader.svelte";
  import Icon from "../components/Icon.svelte";

  //? Two modes (both in the design):
  //?  - search mode  (#/add-entry): type a name, pick an existing client or create one
  //?  - selected mode (#/add-entry/client/:id): client locked in, straight to amount
  let { selectedClientId }: { selectedClientId?: number } = $props();

  let allClients = $state<Client[]>([]);
  let query = $state("");
  let selected = $state<{ id: number; clientname: string } | null>(null);
  let newClientName = $state<string | null>(null);
  let loadingSelected = $state(false);

  let date = $state(todayISO());
  let amount = $state("");
  let note = $state("");
  let busy = $state(false);
  let error = $state("");

  //? Selected mode: fetch the client and lock the field
  $effect(() => {
    if (selectedClientId === undefined) return;
    loadingSelected = true;
    api<Client>(`/client/${selectedClientId}`)
      .then((c) => {
        selected = { id: c.id, clientname: c.clientname };
      })
      .catch((err) => {
        error = errorMessage(err);
      })
      .finally(() => {
        loadingSelected = false;
      });
  });

  //? Search mode: load the client list once for matching
  $effect(() => {
    if (selectedClientId !== undefined) return;
    api<Client[]>("/client")
      .then((list) => {
        allClients = list;
      })
      .catch(() => {
        /* list is only for matching — save still works via find-or-create */
      });
  });

  let matches = $derived.by(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return allClients
      .filter((c) => c.clientname.toLowerCase().includes(q))
      .sort((a, b) => a.clientname.localeCompare(b.clientname))
      .slice(0, 6);
  });

  function pickExisting(client: Client) {
    selected = { id: client.id, clientname: client.clientname };
    query = "";
  }

  function pickNew() {
    newClientName = query.trim();
    query = "";
  }

  function resetSelection() {
    selected = null;
    newClientName = null;
  }

  let amountPaise = $derived(toPaise(amount));
  let canSave = $derived(
    (selected !== null || (newClientName ?? "").length > 0) &&
      amountPaise > 0 &&
      date !== "",
  );

  async function save(e: SubmitEvent) {
    e.preventDefault();
    if (!canSave || busy) return;
    error = "";
    busy = true;
    try {
      //? Backend contract: clientId for an existing client, clientname for a new one —
      //? the bills service runs find-or-create, exactly like the paper process.
      const body: Record<string, unknown> = {
        amount: amountPaise,
        billDate: date,
        note: note.trim() || undefined,
      };
      if (selected) body.clientId = selected.id;
      else body.clientname = newClientName;

      const bill = await api<Bill>("/bill", { method: "POST", body });
      navigate(`/client/${bill.clientId}`);
    } catch (err) {
      error = errorMessage(err);
    } finally {
      busy = false;
    }
  }
</script>

{#if selectedClientId !== undefined && loadingSelected}
  <Breadcrumb
    items={[{ label: "Client ledger", to: "/" }, { label: "Add Entry" }]}
  />
  <div class="page"><p class="empty-hint">Loading client…</p></div>
{:else}
  <Breadcrumb
    items={[{ label: "Client ledger", to: "/" }, { label: "Add Entry" }]}
  />

  <div class="page">
    {#if selected}
      <PageHeader
        label="Client ledger"
        title="Add Entry"
        subtitle="Record a new amount for this client."
        back={{ label: selected.clientname, to: `/client/${selected.id}` }}
      />
    {:else}
      <PageHeader
        label="Client ledger"
        title="Add Entry"
        subtitle="Record an amount against a client."
      />
    {/if}

    <form class="card form-card" onsubmit={save}>
      <div class="field">
        <div class="field-label">Client Name</div>

        {#if selected}
          <div class="locked-field">
            <span class="locked-left">
              <Icon name="user" size={16} />
              <span class="locked-name">{selected.clientname}</span>
            </span>
            <span class="selected-tag">
              <Icon name="check" size={14} />
              Selected
            </span>
          </div>
          <button
            type="button"
            class="change-link"
            onclick={() => {
              resetSelection();
              navigate("/add-entry");
            }}
          >
            Change client
          </button>
        {:else if newClientName !== null}
          <div class="locked-field">
            <span class="locked-left">
              <Icon name="user" size={16} />
              <span class="locked-name">{newClientName}</span>
            </span>
            <span class="selected-tag">
              <Icon name="check" size={14} />
              New client
            </span>
          </div>
          <button type="button" class="change-link" onclick={resetSelection}>
            Change client
          </button>
        {:else}
          <div class="search-wrap">
            <span class="search-icon"><Icon name="search" size={16} /></span>
            <input
              class="input search-input"
              type="text"
              placeholder="Search by client name"
              bind:value={query}
            />
          </div>

          {#if query.trim()}
            <div class="match-panel">
              {#if matches.length > 0}
                <div class="match-label">Matching clients</div>
                {#each matches as client (client.id)}
                  <button
                    type="button"
                    class="match-row"
                    onclick={() => pickExisting(client)}
                  >
                    <span class="match-main">
                      <span class="match-name">{client.clientname}</span>
                      {#if client.phone}
                        <span class="match-sub">{client.phone}</span>
                      {/if}
                    </span>
                    <span class="match-chevron"><Icon name="chevron" size={15} /></span>
                  </button>
                {/each}
              {:else}
                <div class="match-label">No matching clients</div>
                <button type="button" class="match-row create" onclick={pickNew}>
                  <span class="match-main">
                    <span class="match-name">
                      <span class="create-plus"><Icon name="plus" size={14} /></span>
                      Create “{query.trim()}”
                    </span>
                  </span>
                  <span class="match-chevron"><Icon name="chevron" size={15} /></span>
                </button>
              {/if}
            </div>
          {/if}
        {/if}
      </div>

      <div class="row">
        <div class="field">
          <div class="field-label">Date</div>
          <div class="date-card">
            <span class="cal-icon"><Icon name="calendar" size={18} /></span>
            <span class="date-text">
              <span class="date-main">{formatDate(date)}</span>
              <span class="date-sub">{date === todayISO() ? "Today" : ""}</span>
            </span>
            <input class="date-input" type="date" bind:value={date} />
          </div>
        </div>

        <div class="field amount-field">
          <div class="field-label">Amount</div>
          <div class="amount-card">
            <span class="rupee">₹</span>
            <input
              class="amount-input"
              type="text"
              inputmode="decimal"
              placeholder="0.00"
              bind:value={amount}
            />
          </div>
        </div>
      </div>

      <div class="field">
        <div class="field-label">Note <span class="optional">(optional)</span></div>
        <input
          class="input"
          type="text"
          placeholder="e.g. Shop supplies"
          bind:value={note}
        />
      </div>

      <div class="divider"></div>

      {#if error}
        <p class="error-text">{error}</p>
      {/if}

      <button class="btn-primary save-btn" type="submit" disabled={!canSave || busy}>
        {busy ? "Saving…" : "Save Entry"}
      </button>
    </form>
  </div>
{/if}

<style>
  .page {
    padding: 40px 48px 64px;
    max-width: 980px;
  }

  .page :global(.page-header) {
    margin-top: 18px;
  }

  .form-card {
    margin-top: 30px;
    padding: 28px;
    display: flex;
    flex-direction: column;
    gap: 22px;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 9px;
  }

  .search-wrap {
    position: relative;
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

  .match-panel {
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .match-label {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--text-2);
    padding: 4px 8px 8px;
  }

  .match-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 12px;
    border-radius: 8px;
    transition: background 0.15s ease;
    text-align: left;
  }

  .match-row:hover,
  .match-row.create {
    background: var(--muted);
  }

  .match-main {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .match-name {
    font-size: 15px;
    font-weight: 600;
    color: var(--ink);
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .create-plus {
    display: flex;
    color: var(--text-2);
  }

  .match-sub {
    font-size: 13px;
    color: var(--text-2);
  }

  .match-chevron {
    color: var(--text-3);
    display: flex;
  }

  .locked-field {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: var(--muted);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 13px 16px;
  }

  .locked-left {
    display: flex;
    align-items: center;
    gap: 10px;
    color: var(--ink);
  }

  .locked-name {
    font-size: 15px;
    font-weight: 600;
  }

  .selected-tag {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 13.5px;
    color: var(--text-2);
  }

  .change-link {
    width: fit-content;
    font-size: 13px;
    color: var(--text-2);
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  .change-link:hover {
    color: var(--ink);
  }

  .row {
    display: grid;
    grid-template-columns: 1fr 1.4fr;
    gap: 24px;
  }

  .date-card {
    position: relative;
    display: flex;
    align-items: center;
    gap: 14px;
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 14px 16px;
    background: var(--surface);
  }

  .cal-icon {
    color: var(--text-2);
    display: flex;
  }

  .date-text {
    display: flex;
    flex-direction: column;
    gap: 1px;
  }

  .date-main {
    font-size: 16px;
    font-weight: 700;
    color: var(--ink);
  }

  .date-sub {
    font-size: 12.5px;
    color: var(--text-2);
    min-height: 16px;
  }

  /*? invisible native date input covering the card — opens the picker on click */
  .date-input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
    border: none;
  }

  .amount-card {
    display: flex;
    align-items: center;
    gap: 10px;
    background: var(--muted);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 14px 16px;
  }

  .rupee {
    font-size: 22px;
    font-weight: 600;
    color: var(--text-2);
  }

  .amount-input {
    border: none;
    outline: none;
    background: transparent;
    font-size: 34px;
    font-weight: 800;
    letter-spacing: -1px;
    color: var(--ink);
    width: 100%;
  }

  .amount-input::placeholder {
    color: var(--text-3);
    font-weight: 700;
  }

  .divider {
    height: 1px;
    background: var(--border);
  }

  .save-btn {
    width: 100%;
    padding: 15px;
  }
</style>
