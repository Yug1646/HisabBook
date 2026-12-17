<script lang="ts">
  import { api, setToken } from "../lib/api";
  import { navigate } from "../lib/router.svelte";
  import { errorMessage } from "../lib/format";

  let username = $state("");
  let email = $state("");
  let password = $state("");
  let error = $state("");
  let busy = $state(false);

  async function submit(e: SubmitEvent) {
    e.preventDefault();
    if (busy) return;
    error = "";
    busy = true;
    try {
      //? Register, then immediately sign in — the user lands on the dashboard
      await api("/auth/register", {
        method: "POST",
        body: { username, email, password },
      });
      const data = await api<{ token: string }>("/auth/login", {
        method: "POST",
        body: { email, password },
      });
      setToken(data.token);
      navigate("/");
    } catch (err) {
      error = errorMessage(err);
    } finally {
      busy = false;
    }
  }
</script>

<div class="auth-wrap">
  <div class="auth-card card">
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

    <div class="label">Get started</div>
    <h1 class="title">Create account</h1>
    <p class="subtitle">One account keeps one shop's ledger.</p>

    <form class="form" onsubmit={submit}>
      <div class="field">
        <label class="field-label" for="username">Name</label>
        <input
          id="username"
          class="input"
          type="text"
          placeholder="Your name"
          bind:value={username}
          required
        />
      </div>

      <div class="field">
        <label class="field-label" for="email">Email</label>
        <input
          id="email"
          class="input"
          type="email"
          placeholder="you@example.com"
          bind:value={email}
          required
        />
      </div>

      <div class="field">
        <label class="field-label" for="password">Password</label>
        <input
          id="password"
          class="input"
          type="password"
          placeholder="At least 8 characters"
          bind:value={password}
          minlength={8}
          required
        />
      </div>

      {#if error}
        <p class="error-text">{error}</p>
      {/if}

      <button class="btn-primary btn-block" type="submit" disabled={busy}>
        {busy ? "Creating…" : "Create Account"}
      </button>
    </form>

    <p class="switch">
      Already have an account?
      <button class="link" onclick={() => navigate("/login")}>Sign in</button>
    </p>
  </div>
</div>

<style>
  .auth-wrap {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: var(--bg);
  }

  .auth-card {
    width: 400px;
    max-width: 100%;
    padding: 36px 32px;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 28px;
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
  }

  .title {
    font-size: 36px;
    font-weight: 800;
    letter-spacing: -1px;
    color: var(--ink);
    margin-top: 8px;
  }

  .subtitle {
    color: var(--text-2);
    margin-top: 8px;
  }

  .form {
    display: flex;
    flex-direction: column;
    gap: 16px;
    margin-top: 24px;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  .btn-block {
    width: 100%;
    margin-top: 8px;
  }

  .switch {
    margin-top: 20px;
    font-size: 14px;
    color: var(--text-2);
    text-align: center;
  }

  .link {
    color: var(--ink);
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
</style>
