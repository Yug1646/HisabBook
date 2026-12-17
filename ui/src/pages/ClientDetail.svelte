<script lang="ts">
  import { api } from "../lib/api";
  import { errorMessage, formatDate, formatMoney, todayISO, toPaise } from "../lib/format";
  import { navigate } from "../lib/router.svelte";
  import type { Bill, ClientWithBills } from "../lib/types";
  import Breadcrumb from "../components/Breadcrumb.svelte";
  import PageHeader from "../components/PageHeader.svelte";
  import Icon from "../components/Icon.svelte";

  let { clientId }: { clientId: number } = $props();

  let client = $state<ClientWithBills | null>(null);
  let loading = $state(true);
  let error = $state("");

  //? Inline row editing (spec: edit bill) — kept minimal to match the design
  let editingId = $state<number | null>(null);
  let editDate = $state("");
  let editNote = $state("");
  let editAmount = $state("");
  let deletingId = $state<number | null>(null);

  let bills = $derived(client?.bills ?? []);
  let totalPaise = $derived(bills.reduce((sum, b) => sum + b.amount, 0));

  $effect(() => {
    load();
  });

  async function load() {
    loading = true;
    error = "";
    try {
      client = await api<ClientWithBills>(`/client/${clientId}`);
    } catch (err) {
      error = errorMessage(err);
    } finally {
      loading = false;
    }
  }

  function startEdit(bill: Bill) {
    editingId = bill.id;
    editDate = bill.billDate;
    editNote = bill.note ?? "";
    editAmount = (bill.amount / 100).toFixed(2);
  }

  function cancelEdit() {
    editingId = null;
  }

  async function saveEdit(billId: number) {
    const paise = toPaise(editAmount);
    if (!editDate || paise <= 0) return;
    try {
      const updated = await api<Bill>(`/bill/${billId}`, {
        method: "PATCH",
        body: { amount: paise, billDate: editDate, note: editNote },
      });
      if (client?.bills) {
        client.bills = client.bills.map((b) => (b.id === billId ? updated : b));
      }
      editingId = null;
    } catch (err) {
      error = errorMessage(err);
    }
  }

  async function removeBill(billId: number) {
    if (!confirm("Delete this entry? This cannot be undone.")) return;
    deletingId = billId;
    try {
      await api(`/bill/${billId}`, { method: "DELETE" });
      if (client?.bills) {
        client.bills = client.bills.filter((b) => b.id !== billId);
      }
    } catch (err) {
      error = errorMessage(err);
    } finally {
      deletingId = null;
    }
  }
</script>

<Breadcrumb
  items={[{ label: "Client ledger", to: "/" }, { label: "Client Details" }]}
/>

<div class="page">
  {#if loading}
    <p class="empty-hint">Loading client…</p>
  {:else if error}
    <p class="error-text">{error}</p>
  {:else if client}
    <PageHeader
      label="Client details"
      title={client.clientname}
      subtitle={client.phone ?? undefined}
      back={{ label: "Clients", to: "/" }}
    >
      <button class="btn-primary" onclick={() => navigate(`/add-entry/client/${client!.id}`)}>
        <Icon name="plus" size={16} />
        Add Entry
      </button>
    </PageHeader>

    <div class="card history">
      <div class="history-head">
        <div>
          <h2 class="history-title">Transaction History</h2>
          <p class="history-count">
            {bills.length}
            {bills.length === 1 ? "entry" : "entries"}
          </p>
        </div>
        <div class="history-total">
          <span class="total-label">Total</span>
          <span class="total-value">{formatMoney(totalPaise)}</span>
        </div>
      </div>

      {#if bills.length === 0}
        <div class="history-empty">
          No entries yet — use Add Entry to record the first one.
        </div>
      {:else}
        <table class="ledger">
          <thead>
            <tr>
              <th>Date</th>
              <th>Note</th>
              <th class="amount-col">Amount</th>
              <th class="actions-col"><span class="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {#each bills as bill (bill.id)}
              {#if editingId === bill.id}
                <tr class="editing">
                  <td>
                    <input class="input edit-date" type="date" bind:value={editDate} />
                  </td>
                  <td>
                    <input class="input" type="text" placeholder="Note" bind:value={editNote} />
                  </td>
                  <td class="amount-col">
                    <input class="input edit-amount" type="text" inputmode="decimal" bind:value={editAmount} />
                  </td>
                  <td class="actions-col">
                    <div class="row-actions">
                      <button
                        class="icon-btn save"
                        aria-label="Save"
                        onclick={() => saveEdit(bill.id)}
                      >
                        <Icon name="check" size={15} />
                      </button>
                      <button class="icon-btn" aria-label="Cancel" onclick={cancelEdit}>
                        <Icon name="arrowLeft" size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              {:else}
                <tr>
                  <td class="date-cell">{formatDate(bill.billDate)}</td>
                  <td class="note-cell">{bill.note?.trim() || "—"}</td>
                  <td class="amount-cell">{formatMoney(bill.amount)}</td>
                  <td class="actions-col">
                    <div class="row-actions">
                      <button class="icon-btn" aria-label="Edit" onclick={() => startEdit(bill)}>
                        <Icon name="pencil" size={14} />
                      </button>
                      <button
                        class="icon-btn danger"
                        aria-label="Delete"
                        disabled={deletingId === bill.id}
                        onclick={() => removeBill(bill.id)}
                      >
                        <Icon name="trash" size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              {/if}
            {/each}
          </tbody>
        </table>
      {/if}
    </div>
  {/if}
</div>

<style>
  .page {
    padding: 40px 48px 64px;
    max-width: 1240px;
  }

  .page :global(.page-header) {
    margin-top: 18px;
  }

  .history {
    margin-top: 32px;
    overflow: hidden;
  }

  .history-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    padding: 22px 24px;
  }

  .history-title {
    font-size: 19px;
    font-weight: 700;
    color: var(--ink);
  }

  .history-count {
    margin-top: 4px;
    font-size: 13.5px;
    color: var(--text-2);
  }

  .history-total {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 2px;
  }

  .total-label {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--text-3);
  }

  .total-value {
    font-size: 20px;
    font-weight: 800;
    color: var(--ink);
  }

  .history-empty {
    border-top: 1px solid var(--border);
    padding: 40px 24px;
    color: var(--text-2);
    font-size: 14.5px;
  }

  .ledger {
    width: 100%;
    border-collapse: collapse;
  }

  .ledger th {
    text-align: left;
    font-size: 13px;
    font-weight: 600;
    color: var(--text-2);
    background: var(--muted);
    padding: 12px 24px;
    border-top: 1px solid var(--border);
    border-bottom: 1px solid var(--border);
  }

  .ledger td {
    padding: 16px 24px;
    border-bottom: 1px solid var(--border);
    font-size: 15px;
    vertical-align: middle;
  }

  .ledger tbody tr:last-child td {
    border-bottom: none;
  }

  .date-cell {
    font-weight: 600;
    color: var(--ink);
    white-space: nowrap;
    width: 180px;
  }

  .note-cell {
    color: var(--text-2);
  }

  .amount-cell {
    text-align: right;
    font-weight: 700;
    font-size: 16px;
    color: var(--ink);
    white-space: nowrap;
    width: 180px;
  }

  .amount-col {
    text-align: right;
  }

  .actions-col {
    width: 90px;
    text-align: right;
  }

  .row-actions {
    display: flex;
    justify-content: flex-end;
    gap: 6px;
    opacity: 0;
    transition: opacity 0.15s ease;
  }

  tr:hover .row-actions,
  tr.editing .row-actions {
    opacity: 1;
  }

  .icon-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 7px;
    color: var(--text-3);
    border: 1px solid var(--border);
    background: var(--surface);
    transition: color 0.15s ease, border-color 0.15s ease;
  }

  .icon-btn:hover {
    color: var(--ink);
    border-color: var(--border-strong);
  }

  .icon-btn.danger:hover {
    color: var(--danger);
    border-color: var(--danger);
  }

  .icon-btn.save {
    color: var(--ink);
    background: var(--ink);
    border-color: var(--ink);
  }

  .icon-btn.save:hover {
    color: #ffffff;
  }

  .edit-date {
    padding: 8px 10px;
    font-size: 14px;
    width: 160px;
  }

  .edit-amount {
    padding: 8px 10px;
    font-size: 14px;
    width: 130px;
    text-align: right;
  }

  .editing td {
    padding: 10px 16px;
  }

  .editing .input {
    border-color: var(--border-strong);
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }
</style>
