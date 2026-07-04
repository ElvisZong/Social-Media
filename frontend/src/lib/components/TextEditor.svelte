<script>
  /**
   * Text Editor with TinyMCE
   * Used in CreateNewArticle page
   *
   * Overall base
   * @author Nathan Naylin
   * 
   * Add "Rewrite with AI" Features
   * @author Htin Kyaw
   */

  import Editor from "@tinymce/tinymce-svelte";
  import { BASE_URL } from "$lib/js/api-urls";

  const TINY_MCE_API_KEY = "qkzrq6u8qh7cwhz4h3v9qjz9wv978mxadnosc7vjhnqk3xzs";
  export let contentHTML = "";
  export let uploadImage;
  let editor;

  let isRewriting = false;
  let rewriteError = "";

  const filePickerCallback = (cb, value, meta) => {
    if (meta.filetype !== "image") return;
    let input = document.createElement("input");
    input.setAttribute("type", "file");
    input.setAttribute("accept", "image/*");
    input.onchange = (e) => {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = async () => {
        const { url } = await uploadImage(file);
        cb(url, { alt: file.name });
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const rewriteWithAI = async () => {
    if (!contentHTML || contentHTML.trim().length === 0) {
      rewriteError = "Please write some content first before using AI rewrite.";
      return;
    }

    isRewriting = true;
    rewriteError = "";

    try {
      const response = await fetch(`${BASE_URL}/ai/rewrite-content`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ content: contentHTML })
      });

      if (!response.ok) {
        const data = await response.json();
        rewriteError = data?.message || "Failed to rewrite content";
        return;
      }

      const { rewrittenContent } = await response.json();
      contentHTML = rewrittenContent;
      rewriteError = "";
    } catch (error) {
      console.error("Error rewriting content:", error);
      rewriteError = "Failed to connect to AI service";
    } finally {
      isRewriting = false;
    }
  };
</script>


<div class="editor-container">
  <div class="ai-toolbar">
    <button 
      class="ai-rewrite-btn" 
      on:click={rewriteWithAI} 
      disabled={isRewriting || !contentHTML}
      type="button"
    >
      {#if isRewriting}
        <span class="spinner"></span>
        AI is rewriting...
      {:else}
        ✨ Rewrite with AI
      {/if}
    </button>
    {#if rewriteError}
      <span class="error-msg">{rewriteError}</span>
    {/if}
  </div>

  {#if !editor}
    <div class="loading-card">Text editor is loading... Please wait! 🙇</div>
  {/if}
  <Editor
    on:init={(event) => (editor = event.detail.editor)}
    apiKey={TINY_MCE_API_KEY}
    bind:value={contentHTML}
    conf={{
      plugins: [
        "autoresize",
        "code",
        "codesample",
        "emoticons",
        "searchreplace",
        "link",
        "autolink",
        "advlist",
        "lists",
        "image",
        "charmap",
        "anchor",
        "fullscreen",
        "preview",
        "help",
        "wordcount"
      ],
      toolbar1:
        "undo redo | blocks | bold italic forecolor | alignleft aligncenter alignright | bullist numlist | outdent indent",
      toolbar2: "image link | code searchreplace fullscreen | charmap emoticons",
      menubar: false,
      statusbar: true,
      branding: false,
      elementpath: false,
      resize: false,
      min_height: 500,
      height: 500,
      autoresize_bottom_margin: 20,
      autoresize_overflow_padding: 10,
      link_title: false,
      file_picker_types: "image media",
      images_file_types: "jpg,jpeg,png,gif",
      image_title: false,
      image_caption: false,
      image_description: false,
      automatic_uploads: true,
      file_picker_callback: filePickerCallback,
      image_prepend_url: "http://localhost:3000",
      content_style: `
        * {
          font-family:
            -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif,
            "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";
          line-height: 1.6;
          color: black;
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        h1,
        h2,
        h3 {
          font-weight: 600;
          margin: 0.5em 0;
        }
        ul, ol {
          padding: 0 1rem;
        }
        p {
          margin: 0.5em 0;
        }
        img {
          max-width: 100%;
          height: auto;
          object-fit: cover;
        }
        blockquote {
          border-left: 4px solid #ddd;
          padding-left: 1rem;
          color: #666;
        }
        pre {
          background: #f5f5f5;
          padding: 0.8rem;
          overflow: auto;
        }
      `
    }}
  />
</div>

<style>
  .editor-container {
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
  }

  .ai-toolbar {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .ai-rewrite-btn {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.6rem 1.2rem;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    border-radius: 0.5rem;
    font-size: 0.9rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
  }

  .ai-rewrite-btn:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  }

  .ai-rewrite-btn:active:not(:disabled) {
    transform: translateY(0);
  }

  .ai-rewrite-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .spinner {
    width: 16px;
    height: 16px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-top: 2px solid white;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }

  .error-msg {
    color: #e53e3e;
    font-size: 0.85rem;
    font-weight: 500;
  }

  .loading-card {
    background-color: white;
    border-radius: 1rem;
    padding: 1rem 0;
    display: flex;
    align-items: center;
    color: var(--muted-foreground);
    font-size: small;
  }

</style>
