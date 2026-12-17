<script lang="ts">
  import Icon from "./Icon.svelte";
  import { router, navigate } from "../lib/router.svelte";
  import { clearToken } from "../lib/api";

  let path = $derived(router.path.split("?")[0]);

  let addEntryActive = $derived(path.startsWith("/add-entry"));
  let clientsActive = $derived(path === "/" || path.startsWith("/client"));

  function logout() {
    clearToken();
    navigate("/login");
  }
</script>

<aside class="sidebar">
  <div class="brand">
    <span class="mark">
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#ffffff"
        stroke-width="2.4"
        stroke-linecap="round"
      >
        <path d="M6 4v16" />
        <path d="M11 8h8" />
        <path d="M11 16h8" />
      </svg>
    </span>
    <span class="name">HisabBook</span>
  </div>

  <nav class="nav">
    <button
      class="nav-item"
      class:active={addEntryActive}
      onclick={() => navigate("/add-entry")}
    >
      <Icon name="plus" size={17} />
      <span>Add Entry</span>
    </button>
    <button
      class="nav-item"
      class:active={clientsActive}
      onclick={() => navigate("/")}
    >
      <Icon name="users" size={17} />
      <span>Clients</span>
    </button>
  </nav>

  <div class="spacer"></div>

  <button class="logout" onclick={logout}>
    <Icon name="logout" size={15} />
    <span>Log out</span>
  </button>
</aside>

<style>
  .sidebar {
    width: 230px;
    min-height: 100vh;
    border-right: 1px solid var(--border);
    padding: 20px 14px;
    display: flex;
    flex-direction: column;
    gap: 24px;
    flex-shrink: 0;
    background: var(--bg);
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 4px 8px;
  }

  .mark {
    width: 34px;
    height: 34px;
    border-radius: 9px;
    background: var(--ink);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .name {
    font-size: 17px;
    font-weight: 700;
    color: var(--ink);
    letter-spacing: -0.2px;
  }

  .nav {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .nav-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 11px 12px;
    border-radius: var(--radius-sm);
    font-size: 15px;
    font-weight: 500;
    color: var(--text-2);
    transition:
      background 0.15s ease,
      color 0.15s ease;
    text-align: left;
  }

  .nav-item:hover {
    color: var(--text);
    background: var(--muted);
  }

  .nav-item.active {
    background: var(--muted);
    color: var(--ink);
    font-weight: 600;
  }

  .spacer {
    flex: 1;
  }

  .logout {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 10px 12px;
    border-radius: var(--radius-sm);
    font-size: 13px;
    color: var(--text-3);
    transition: color 0.15s ease;
    text-align: left;
  }

  .logout:hover {
    color: var(--text);
  }
</style>
