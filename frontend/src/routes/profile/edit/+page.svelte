<script>
  import { goto } from "$app/navigation";
  import { BASE_URL, IMAGES_URL } from "$lib/js/api-urls";
  import { invalidateAll } from "$app/navigation";

  // Props passed from page load
  export let data = {};
  const { user = {}, defaultAvatars = [], existingUsernames = [] } = data;

  // Form fields (use user defaults if provided)
  let username = user.username || "";
  let name = user.name || "";
  let dateOfBirth = user.dob || "";
  let bio = user.bio || "";
  let avatar = user.avatarUrl || "";
  let password = "";

  let customAvatar = "";
  let showAvatarPicker = false;
  let showDeleteConfirm = false;
  let uploadError = "";
  let message = "";
  let errors = {};
  let deleteErrMsg = "";

  // Simple validation function, returns boolean
  async function validateForm() {
    const newErrors = {};

    if (!username || username.trim().length < 3) {
      newErrors.username = "Username must be at least 3 characters";
    } else if (username !== user.username) {
      // Check username availability via API
      try {
        const response = await fetch(
          `${BASE_URL}/users/availability?username=${encodeURIComponent(username)}`,
          { credentials: "include" }
        );
        if (response.ok) {
          const data = await response.json();
          if (!data.available) {
            newErrors.username = "Username already taken";
          }
        }
      } catch (error) {
        console.error("Error checking username:", error);
      }
    }

    if (!name || name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }

    if (!dateOfBirth) {
      newErrors.dateOfBirth = "Date of birth is required";
    } else {
      const birth = new Date(dateOfBirth);
      const today = new Date();
      let age = today.getFullYear() - birth.getFullYear();
      const m = today.getMonth() - birth.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
      if (isNaN(age) || age < 13) {
        newErrors.dateOfBirth = "You must be at least 13 years old";
      }
    }

    if (password && password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    errors = newErrors;
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    message = "";

    const isValid = await validateForm();
    if (!isValid) {
      message = "Please fix the errors in the form.";
      return;
    }

    const payload = {
      username: username.trim(),
      name: name.trim(),
      dateOfBirth,
      bio: bio.trim()
    };

    // Handle avatar changes
    if (avatar && avatar !== user.avatarUrl) {
      // Check if it's a predefined avatar (from defaultAvatars array)
      const selectedAvatar = defaultAvatars.find((a) => a.url === avatar);

      if (selectedAvatar) {
        // For predefined avatars, send the image ID
        payload.avatarImageId = selectedAvatar.id;
        console.log("Sending predefined avatar ID:", selectedAvatar.id);
      } else {
        // For custom URLs or uploaded files, send the URL
        payload.avatarUrl = avatar;
        console.log("Sending custom avatar URL:", avatar);
      }
    }

    if (password) payload.password = password;

    try {
      const response = await fetch(`${BASE_URL}/users/${user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const updatedUser = await response.json();
        message = "Profile updated successfully!";

        // Invalidate all data to refresh user info across the app
        await invalidateAll();

        // Redirect to user's profile after a short delay
        setTimeout(() => {
          goto(`/profile/${updatedUser.id}`).catch(() => {});
        }, 1500);
      } else {
        const error = await response.json();
        message = error.message || "Failed to update profile";
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      message = "Failed to update profile. Please try again.";
    }
  }

  function handleAvatarSelect(url) {
    console.log("Selected avatar URL:", url);
    console.log("Previous avatar:", avatar);

    // Find the avatar object to get its ID
    const selectedAvatar = defaultAvatars.find((a) => a.url === url);
    console.log("Selected avatar object:", selectedAvatar);

    avatar = url;
    customAvatar = "";
    showAvatarPicker = false;
    uploadError = "";
  }

  function handleCustomAvatarSubmit() {
    if (customAvatar && customAvatar.trim()) {
      const trimmedUrl = customAvatar.trim();
      console.log("Setting custom avatar URL:", trimmedUrl);
      avatar = trimmedUrl;
      customAvatar = "";
      showAvatarPicker = false;
      uploadError = "";
    } else {
      uploadError = "Please enter a valid image URL";
    }
  }

  async function handleFileUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      uploadError = "File size must be less than 5MB";
      return;
    }
    if (!file.type.startsWith("image/")) {
      uploadError = "Please upload an image file";
      return;
    }

    uploadError = "";

    try {
      // Create FormData and append the file
      const formData = new FormData();
      formData.append("avatar", file);

      console.log("Uploading avatar file:", file.name);

      // Upload to backend
      const response = await fetch(`${BASE_URL}/users/${user.id}/avatar`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      if (response.ok) {
        const data = await response.json();
        console.log("Avatar uploaded successfully:", data.avatarUrl);
        avatar = data.avatarUrl;
        customAvatar = "";
        showAvatarPicker = false;
        uploadError = "";

        // Show success message
        message = "Avatar uploaded successfully!";
        setTimeout(() => {
          message = "";
        }, 3000);
      } else {
        const error = await response.json();
        uploadError = error.message || "Failed to upload avatar";
        console.error("Avatar upload failed:", error);
      }
    } catch (error) {
      console.error("Error uploading avatar:", error);
      uploadError = "Failed to upload avatar. Please try again.";
    }
  }

  async function handleDelete() {
    try {
      const response = await fetch(`${BASE_URL}/users/${user.id}/me`, {
        method: "DELETE",
        credentials: "include"
      });

      if (response.ok) {
        // Redirect to login or home page
        showDeleteConfirm = false;
        const LOGOUT_URL = `${BASE_URL}/logout`;
        const resp = await fetch(LOGOUT_URL, {
          method: "POST",
          credentials: "include"
        });
        window.location.reload();
        goto("/login");
      } else {
        const error = await response.json();
        deleteErrMsg = error.message || "Failed to delete account";
      }
    } catch (error) {
      console.error("Error deleting account:", error);
      deleteErrMsg = "Failed to delete account. Please try again.";
    }
  }

  function handleBack() {
    goto(`/profile/${user.id}`).catch(() => {});
  }
</script>

<div class="edit-page">
  <div class="card">
    <button class="back" type="button" on:click={handleBack} aria-label="Back">
      <!-- simple left arrow -->
      <svg viewBox="0 0 24 24" class="icon" aria-hidden
        ><path
          d="M15 18l-6-6 6-6"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          fill="none"
        /></svg
      >
      Back to Profile
    </button>

    <header class="card-header">
      <h1 class="title">Edit Profile</h1>
      <p class="subtitle">Update your account information and preferences</p>
    </header>

    <form class="card-body" on:submit|preventDefault={handleSubmit} novalidate>
      <!-- Avatar -->
      <section class="avatar-section">
        <div class="avatar-preview">
          {#if avatar}
            <img
              src={avatar.startsWith("http://") ||
              avatar.startsWith("https://") ||
              avatar.startsWith("data:")
                ? avatar
                : `${IMAGES_URL}${avatar}`}
              alt="avatar"
              on:error={(e) => {
                console.error("Avatar load error:", avatar);
                e.target.style.display = "none";
              }}
            />
          {:else}
            <div class="avatar-fallback">{name ? name.charAt(0).toUpperCase() : "U"}</div>
          {/if}
        </div>

        <div class="avatar-controls">
          <button type="button" class="btn" on:click={() => (showAvatarPicker = !showAvatarPicker)}>
            <!-- camera icon -->
            <svg viewBox="0 0 24 24" class="icon" aria-hidden
              ><path
                d="M3 7h3l2-2h6l2 2h3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"
                stroke="currentColor"
                stroke-width="1.2"
                stroke-linecap="round"
                stroke-linejoin="round"
                fill="none"
              /></svg
            >
            Change Avatar
          </button>

          {#if showAvatarPicker}
            <div class="avatar-picker" role="region" aria-label="Avatar picker">
              <h4 class="picker-title">Choose an Avatar</h4>

              <div class="avatar-grid">
                {#each defaultAvatars as avatarObj}
                  {@const avatarUrl = `${IMAGES_URL}${avatarObj.url}`}
                  {@const isSelected = avatar === avatarObj.url}
                  <button
                    type="button"
                    class:selected={isSelected}
                    class="avatar-option"
                    on:click={() => handleAvatarSelect(avatarObj.url)}
                    aria-label="Select default avatar"
                    aria-pressed={isSelected}
                  >
                    <img src={avatarUrl} alt="Default avatar option" />
                    {#if isSelected}
                      <span class="selected-dot" aria-hidden="true">
                        <svg viewBox="0 0 24 24" class="check-icon">
                          <path
                            d="M5 13l4 4L19 7"
                            stroke="white"
                            stroke-width="3"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            fill="none"
                          />
                        </svg>
                      </span>
                    {/if}
                  </button>
                {/each}
              </div>

              <div class="custom-url">
                <p class="label">Or use a custom URL</p>
                <div class="row">
                  <input
                    class="input"
                    type="url"
                    placeholder="https://example.com/avatar.jpg"
                    bind:value={customAvatar}
                    aria-label="Custom avatar URL"
                  />
                  <button
                    type="button"
                    class="btn btn-small"
                    on:click={handleCustomAvatarSubmit}
                    disabled={!customAvatar || !customAvatar.trim()}
                  >
                    Use
                  </button>
                </div>

                <div class="or">— or —</div>

                <p class="label">Upload your own image</p>
                <div class="row file-row">
                  <input
                    class="file-input"
                    type="file"
                    accept="image/*"
                    on:change={handleFileUpload}
                    aria-label="Upload avatar file"
                  />
                </div>

                {#if uploadError}
                  <div class="error">{uploadError}</div>
                {/if}
              </div>
            </div>
          {/if}
        </div>
      </section>

      <!-- Username -->
      <div class="field">
        <label class="label" for="username">Username</label>
        <input
          id="username"
          class="input {errors.username ? 'input-error' : ''}"
          type="text"
          bind:value={username}
        />
        {#if errors.username}
          <div class="error">{errors.username}</div>
        {/if}
      </div>

      <!-- Name -->
      <div class="field">
        <label class="label" for="name">Full Name</label>
        <input
          id="name"
          class="input {errors.name ? 'input-error' : ''}"
          type="text"
          bind:value={name}
        />
        {#if errors.name}
          <div class="error">{errors.name}</div>
        {/if}
      </div>

      <!-- Date of birth -->
      <div class="field">
        <label class="label" for="dob">Date of Birth</label>
        <input
          id="dob"
          class="input {errors.dateOfBirth ? 'input-error' : ''}"
          type="date"
          bind:value={dateOfBirth}
        />
        {#if errors.dateOfBirth}
          <div class="error">{errors.dateOfBirth}</div>
        {/if}
      </div>

      <!-- Bio -->
      <div class="field">
        <label class="label" for="bio">Bio</label>
        <textarea
          id="bio"
          class="textarea"
          rows="4"
          maxlength="500"
          bind:value={bio}
          placeholder="Tell us about yourself..."
        ></textarea>
        <div class="note">{bio.length}/500</div>
      </div>

      <!-- Password -->
      <div class="field">
        <label class="label" for="password">New Password (optional)</label>
        <input
          id="password"
          class="input {errors.password ? 'input-error' : ''}"
          type="password"
          bind:value={password}
          placeholder="Leave blank to keep current password"
        />
        {#if errors.password}
          <div class="error">{errors.password}</div>
        {/if}
        <div class="small">Only fill this out if you want to change your password</div>
      </div>

      {#if message}
        <div
          class="message {message.includes('successfully') ? 'message-success' : 'message-error'}"
        >
          {message}
        </div>
      {/if}

      <div class="actions">
        <button type="submit" class="btn btn-primary">Save Changes</button>
        <button type="button" class="btn btn-outline" on:click={handleBack}>Cancel</button>
      </div>
    </form>

    <section class="danger">
      <h3>Danger Zone</h3>
      <p class="small">
        Once you delete your account, there is no going back. All your articles, comments, and data
        will be permanently deleted.
      </p>
      <div class="danger-actions">
        <button class="btn btn-destruct" on:click={() => (showDeleteConfirm = true)}>
          <!-- trash icon -->
          <svg viewBox="0 0 24 24" class="icon" aria-hidden
            ><path
              d="M3 6h18M8 6v12a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V6M10 6V4h4v2"
              stroke="currentColor"
              stroke-width="1.3"
              stroke-linecap="round"
              stroke-linejoin="round"
              fill="none"
            /></svg
          >
          Delete Account
        </button>
      </div>
    </section>
  </div>

  {#if showDeleteConfirm}
    <div class="modal" role="dialog" aria-modal="true">
      <div class="modal-inner">
        <h4>Are you absolutely sure?</h4>
        <p>
          This action cannot be undone. This will permanently delete your account, all your articles
          ({user.articleCount || 0}), and all your comments. You will be logged out immediately.
        </p>
        {#if deleteErrMsg}
          <div class="err-msg">{deleteErrMsg}</div>
        {/if}
        <div class="modal-actions">
          <button class="btn" on:click={() => (showDeleteConfirm = false)}>Cancel</button>
          <button class="btn btn-destruct" on:click={handleDelete}>Yes, delete my account</button>
        </div>
      </div>
    </div>
  {/if}
</div>

<style>
  :global(:root) {
    /* --primary: #2563eb; */
    --danger: #dc2626;
    --muted: #f3f4f6;
    --fg: #0f172a;
  }

  .edit-page {
    min-height: 100vh;
    padding: 2rem 1rem;
    background: #f8fafc;
    display: flex;
    justify-content: center;
    box-sizing: border-box;
    font-family:
      system-ui,
      -apple-system,
      "Segoe UI",
      Roboto,
      "Helvetica Neue",
      Arial;
    color: var(--fg);
  }

  .card {
    width: 100%;
    max-width: 820px;
    background: #fff;
    border-radius: 12px;
    box-shadow: 0 6px 20px rgba(2, 6, 23, 0.06);
    padding: 1rem;
    box-sizing: border-box;
  }

  .back {
    background: transparent;
    border: none;
    color: #374151;
    font-size: 14px;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    margin-bottom: 8px;
  }
  .back .icon {
    width: 18px;
    height: 18px;
  }

  .card-header {
    padding: 12px 8px;
    border-bottom: 1px solid #f1f5f9;
    margin-bottom: 8px;
  }
  .title {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
  }
  .subtitle {
    margin: 6px 0 0;
    color: #6b7280;
    font-size: 14px;
  }

  .card-body {
    padding: 12px 8px;
    display: block;
  }

  /* Avatar */
  .avatar-section {
    display: flex;
    gap: 16px;
    align-items: center;
    padding-bottom: 10px;
    border-bottom: 1px dashed #f1f5f9;
    margin-bottom: 16px;
    flex-wrap: wrap;
  }
  .avatar-preview {
    width: 96px;
    height: 96px;
    border-radius: 9999px;
    background: #eef2ff;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    border: 2px solid transparent;
    flex-shrink: 0;
  }
  .avatar-preview img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .avatar-fallback {
    font-size: 32px;
    color: #1e293b;
    font-weight: 600;
  }

  .avatar-controls {
    flex: 1;
    min-width: 220px;
  }
  .btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    border-radius: 8px;
    border: 1px solid #e6edf3;
    background: #fff;
    color: var(--fg);
    cursor: pointer;
    font-size: 14px;
  }
  .btn:hover {
    box-shadow: 0 6px 18px rgba(2, 6, 23, 0.06);
  }
  .btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .btn .icon {
    width: 16px;
    height: 16px;
  }
  .btn-small {
    padding: 6px 10px;
    font-size: 13px;
  }

  .avatar-picker {
    margin-top: 12px;
    padding: 14px;
    background: var(--muted);
    border-radius: 8px;
  }
  .picker-title {
    margin: 0 0 12px 0;
    font-size: 14px;
    font-weight: 600;
    color: #374151;
  }
  .avatar-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
    margin-bottom: 14px;
  }
  .avatar-option {
    border: none;
    padding: 0;
    background: transparent;
    border-radius: 8px;
    overflow: hidden;
    cursor: pointer;
    position: relative;
  }
  .avatar-option img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    border-radius: 8px;
    transition: transform 0.12s ease;
  }
  .avatar-option:hover img {
    transform: scale(1.03);
  }
  .avatar-option.selected img {
    box-shadow:
      0 0 0 4px rgba(59, 130, 246, 0.15),
      0 6px 18px rgba(16, 24, 40, 0.06);
  }
  .selected-dot {
    position: absolute;
    top: -6px;
    right: -6px;
    width: 24px;
    height: 24px;
    background: var(--primary);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2px solid white;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
  .check-icon {
    width: 14px;
    height: 14px;
    fill: white;
  }

  .custom-url .label {
    display: block;
    margin-bottom: 6px;
    font-size: 13px;
    color: #374151;
  }
  .row {
    display: flex;
    gap: 8px;
    align-items: center;
  }
  .input {
    flex: 1;
    box-sizing: border-box;
    padding: 10px 12px;
    border-radius: 8px;
    border: 1px solid #e6edf3;
    background: #fff;
    font-size: 14px;
    outline: none;
  }
  .input:focus {
    border-color: rgba(37, 99, 235, 0.8);
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.06);
  }
  .file-input {
    padding: 6px 0;
  }

  .or {
    margin: 10px 0;
    text-align: center;
    color: #6b7280;
    font-size: 13px;
  }

  .field {
    margin-bottom: 14px;
  }
  .label {
    display: block;
    margin-bottom: 6px;
    font-size: 13px;
    color: #374151;
  }
  .textarea {
    width: 100%;
    min-height: 96px;
    resize: vertical;
    padding: 10px 12px;
    border-radius: 8px;
    border: 1px solid #e6edf3;
    box-sizing: border-box;
    outline: none;
  }
  .note {
    font-size: 12px;
    color: #6b7280;
    margin-top: 6px;
    text-align: right;
  }
  .small {
    font-size: 12px;
    color: #6b7280;
    margin-top: 6px;
  }

  .input-error {
    border-color: #fca5a5;
  }

  .error {
    color: var(--danger);
    font-size: 13px;
    margin-top: 6px;
  }

  .message {
    margin: 10px 0;
    padding: 10px 12px;
    border-radius: 6px;
    font-size: 14px;
  }
  .message-success {
    background: #d1fae5;
    color: #065f46;
    border: 1px solid #6ee7b7;
  }
  .message-error {
    background: #fee2e2;
    color: #991b1b;
    border: 1px solid #fca5a5;
  }
  .err-msg {
    font-size: small;
    color: #991b1b;
    margin: 0.5rem 0;
    text-align: right;
  }

  .actions {
    display: flex;
    gap: 10px;
    margin-top: 8px;
  }
  .btn-primary {
    background: var(--primary);
    color: #fff;
    border-color: var(--primary);
  }
  .btn-outline {
    background: transparent;
    border-color: #e6edf3;
  }
  .btn-destruct {
    background: var(--danger);
    color: white;
    border-color: var(--danger);
  }

  .danger {
    margin-top: 18px;
    padding-top: 18px;
    border-top: 1px dashed rgba(220, 38, 38, 0.12);
  }
  .danger h3 {
    margin: 0 0 6px 0;
    color: var(--danger);
    font-size: 16px;
  }
  .danger-actions {
    margin-top: 10px;
  }

  /* Modal */
  .modal {
    position: fixed;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(2, 6, 23, 0.5);
    z-index: 9999;
    padding: 18px;
  }
  .modal-inner {
    background: #fff;
    border-radius: 10px;
    padding: 20px;
    max-width: 560px;
    width: 100%;
    box-shadow: 0 8px 40px rgba(2, 6, 23, 0.2);
  }
  .modal-actions {
    display: flex;
    gap: 10px;
    justify-content: flex-end;
    margin-top: 12px;
  }

  /* Responsive */
  @media (max-width: 640px) {
    .avatar-section {
      flex-direction: column;
      align-items: flex-start;
    }
    .avatar-grid {
      grid-template-columns: repeat(3, 1fr);
    }
    .actions {
      flex-direction: column;
    }
  }
</style>
