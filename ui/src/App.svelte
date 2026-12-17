<script lang="ts">
  import { router, navigate, matchPath } from "./lib/router.svelte";
  import { getToken } from "./lib/api";
  import Sidebar from "./components/Sidebar.svelte";
  import Login from "./pages/Login.svelte";
  import Signup from "./pages/Signup.svelte";
  import Clients from "./pages/Clients.svelte";
  import ClientDetail from "./pages/ClientDetail.svelte";
  import AddEntry from "./pages/AddEntry.svelte";

  let path = $derived(router.path.split("?")[0]);

  const PUBLIC_PATHS = ["/login", "/signup"];
  let isPublic = $derived(PUBLIC_PATHS.includes(path));

  //? Auth guard — no token outside login/signup → bounce to login
  $effect(() => {
    if (!isPublic && !getToken()) navigate("/login");
  });

  let clientParams = $derived(matchPath("/client/:id", path));
  let addForClientParams = $derived(matchPath("/add-entry/client/:id", path));
</script>

{#if isPublic}
  {#if path === "/signup"}
    <Signup />
  {:else}
    <Login />
  {/if}
{:else}
  <div class="shell">
    <Sidebar />
    <div class="main">
      {#if path === "/"}
        <Clients />
      {:else if clientParams}
        <ClientDetail clientId={Number(clientParams.id)} />
      {:else if addForClientParams}
        <AddEntry selectedClientId={Number(addForClientParams.id)} />
      {:else if path === "/add-entry"}
        <AddEntry />
      {:else}
        <Clients />
      {/if}
    </div>
  </div>
{/if}

<style>
  .shell {
    display: flex;
    min-height: 100vh;
  }

  .main {
    flex: 1;
    min-width: 0;
  }
</style>
