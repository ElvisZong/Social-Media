<script>
  /**
   * Articles Form
   * Used in CreateNewArticle page, EditArticle page
   *
   * Overall base
   * @author Nathan Naylin
   */

  import { afterNavigate, goto } from "$app/navigation";
  import { BASE_URL, IMAGES_URL } from "$lib/js/api-urls";
  import { getArticleImageUrl } from "$lib/js/ui";
  import { MAX_IMG_SIZE } from "$lib/js/constants";
  import { onMount } from "svelte";
  import TextEditor from "./TextEditor.svelte";

  export let data;
  export let formTitle;
  export let isEditForm;
  let title;
  let headerImage;
  let headerImagePreviewUrl;
  let contentHTML = ``;
  let errMsg = "";
  let showErrMsg = false;

  $: titleErrMsg = showErrMsg && title?.length < 3 ? "Title must be at least 3 characters" : "";
  $: headerImageErrMsg =
    showErrMsg && !isEditForm && !headerImage
      ? "Header image is required"
      : headerImage?.length > 0 && headerImage[0].size > MAX_IMG_SIZE
        ? "Header image must be less than 10MB"
        : "";
  $: contentHTMLErrMsg = showErrMsg && contentHTML?.length <= 0 ? "Content must not be empty" : "";
  $: {
    if (headerImage && headerImage[0]) {
      const file = headerImage[0];
      if (file.size > MAX_IMG_SIZE) {
        headerImagePreviewUrl = null;
      } else {
        const reader = new FileReader();
        reader.onload = (e) => (headerImagePreviewUrl = e.target.result);
        reader.readAsDataURL(file);
      }
    } else {
      headerImagePreviewUrl = null;
    }
  }
  $: titleOk = title && titleErrMsg == "";
  $: headerImageOk = headerImageErrMsg == "" && (isEditForm ? true : headerImage);
  $: contentHTMLOK = contentHTML && contentHTMLErrMsg == "";
  $: canSubmit = titleOk && headerImageOk && contentHTMLOK;

  onMount(() => {
    if (!isEditForm) return;
    title = data?.article?.title;
    headerImagePreviewUrl = getArticleImageUrl(data?.article?.headerImageUrl, IMAGES_URL);
    contentHTML = data?.article?.content;
  });

  const uploadImage = async (image) => {
    const formData = new FormData();
    formData.append("image", image);
    const resp = await fetch(`${BASE_URL}/uploads/article`, {
      method: "POST",
      credentials: "include",
      body: formData
    });
    if (!resp.ok) return;
    return await resp.json();
  };

  const createNewArticle = async () => {
    showErrMsg = true;
    errMsg = "";
    if (!canSubmit) return;
    let headerImageId = data?.article?.headerImageId;
    try {
      if (headerImage && headerImage[0]) {
        const { id } = await uploadImage(headerImage[0]);
        headerImageId = id;
      }
      let apiURL = `${BASE_URL}/articles`;
      if (isEditForm) apiURL = `${BASE_URL}/articles/${data?.article?.id}`;
      const resp = await fetch(apiURL, {
        method: isEditForm ? "PATCH" : "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, contentHTML, headerImageId })
      });
      if (!resp.ok) {
        const data = await resp.json();
        errMsg = data?.message || "Failed to create article!";
        return;
      }
      goto(previousPage);
    } catch (error) {
      console.error(error);
      errMsg = "Failed to create article!";
    }
  };

  let previousPage = "/";
  afterNavigate(({ from }) => (previousPage = from?.url?.pathname || previousPage));
</script>

<form on:submit|preventDefault={() => createNewArticle()} class="card">
  <p class="card-title">{formTitle}</p>

  <div class="group">
    <label for="title">Article Title</label>
    <div class="input">
      <input
        id="title"
        type="text"
        bind:value={title}
        placeholder="Enter article title..."
        required
      />
    </div>
    <div class="error">{titleErrMsg}</div>
  </div>

  <div class="group">
    <label for="header-img">Header Image Url</label>
    <div class="input">
      <input
        id="header-img"
        type="file"
        multiple={false}
        accept="image/png, image/jpeg, image/jpg, image/gif"
        bind:files={headerImage}
        required={!isEditForm}
      />
    </div>
    {#if headerImagePreviewUrl}
      <img class="header-image-preview" src={headerImagePreviewUrl} alt="Selected Preview" />
    {/if}
    <div class="error">{headerImageErrMsg}</div>
  </div>

  <div class="group">
    <label for="content">Article Content</label>
    <TextEditor bind:contentHTML {uploadImage} />
    <div class="error">{contentHTMLErrMsg}</div>
  </div>

  <div class="btns">
    <button class="publish" type="submit" disabled={!canSubmit}>
      {isEditForm ? "Save Changes" : "Publish Article"}
    </button>
    <button class="cancel">Cancel</button>
  </div>
  <div class="error">{errMsg}</div>
</form>

<style>
  .card {
    flex: 1;
    background: white;
    box-shadow: 0 2px 1px rgba(0, 0, 0, 0.1);
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding: 2rem 5%;
    font-size: 1rem;
    border: 1px solid lightgray;
    border-radius: 0.5rem;

    & .card-title {
      font-size: 1.5rem;
      margin-bottom: 1rem;
    }

    & .error {
      color: red;
      font-size: 0.8rem;
    }

    & .group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;

      & label {
        display: block;
        font-size: 0.9rem;
      }

      & .input {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        border: 1px solid lightgray;
        border-radius: 0.5rem;
        height: 3rem;
        padding: 0.5rem 0.8rem;
        background-color: var(--input-background);
        transition: all 0.2s ease;

        &:focus-within {
          box-shadow: 0px 0px 4px gray;
        }

        & input {
          flex-grow: 1;
          border: 0;
          outline: none;
          font-size: 1rem;
          background-color: transparent;
        }

        & input[type="file"] {
          cursor: pointer;

          &::file-selector-button {
            padding: 0.3rem 0.5rem;
            border: 1px solid gray;
            border-radius: 0.5rem;
            font-weight: 600;
            margin-right: 0.5rem;
            cursor: pointer;
          }
        }
      }

      & .header-image-preview {
        height: 300px;
        object-fit: cover;
      }
    }

    & .btns {
      display: flex;
      margin-top: 1rem;
      gap: 1rem;

      & button {
        font-size: 0.9rem;
        border: none;
        height: 2.5rem;
        border-radius: 0.5rem;
        background-color: transparent;
        cursor: pointer;
        gap: 0.5rem;
        padding: 0.5rem;
        transition: all 0.2s ease;

        &.publish {
          flex: 10;
          color: white;
          background-color: var(--primary);

          &:hover {
            background-color: var(--primary);
            filter: brightness(1.1);
          }

          &:disabled {
            background-color: lightgray;
            cursor: not-allowed;

            &:hover {
              filter: brightness(1);
            }
          }
        }

        &.cancel {
          flex: 2;
          border: 1px solid lightgray;
          background-color: var(--color-gray-50);

          &:hover {
            background-color: var(--color-gray-200);
          }
        }
      }
    }
  }
</style>
