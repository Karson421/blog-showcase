<script>
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { PUBLIC_API_BASE_URL } from "$env/static/public";
  import AlertWindow from "../../../lib/components/utils/alertWindow.svelte";
  import DeleteConfirmWindow from "../../../lib/components/utils/DeleteConfirmWindow.svelte";
  import { writable } from "svelte/store";
  import UserLogin from "../../../lib/components/userComponents/UserLogin.svelte";
  import { displayLogin } from "../../../lib/store/userStore";
  import { logedIn } from "../../../lib/store/userStore";
  import { iconName } from "../../../lib/store/userStore";

  let title = "";
  let content = "";
  let image = null;
  let previewUrl = ""; // 新增: 用于存储预览URL
  let showWindow = false;
  let windowMessage = "";
  let showErrorWindow = false;
  let errorWindowMessage = "";
  let showDeleteImageWindow = false;
  let deleteImageMessage = "Are you sure you want to delete this image?";
  let publishing = false;

  let imageToDelete = null;
  // Store user information
  let user = writable(null); // ✅ 存储用户信息

  //Get current user
  async function fetchUser() {
    try {
      const res = await fetch(`${PUBLIC_API_BASE_URL}/users`, {
        method: "GET",
        credentials: "include"
      });

      if (res.ok) {
        const userData = await res.json();
        // Store user information
        user.set(userData);
        console.log(" Fetched user:", userData);
      } else if (res.status === 401) {
        console.error(" User is not logged in. Redirecting...");
        displayLogin.set(true);
      }
    } catch (error) {
      errorWindowMessage = "Error fetching user.";
      showErrorWindow = true;
    }
  }

  onMount(() => {
    fetchUser();
    // 清理预览URL
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  });

  onMount(async () => {
    try {
      const response = await fetch(`${PUBLIC_API_BASE_URL}/auth/check`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include"
      });
      if (response.ok) {
        const response = await fetch(`${PUBLIC_API_BASE_URL}/users/icon`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json"
          },
          credentials: "include"
        });
        if (!response.ok) {
          throw new Error(" Failed to retrieve user avatar");
        } else {
          const data = await response.json();
          iconName.set(data);
          console.log("get img successful:", data);
          logedIn.set(true);
        }
      }
    } catch (error) {
      console.error("Failed to fetch user avatar:", error);
    }
  });

  //Submit article
  async function handleSubmit() {
    if (publishing) return;
    if (!title.trim() || !content.trim()) {
      errorWindowMessage = "Title and content are required.";
      showErrorWindow = true;
      return;
    }

    let currentUser;
    //Get user
    user.subscribe((value) => (currentUser = value))();

    if (!currentUser) {
      displayLogin.set(true);
      return;
    }

    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("content", content);
    if (image) formData.append("image", image);

    try {
      publishing = true;
      const response = await fetch(`${PUBLIC_API_BASE_URL}/articles/new`, {
        method: "POST",
        body: formData,
        credentials: "include"
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Could not publish this article.");
      }
      windowMessage = "Article created successfully!";
      showWindow = true;
    } catch (error) {
      errorWindowMessage = error instanceof Error ? error.message : "Could not publish this article.";
      showErrorWindow = true;
    } finally {
      publishing = false;
    }
  }

  function handleConfirm() {
    showWindow = false;
    goto("/");
  }

  function handleErrorSubmit() {
    showErrorWindow = false;
  }

  function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        errorWindowMessage = "Choose an image file to continue.";
        showErrorWindow = true;
        e.target.value = "";
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        errorWindowMessage = "Choose an image smaller than 5 MB.";
        showErrorWindow = true;
        e.target.value = "";
        return;
      }
      // 清理已存在的预览URL
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      image = file;
      previewUrl = URL.createObjectURL(file);
    }
  }

  function clearImageSelection() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    image = null;
    previewUrl = "";
    document.getElementById("image").value = "";
    showDeleteImageWindow = false;
  }

  function confirmDeleteImage() {
    showDeleteImageWindow = true;
  }

  function deleteImage() {
    clearImageSelection();
    showDeleteImageWindow = false;
  }

  function cancelDeleteImage() {
    showDeleteImageWindow = false;
    imageToDelete = null;
  }

  function formatFileName(name) {
    if (name.length > 20) {
      return name.substring(0, 20) + "...";
    }
    return name;
  }

  function handleDeleteImage() {
    clearImageSelection();
    showDeleteImageWindow = false;
  }
</script>

{#if $logedIn}
  <div class="article-form">
    <div class="form-heading">
      <p class="eyebrow">PINKBOOK JOURNAL <span>·</span> NEW STORY</p>
      <h1>Put a thought into words.</h1>
      <p>Share a small discovery, a useful idea, or something you have been thinking about.</p>
    </div>

    <!-- Article Title -->
    <label for="title">Story title</label>
    <input type="text" id="title" bind:value={title} maxlength="120" placeholder="Give your story a thoughtful title" required />
    <span class="field-note">{title.length}/120 characters</span>

    <!-- Local editor, with no external API key or service required. -->
    <label for="content">Your story</label>
    <textarea
      id="content"
      class="article-content"
      bind:value={content}
      placeholder="Start with the detail that stayed with you…"
      rows="12"
      maxlength="10000"
      required
    ></textarea>
    <span class="field-note">A short, clear story is always welcome.</span>

    <div class="file-input-container">
      <label for="image" class="file-input-label">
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
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
        <span>{image ? "Choose a different cover image" : "Add a cover image (optional, up to 5 MB)"}</span>
      </label>
      <input
        type="file"
        id="image"
        accept="image/*"
        on:change={handleFileSelect}
        class="hidden-input"
      />

      <!-- Preview Section -->
      {#if previewUrl}
        <div class="preview-container">
          <div class="preview-header">
            <h3>Image Preview:</h3>
            <button class="delete-image-button" on:click={confirmDeleteImage}> Delete </button>
          </div>
          <div class="image-preview">
            <img src={previewUrl} alt="Preview" />
          </div>
        </div>
      {/if}
    </div>
    <!-- Submit Button -->
    <button class="publish-button" on:click={handleSubmit} disabled={publishing}>
      {publishing ? "Publishing…" : "Publish story"}
    </button>
  </div>
{:else}
    <div class="login-prompt">
      <p class="eyebrow">PINKBOOK JOURNAL</p>
      <h1>Join the conversation.</h1>
      <p>Sign in to share a story with the community.</p>
      <button class="publish-button" on:click={() => displayLogin.set(true)}>Sign in to write</button>
    </div>
{/if}

{#if showWindow}
  <AlertWindow message={windowMessage} on:confirm={handleConfirm} />
{/if}

{#if showErrorWindow}
  <AlertWindow message={errorWindowMessage} on:confirm={handleErrorSubmit} />
{/if}

{#if showDeleteImageWindow}
  <DeleteConfirmWindow
    message={deleteImageMessage}
    on:confirm={handleDeleteImage}
    on:cancel={cancelDeleteImage}
  />
{/if}

{#if $displayLogin}
  <UserLogin />
{/if}

<style>
  .article-form {
    max-width: 820px;
    margin: 42px auto 72px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    background: white;
    padding: clamp(24px, 5vw, 54px);
    border: 1px solid #e9e5dd;
    border-radius: 6px;
    box-shadow: 0 12px 34px rgba(52, 44, 34, 0.05);
    position: relative;
    z-index: 20;
  }

  :global(body) { background: #f8f7f4; }

  .form-heading { margin-bottom: 18px; }
  .form-heading .eyebrow, .login-prompt .eyebrow { margin: 0 0 12px; color: #8b6d5f; font-size: 0.68rem; font-weight: 700; letter-spacing: 0.16em; text-align: left; }
  .form-heading .eyebrow span { color: #d18a75; padding: 0 6px; }
  .form-heading h1, .login-prompt h1 { margin: 0 0 12px; color: #202b34; font-family: Georgia, "Times New Roman", serif; font-size: clamp(2rem, 5vw, 3.2rem); font-weight: 400; letter-spacing: -0.045em; line-height: 1.08; }
  .form-heading > p:last-child, .login-prompt > p:not(.eyebrow) { max-width: 540px; margin: 0; padding: 0; background: transparent; box-shadow: none; color: #687378; font-size: 0.92rem; line-height: 1.65; text-align: left; }

  label {
    margin-top: 15px;
    color: #35454b;
    font-size: 0.83rem;
    font-weight: 700;
  }

  input[type="text"] {
    box-sizing: border-box;
    padding: 14px 15px;
    border: 1px solid #dedbd4;
    border-radius: 4px;
    font: inherit;
    font-size: 0.94rem;
    width: 100%;
    transition: all 0.2s ease;
  }

  input[type="text"]:focus {
    outline: none;
    border-color: #ba7963;
    box-shadow: 0 0 0 3px rgba(186, 121, 99, 0.12);
  }

  .field-note { color: #89918f; font-size: 0.72rem; }

  .article-content {
    width: 100%;
    box-sizing: border-box;
    min-height: 22rem;
    padding: 16px;
    border: 1px solid #dedbd4;
    border-radius: 4px;
    font: inherit;
    line-height: 1.6;
    resize: vertical;
    color: #35454b;
  }

  .article-content:focus {
    outline: none;
    border-color: #ba7963;
    box-shadow: 0 0 0 3px rgba(186, 121, 99, 0.12);
  }

  input[type="file"] {
    padding: 10px;
    border: 2px dashed #ddd;
    border-radius: 20px;
    font-size: 0.9rem;
    width: 100%;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  input[type="file"]:hover {
    border-color: pink;
    background: rgba(255, 192, 203, 0.05);
  }

  button {
    background: #283b43;
    color: white;
    padding: 12px 24px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 1rem;
    margin-top: 1rem;
    transition: all 0.2s ease;
    box-shadow: 0 5px 14px rgba(31, 47, 54, 0.13);
  }

  button:hover {
    background: #38545d;
    box-shadow: 0 8px 18px rgba(31, 47, 54, 0.18);
  }

  button:active {
    transform: translateY(1px);
  }

  .publish-button { align-self: flex-start; min-width: 174px; margin-top: 18px; font-size: 0.88rem; font-weight: 650; }
  .publish-button:disabled { opacity: 0.68; cursor: wait; }

  .delete-image-button {
    background: #a85646;
    color: white;
    padding: 8px 16px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 1rem;
    transition: all 0.2s ease;
    justify-content: center;
    align-items: center;
    margin: 0;
  }

  .login-prompt { max-width: 640px; margin: 72px auto; padding: clamp(24px, 5vw, 48px); border: 1px solid #e9e5dd; background: #fff; }

  @media (max-width: 768px) {
    .article-form {
      margin: 24px 14px 52px;
      padding: 26px 20px;
    }

    button {
      padding: 10px 20px;
    }
  }

  .file-input-container {
    position: relative;
    margin-top: 1rem;
  }

  .file-input-label {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    min-height: 88px;
    padding: 18px;
    background: #faf8f4;
    border: 1px dashed #d8cfc4;
    border-radius: 4px;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .file-input-label:hover {
    background: #f7f1e9;
    border-color: #ba7963;
  }

  .file-input-label span {
    color: #52636a;
    font-size: 0.84rem;
  }

  input[type="file"] {
    position: absolute;
    width: 0.1px;
    height: 0.1px;
    opacity: 0;
    overflow: hidden;
    z-index: -1;
  }

  .preview-container {
    margin-top: 1rem;
    padding: 1rem;
    border: 1px solid #e9e5dd;
    background: #faf8f4;
    border-radius: 4px;
  }

  .preview-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.8rem;
  }

  #title {
    width: 100%;
  }

  .preview-header h3 {
    font-size: 0.9rem;
    color: #52636a;
    margin: 0;
  }

  .image-preview {
    width: 100%;
    display: flex;
    justify-content: center;
  }

  .image-preview img {
    max-width: 100%;
    max-height: 300px;
    border-radius: 8px;
    object-fit: contain;
  }

  @media (max-width: 768px) {
    .preview-container {
      padding: 0.8rem;
    }

    .preview-header {
      margin-bottom: 0.6rem;
    }

    .image-preview img {
      max-height: 200px;
    }
  }

  @media (max-width: 600px) {
    .article-form { margin: 22px 14px 60px; padding: 24px 19px; }
    .article-content { min-height: 17rem; }
    .publish-button { width: 100%; }
  }
</style>
