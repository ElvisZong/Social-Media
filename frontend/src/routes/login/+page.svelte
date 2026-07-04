<script>
  import { goto } from "$app/navigation";
  import { BASE_URL } from "../../lib/js/api-urls";

  let username = "";
  let password = "";
  let errMsg = "";

  async function handleSubmit() {
    errMsg = "";
    try {
      const LOGIN_URL = `${BASE_URL}/login`;
      const resp = await fetch(LOGIN_URL, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      if (!resp.ok) {
        const data = await resp.json();
        if (data) {
          errMsg = data.message;
          return;
        }
        throw new Error("Failed to login!");
      }
      goto("/", { invalidateAll: true, replaceState: true });
    } catch (error) {
      console.error(error);
      errMsg = error.message;
    }
  }
</script>

<svelte:head>
  <title>BlogSpace</title>
</svelte:head>

<div class="login-container">
  <div class="login-card">
    <header class="login-header">
      <h1 class="login-title">Login</h1>
      <p class="login-description">Enter your credentials to access your account</p>
    </header>

    <form on:submit|preventDefault={handleSubmit} class="login-form">
      <div class="form-group">
        <label for="username" class="form-label">Username</label>
        <input
          id="username"
          type="text"
          placeholder="Enter your username"
          bind:value={username}
          required
          class="form-input"
        />
      </div>

      <div class="form-group">
        <label for="password" class="form-label">Password</label>
        <input
          id="password"
          type="password"
          placeholder="Enter your password"
          bind:value={password}
          required
          class="form-input"
        />
      </div>

      {#if errMsg}
        <p class="err-msg">{errMsg}</p>
      {/if}

      <div class="form-actions">
        <button type="submit" class="btn-primary">Login</button>

        <p class="register-text">
          Don't have an account?
          <button type="button" on:click={() => goto("register")} class="btn-link">
            Register here
          </button>
        </p>
      </div>
    </form>
  </div>
</div>

<!-- /* ===== Layout ===== */ -->
<style>
  @media (max-width: 768px) {
    .login-container {
      padding: 1rem;
    }
  }

  .login-container {
    min-height: calc(100vh - 80px);
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: var(--morandi-bg);
    padding: 2rem 1rem;
  }

  .login-card {
    width: 100%;
    max-width: 420px;
    background-color: var(--morandi-card);
    border: 1px solid var(--morandi-border);
    border-radius: 0.75rem;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
    padding: 2rem;
  }

  /* ===== Header ===== */

  .login-header {
    margin-bottom: 1.5rem;
  }

  .login-title {
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--morandi-text);
    margin-bottom: 0.25rem;
  }

  .login-description {
    font-size: 0.95rem;
    color: var(--morandi-muted);
  }

  /* ===== Form ===== */
  .login-form {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
  }

  .form-label {
    font-size: 0.875rem;
    color: var(--morandi-text);
  }

  .form-input {
    padding: 0.6rem 0.75rem;
    border: 1px solid var(--morandi-border);
    border-radius: 0.5rem;
    background-color: #fff4f4;
    font-size: 0.95rem;
    color: var(--morandi-text);
    outline: none;
    transition:
      border-color 0.2s,
      box-shadow 0.2s;
  }

  .form-input:focus {
    border-color: var(--morandi-accent);
    box-shadow: 0 0 0 2px rgba(176, 91, 111, 0.25);
  }

  /* ===== Buttons ===== */
  .form-actions {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding-top: 1rem;
  }

  .btn-primary {
    width: 100%;
    background-color: var(--morandi-accent);
    color: white;
    font-weight: 500;
    border: none;
    border-radius: 0.5rem;
    padding: 0.6rem;
    cursor: pointer;
    transition: background-color 0.2s;
  }

  .btn-primary:hover {
    background-color: var(--morandi-accent-hover);
  }

  .register-text {
    text-align: center;
    font-size: 0.875rem;
    color: var(--morandi-text);
  }

  .btn-link {
    background: none;
    border: none;
    color: var(--morandi-link);
    cursor: pointer;
    font-size: 0.875rem;
    text-decoration: underline;
    padding: 0;
  }

  .btn-link:hover {
    text-decoration: none;
  }

  .err-msg {
    font-size: small;
    color: var(--color-red-600);
  }
</style>
