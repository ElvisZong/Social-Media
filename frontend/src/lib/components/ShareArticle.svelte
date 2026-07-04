<script>
  import { createEventDispatcher, onMount } from "svelte";
  import "$lib/css/app.css";
  export let open = false;
  export let onOpenChange = () => {};
  export let articleTitle = "";
  export let articleId = "";

  const dispatch = createEventDispatcher();
  let copied = false;
  let articleUrl = "";
  let encodedUrl = "";
  let encodedTitle = "";

  onMount(() => {
    articleUrl = `${window.location.origin}/article/${articleId}`;
    encodedUrl = encodeURIComponent(articleUrl);
    encodedTitle = encodeURIComponent(articleTitle);
  });

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(articleUrl);
      copied = true;
      setTimeout(() => (copied = false), 2000);
    } catch (err) {
      alert("Failed to copy link");
    }
  };

  const shareLinks = [
    {
      name: "Twitter",
      icon: "mdi:twitter",
      url: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
      color: "hover-blue"
    },
    {
      name: "Facebook",
      icon: "mdi:facebook",
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      color: "hover-blue-dark"
    },
    {
      name: "LinkedIn",
      icon: "mdi:linkedin",
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      color: "hover-blue-deep"
    },
    {
      name: "Email",
      icon: "mdi:email-outline",
      url: `mailto:?subject=${encodedTitle}&body=Check out this article: ${encodedUrl}`,
      color: "hover-gray"
    }
  ];

  const handleShare = (url) => {
    window.open(url, "_blank", "width=600,height=400");
  };

  const closeDialog = () => {
    open = false;
    onOpenChange(false);
    dispatch("close");
  };
</script>

{#if open}
  <div class="dialog-backdrop" on:click={closeDialog}></div>
  <div class="dialog">
    <div class="dialog-header">
      <h2>Share Article</h2>
      <p>Share this article with your network</p>
    </div>

    <div class="share-body">
      <div class="copy-row">
        <input class="url-input" readonly value={articleUrl} />
        <button class="btn-outline copy-btn" on:click={handleCopyLink}>
          {#if copied}
            ✅ Copied
          {:else}
            📋 Copy
          {/if}
        </button>
      </div>

      <hr />

      <p class="share-label">Share via</p>
      <div class="share-grid">
        {#each shareLinks as link}
          <button class="btn-outline share-btn {link.color}" on:click={() => handleShare(link.url)}>
            <span class="iconify" data-icon={link.icon}></span>
            {link.name}
          </button>
        {/each}
      </div>
    </div>

    <div class="dialog-footer">
      <button class="btn-close" on:click={closeDialog}>Close</button>
    </div>
  </div>
{/if}

<style>
  .dialog-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.4);
    z-index: 30;
  }

  .dialog {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background-color: var(--background);
    width: min(90%, 400px);
    border-radius: 10px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
    z-index: 31;
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .dialog-header h2 {
    font-size: 1.5rem;
    margin: 0;
  }

  .dialog-header p {
    font-size: 0.9rem;
    color: #666;
  }

  .share-body {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .copy-row {
    display: flex;
    gap: 0.5rem;
  }

  .url-input {
    flex: 1;
    padding: 0.5rem;
    border: 1px solid #ddd;
    border-radius: 6px;
    font-size: 0.9rem;
  }

  .btn-outline {
    border: 1px solid #ddd;
    background: white;
    padding: 0.4rem 0.8rem;
    border-radius: 6px;
    cursor: pointer;
    transition:
      background 0.2s,
      color 0.2s;
  }

  .btn-outline:hover {
    background-color: var(--primary);
  }

  .btn-outline.copy-btn {
    white-space: nowrap;
  }

  .share-label {
    font-size: 0.9rem;
    color: #666;
  }

  .share-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0.5rem;
  }

  .share-btn {
    display: flex;
    align-items: center;
    justify-content: start;
    gap: 0.5rem;
    font-size: 0.95rem;
  }

  .hover-blue:hover {
    background: #e7f3ff;
    color: #1d9bf0;
  }
  .hover-blue-dark:hover {
    background: #e7f0ff;
    color: #1877f2;
  }
  .hover-blue-deep:hover {
    background: #e5f1ff;
    color: #0077b5;
  }
  .hover-gray:hover {
    background: #f5f5f5;
    color: #0077b5;
  }

  .dialog-footer {
    display: flex;
    justify-content: flex-end;
  }

  .btn-close {
    background: #eee;
    border: none;
    border-radius: 6px;
    padding: 0.4rem 1rem;
    cursor: pointer;
  }

  .btn-close:hover {
    background-color: var(--primary);
  }
</style>
