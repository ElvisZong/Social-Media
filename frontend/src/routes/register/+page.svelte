<script>
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";
  import { BASE_URL, IMAGES_URL } from "../../lib/js/api-urls";
  import { MAX_IMG_SIZE } from "../../lib/js/constants";

  export let data = {};
  const { defaultAvatars = [] } = data;
  let username = "";
  let usernameErrMsg = "";
  let password = "";
  let confirmPassword = "";
  let fullName = "";
  let dateOfBirth = "";
  let bio = "";
  let avatarImagePreviewUrl;
  let predefinedAvatar;
  let uploadAvatarImage;
  let uploadError = "";
  let errMsg = "";

  onMount(() => {
    // NOTE: For debugging
    // username = "test";
    // password = "testtest";
    // confirmPassword = "testtest";
    // fullName = "test test";
    // dateOfBirth = "1990-01-01";
  });

  $: passwordValidations = {
    minLength: password.length >= 8,
    match: password === confirmPassword && confirmPassword !== ""
  };
  $: canSubmit =
    usernameErrMsg == "" &&
    username.length >= 3 &&
    fullName.length > 0 &&
    dateOfBirth.length > 0 &&
    passwordValidations.minLength &&
    passwordValidations.match &&
    (predefinedAvatar || uploadAvatarImage);

  $: if (username) checkUsername();

  const checkUsername = async () => {
    const resp = await fetch(`${BASE_URL}/users/availability?username=${username}`);
    if (!resp.ok) return;
    const data = await resp.json();
    if (!data.available) {
      usernameErrMsg = "Username already taken";
      return;
    }
    usernameErrMsg = "";
  };

  const onUploadAvatar = (image) => {
    const file = image;
    if (file.size > MAX_IMG_SIZE) {
      uploadError = "File size must be less than 5MB";
      return;
    }
    if (!file.type.startsWith("image/")) {
      uploadError = "Please upload an image file";
      return;
    }
    uploadError = "";
    const reader = new FileReader();
    reader.onload = (e) => {
      avatarImagePreviewUrl = e.target.result;
      predefinedAvatar = null;
    };
    reader.readAsDataURL(file);
  };
  $: {
    if (uploadAvatarImage && uploadAvatarImage[0]) {
      onUploadAvatar(uploadAvatarImage[0]);
    } else {
      avatarImagePreviewUrl = null;
    }
  }

  const uploadImage = async (image) => {
    const formData = new FormData();
    formData.append("image", image);
    const resp = await fetch(`${BASE_URL}/uploads/avatar`, {
      method: "POST",
      body: formData
    });
    if (!resp.ok) return;
    return await resp.json();
  };

  async function handleSubmit() {
    if (!canSubmit) return;
    errMsg = "";
    try {
      let submitData = {
        username,
        password,
        confirmPassword,
        name: fullName,
        dateOfBirth,
        bio
      };
      if (predefinedAvatar) {
        submitData.avatarImageId = predefinedAvatar.id;
      } else if (uploadAvatarImage && uploadAvatarImage[0]) {
        const { id } = await uploadImage(uploadAvatarImage[0]);
        submitData.avatarImageId = id;
      }
      const res = await fetch(`${BASE_URL}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submitData)
      });
      if (!res.ok) {
        const data = await res.json();
        if (data) errMsg = data.message;
        return;
      }
      goto("/login");
    } catch (error) {
      console.error(error);
      errMsg = "Failed to register!";
    }
  }
</script>

<div class="register-page">
  <div class="register-card">
    <h2>Create Account</h2>
    <p class="text-gray-500">Fill in the details to create your account</p>

    <form class="register-form" on:submit|preventDefault={handleSubmit}>
      <div>
        <label for="username" class="form-label">Username</label>
        <input id="username" type="text" bind:value={username} class="form-input" required />
      </div>
      {#if usernameErrMsg}
        <p class="text-sm text-red-600">{usernameErrMsg}</p>
      {/if}

      <div>
        <label for="name" class="form-label">Full Name</label>
        <input id="name" type="text" bind:value={fullName} class="form-input" required />
      </div>

      <div>
        <label for="password" class="form-label">Password</label>
        <input id="password" type="password" bind:value={password} class="form-input" required />
      </div>

      <div>
        <label for="confirmPassword" class="form-label">Confirm Password</label>
        <input
          id="confirmPassword"
          type="password"
          bind:value={confirmPassword}
          class="form-input"
          required
        />
      </div>

      {#if password}
        <div class="password-checker">
          <p class="text-sm mb-2">Password Requirements:</p>
          <div class="validation-item">
            {#if passwordValidations.minLength}
              <!-- Inline CheckCircle (green) -->
              <svg class="icon-valid" viewBox="0 0 24 24" fill="none" aria-hidden>
                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.5" />
                <path
                  d="M9 12.5l1.8 1.8L15 10"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              <span class="text-green-700">Minimum 8 characters</span>
            {:else}
              <!-- Inline XCircle (red) -->
              <svg class="icon-invalid" viewBox="0 0 24 24" fill="none" aria-hidden>
                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.5" />
                <path
                  d="M15 9l-6 6M9 9l6 6"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              <span class="text-red-700">Minimum 8 characters</span>
            {/if}
          </div>
          <div class="validation-item">
            {#if passwordValidations.match}
              <svg class="icon-valid" viewBox="0 0 24 24" fill="none" aria-hidden>
                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.5" />
                <path
                  d="M9 12.5l1.8 1.8L15 10"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              <span class="text-green-700">Passwords match</span>
            {:else}
              <svg class="icon-invalid" viewBox="0 0 24 24" fill="none" aria-hidden>
                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.5" />
                <path
                  d="M15 9l-6 6M9 9l6 6"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              <span class="text-red-700">Passwords match</span>
            {/if}
          </div>
        </div>
      {/if}

      <div>
        <label for="dateOfBirth" class="form-label">Date of Birth</label>
        <input id="dateOfBirth" type="date" bind:value={dateOfBirth} class="form-input" required />
      </div>

      <div>
        <label for="bio" class="form-label">Bio</label>
        <textarea
          id="bio"
          bind:value={bio}
          rows="4"
          placeholder="Tell us about yourself..."
          class="form-input"
        ></textarea>
      </div>

      <!-- Avatar Section -->
      <div class="avatar-selection">
        <label for="avatar-img" class="form-label">Choose Avatar</label>
        <p class="text-sm text-gray-600">Select from predefined avatars:</p>
        <div class="avatar-images">
          {#each defaultAvatars as avatarObj}
            {@const avatarUrl = `${IMAGES_URL}${avatarObj.url}`}
            <button
              type="button"
              on:click={() => {
                predefinedAvatar = avatarObj;
                uploadAvatarImage = undefined;
              }}
              class={`avatar-option ${predefinedAvatar?.url === avatarObj.url && !uploadAvatarImage ? "selected" : ""}`}
            >
              <img src={avatarUrl} alt="Default avatar option" class="avatar-img" />
            </button>
          {/each}
        </div>

        <p class="text-sm text-gray-600">Or upload your own:</p>

        {#if avatarImagePreviewUrl}
          <img class="avatar-preview" src={avatarImagePreviewUrl} alt="Selected Preview" />
        {/if}
        <div>
          <input
            class="avatar-upload-btn"
            id="avatar-upload"
            bind:files={uploadAvatarImage}
            type="file"
            multiple={false}
            accept="image/png, image/jpeg, image/jpg, image/gif"
          />
          {#if uploadAvatarImage}
            <button
              type="button"
              class="btn-ghost"
              on:click={() => {
                uploadAvatarImage = undefined;
                uploadError = "";
              }}
            >
              Clear
            </button>
          {/if}
        </div>
        <p class="text-sm text-gray-500">Maximum file size: 10MB</p>
        {#if uploadError}
          <p class="text-sm text-red-600">{uploadError}</p>
        {/if}
      </div>

      {#if errMsg}
        <p class="text-sm text-red-600">{errMsg}</p>
      {/if}

      <button type="submit" class="btn-primary w-full" disabled={!canSubmit}> Register </button>

      <p class="text-sm text-center text-gray-600">
        Already have an account?
        <a href="/login" class="text-blue-600 hover:underline">Login here</a>
      </p>
    </form>
  </div>
</div>

<style>
  /* Register Page Container */
  .register-page {
    --nav-height: 64px;
    min-height: calc(100vh - var(--nav-height));
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 2rem 1rem;
    background-color: #f9fafb;

    & .text-sm {
      font-size: small;
    }

    & .text-gray-600 {
      color: var(--color-gray-600);
    }

    & .text-red-700 {
      color: var(--color-red-700);
    }

    & .text-red-600 {
      color: var(--color-red-600);
    }

    & .text-green-700 {
      color: var(--color-green-700);
    }

    & .text-gray-500 {
      color: var(--color-gray-500);
    }

    /* Card */
    & .register-card {
      width: 100%;
      max-width: 42rem;
      background-color: #ffffff;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      border-radius: 1rem;
      padding: 2rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;

      @media (max-width: 1200px) {
        &.register-card {
          padding: 1rem 5%;
        }
      }

      & .register-form {
        display: flex;
        flex-direction: column;
        gap: 1rem;

        & .form-label {
          font-size: 0.875rem;
          font-weight: 500;
          color: #374151;
          display: block;
          margin-bottom: 0.25rem;
        }

        & .form-input {
          width: 100%;
          border: 1px solid #d1d5db;
          border-radius: 0.5rem;
          padding: 0.5rem 0.75rem;
          outline: none;
          transition: 0.2s;

          &:focus {
            border-color: #3b82f6;
            box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.15);
          }
        }

        & .password-checker {
          background-color: #f9fafb;
          padding: 1rem;
          border-radius: 0.5rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;

          & .validation-item {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-size: 0.875rem;
          }
        }
      }

      & .icon-valid {
        color: #16a34a;
        width: 1rem;
        height: 1rem;
      }
      & .icon-invalid {
        color: #dc2626;
        width: 1rem;
        height: 1rem;
      }

      & .icon-valid,
      .icon-invalid,
      .upload-icon {
        width: 1rem;
        height: 1rem;
        display: inline-block;
        vertical-align: middle;
      }

      & .upload-icon {
        width: 1.125rem;
        height: 1.125rem;
        margin-right: 0.25rem;
      }

      & .avatar-selection {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;

        & .avatar-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        & .avatar-preview {
          width: 4rem;
          height: 4rem;
          border-radius: 50%;
          border: 2px solid #3b82f6;
          object-fit: cover;
        }

        & .avatar-images {
          display: flex;
          gap: 0.5rem;
          margin: 0.5rem 0;

          & .avatar-option {
            position: relative;
            width: 3rem;
            height: 3rem;
            border-radius: 50%;
            overflow: hidden;
            transition: all 0.2s;
            cursor: pointer;
            border: none;
            padding: 0;
            background: transparent;

            &:hover {
              transform: scale(1.05);
              box-shadow: 0 0 0 2px rgba(209, 213, 219, 0.5);
            }

            &.selected {
              box-shadow: 0 0 0 4px #3b82f6;
              transform: scale(1.1);
            }
          }
        }

        & .avatar-upload-btn {
          border: 1px solid #d1d5db;
          padding: 0.5rem 1rem;
          border-radius: 0.5rem;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background-color: transparent;
          cursor: pointer;
          &:hover {
            background-color: #f3f4f6;
          }
        }
      }

      & .btn-ghost {
        margin-left: 0.5rem;
        color: #6b7280;
        font-size: 0.875rem;
        background: transparent;
        border: none;
        cursor: pointer;
        &:hover {
          color: #374151;
        }
      }

      & .btn-primary {
        background-color: #2563eb;
        color: white;
        padding: 0.5rem 0;
        border-radius: 0.5rem;
        width: 100%;
        cursor: pointer;
        transition: background-color 0.2s;
        font-weight: 500;

        &:hover {
          background-color: #1d4ed8;
        }

        &:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
      }
    }

    & button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }
</style>
