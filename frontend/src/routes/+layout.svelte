<script>
  /**
   * Layout load
   *
   * Overall base
   * @author Nathan Naylin
   *
   * Header and Menu
   * @author Htin Kyaw
   */

  import "$lib/css/app.css";
  import { page } from "$app/stores";
  import { invalidateAll } from "$app/navigation";
  import { goto } from "$app/navigation";
  import { BASE_URL, IMAGES_URL } from "../lib/js/api-urls";
  import { getAvatarUrl } from "../lib/js/ui";
  import Icon from "@iconify/svelte";

  export let data;
  $: path = $page.url.pathname;

  let dropdownOpen = false;

  function toggleDropdown() {
    dropdownOpen = !dropdownOpen;
  }

  function closeDropdown() {
    dropdownOpen = false;
  }

  async function handleLogout() {
    const LOGOUT_URL = `${BASE_URL}/logout`;
    const resp = await fetch(LOGOUT_URL, {
      method: "POST",
      credentials: "include"
    });
    if (resp.ok) {
      closeDropdown();
      await invalidateAll();
    }
    goto("/");
  }

  function navigateTo(path) {
    closeDropdown();
    goto(path);
  }
</script>

<svelte:window
  on:click={(e) => {
    if (!e.target.closest(".user-menu")) {
      closeDropdown();
    }
  }}
/>

<nav>
  <a class="logo" href="/" class:active={path === "/"}>
    <div class="logo-pic">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="lucide lucide-book-open w-6 h-6 text-primary-foreground"
        aria-hidden="true"
      >
        <path d="M12 7v14"></path>
        <path
          d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"
        ></path>
      </svg>
      <!-- <Icon icon="mdi:book-open-variant" width="24" height="24" /> -->
    </div>
    <p>BlogSpace</p>
  </a>

  {#if data.isLoggedIn}
    <div class="nav-links">
      <a href="/" class:active={path === "/"}>
        <Icon icon="mdi:book-open-outline" width="16" height="16" />
        Home
      </a>
      <a href="/discover" class:active={path.startsWith("/discover")}>
        <Icon icon="mdi:compass-outline" width="16" height="16" />
        Discover
      </a>
    </div>
  {/if}

  <div class="nav-actions">
    {#if data.isLoggedIn}
      <div class="user-menu">
        <!-- svelte-ignore a11y-click-events-have-key-events -->
        <!-- svelte-ignore a11y-no-static-element-interactions -->
        <div class="user-trigger" on:click={toggleDropdown}>
          <img
            src={getAvatarUrl(data.user.avatarUrl, IMAGES_URL)}
            alt={data.user.name}
            class="user-avatar"
          />
          <span class="user-name">{data.user.name}</span>
        </div>

        {#if dropdownOpen}
          <div class="dropdown-menu">
            <button
              class="dropdown-item"
              on:click={() => {
                closeDropdown();
                window.location.replace(`/profile/${data.user.id}`);
              }}
            >
              <Icon icon="mdi:account-outline" width="16" height="16" />
              My Profile
            </button>
            <button class="dropdown-item" on:click={() => navigateTo("/profile/edit")}>
              <Icon icon="mdi:account-edit-outline" width="16" height="16" />
              Edit Profiles
            </button>
            <button class="dropdown-item" on:click={() => navigateTo("/articles/mine")}>
              <Icon icon="mdi:file-document-outline" width="16" height="16" />
              My Articles
            </button>
            <button class="dropdown-item" on:click={() => navigateTo("/articles/saved")}>
              <Icon icon="mdi:bookmark-outline" width="16" height="16" />
              Saved Articles
            </button>
            <div class="dropdown-separator"></div>
            <!-- {#if data.user.isAdmin}
              <button class="dropdown-item" on:click={() => navigateTo('/admin')}>
                <Icon icon="mdi:shield-account-outline" width="16" height="16" />
                Admin Panel
              </button>
              <div class="dropdown-separator"></div>
            {/if} -->
            <button class="dropdown-item" on:click={handleLogout}>
              <Icon icon="mdi:logout" width="16" height="16" />
              Logout
            </button>
          </div>
        {/if}
      </div>
    {:else}
      <a href="/login" class="btn btn-outline">Login</a>
      <a href="/register" class="btn btn-primary">Register</a>
    {/if}
  </div>
</nav>

<div class="container">
  <slot />
</div>

<style>
  nav {
    position: sticky;
    top: 0;
    z-index: 1000;
    display: flex;
    background-color: oklch(0.99 0.005 15);
    border-bottom: 1px solid var(--border);
    justify-content: space-between;
    align-items: center;
    padding: 1rem min(10rem, 5%);
  }

  /* Logo */
  .logo {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    text-decoration: none;
    cursor: pointer;
    transition: opacity 0.2s ease;
  }

  .logo:hover {
    opacity: 0.8;
  }

  .logo-pic {
    width: 2.5rem;
    height: 2.5rem;
    padding: 0.5rem;
    border-radius: var(--radius, 0.625rem);
    background-color: var(--primary);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--primary-foreground);
  }

  .logo p {
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--foreground);
    margin: 0;
  }

  /* Navigation Links */
  .nav-links {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  .nav-links a {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    text-decoration: none;
    color: var(--foreground);
    font-size: 0.875rem;
    font-weight: 500;
    border-radius: calc(var(--radius, 0.625rem) - 2px);
    transition: all 0.2s ease;
  }

  .nav-links a:hover {
    background-color: var(--muted);
    color: var(--foreground);
  }

  .nav-links a.active {
    background-color: var(--primary);
    color: var(--primary-foreground);
  }

  /* User Menu */
  .nav-actions {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-left: auto;
  }

  .user-menu {
    position: relative;
  }

  .user-trigger {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    cursor: pointer;
    padding: 0.25rem;
    border-radius: calc(var(--radius, 0.625rem) - 2px);
    transition: opacity 0.2s ease;
  }

  .user-trigger:hover {
    opacity: 0.8;
  }

  .user-avatar {
    width: 2.25rem;
    height: 2.25rem;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid var(--border);
  }

  .user-name {
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--foreground);
  }

  /* Dropdown Menu */
  .dropdown-menu {
    position: absolute;
    top: calc(100% + 0.5rem);
    right: 0;
    min-width: 12rem;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: var(--radius, 0.625rem);
    box-shadow: 0 4px 12px oklch(0.35 0.02 15 / 0.1);
    padding: 0.5rem;
    z-index: 50;
  }

  .dropdown-item {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 0.75rem;
    text-align: left;
    background: none;
    border: none;
    border-radius: calc(var(--radius, 0.625rem) - 4px);
    color: var(--foreground);
    font-size: 0.875rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .dropdown-item:hover {
    background-color: var(--muted);
  }

  .dropdown-separator {
    height: 1px;
    background-color: var(--border);
    margin: 0.5rem 0;
  }

  /* Buttons */
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0.5rem 1rem;
    font-size: 0.875rem;
    font-weight: 500;
    text-decoration: none;
    border-radius: calc(var(--radius, 0.625rem) - 2px);
    transition: all 0.2s ease;
    cursor: pointer;
  }

  .btn-outline {
    border: 1px solid var(--border);
    background: transparent;
    color: var(--foreground);
  }

  .btn-outline:hover {
    background-color: var(--muted);
  }

  .btn-primary {
    background-color: var(--primary);
    color: var(--primary-foreground);
    border: 1px solid var(--primary);
  }

  .btn-primary:hover {
    background-color: oklch(0.52 0.11 5);
  }

  /* Mobile Responsive */
  @media (max-width: 768px) {
    nav {
      padding: 1rem 5%;
    }

    .nav-links {
      display: none;
    }

    .user-name {
      display: none;
    }

    .logo p {
      font-size: 1rem;
    }
  }

  /* Container */
  :global(.container) {
    min-height: calc(100vh - 4rem);
  }
</style>
