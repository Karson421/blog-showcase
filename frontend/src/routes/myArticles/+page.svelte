<script>
  import { onMount } from "svelte";
  import { writable } from "svelte/store";
  import { PUBLIC_IMAGES_URL } from "$env/static/public";
  import { PUBLIC_API_BASE_URL } from "$env/static/public";
  import AlertWindow from "../../lib/components/utils/alertWindow.svelte";
  import DeleteConfirmWindow from "../../lib/components/utils/DeleteConfirmWindow.svelte";
  import { displayLogin } from "../../lib/store/userStore";
  import { logedIn } from "../../lib/store/userStore";
  import { iconName } from "../../lib/store/userStore";
  let user = writable(null);
  // Initially set to null
  let user_id = null;
  $: if ($user) {
    //// When user data updates, user_id will automatically update
    user_id = $user.id;
  }

  let articles = [];
  let showDeleteWindow = false;
  let showErrorWindow = false;
  let confirmMessage = "Are you sure you want to delete this article?";
  let errorWindowMessage = "";
  let articleToDelete = null;

  // Add sorting and filtering functionality
  let searchQuery = "";
  let filterBy = "title";
  let sortBy = "date_time";
  let order = "DESC";
  let exactDate = "";

  /** Get user information */
  async function fetchUser() {
    try {
      const res = await fetch(`${PUBLIC_API_BASE_URL}/users`, {
        method: "GET",
        credentials: "include"
      });
      if (res.ok) {
        const userData = await res.json();
        user.set(userData);
        user_id = userData.id;
        return userData;
      } else {
        displayLogin.set(true);
      }
    } catch {
      errorWindowMessage = "Error fetching user.";
      showErrorWindow = true;
    }
    return null;
  }

  /** Get articles by user ID */
  async function fetchMyArticles() {
    if (!user_id) return;

    const queryParams = new URLSearchParams({
      userId: user_id,
      search: searchQuery,
      filterBy,
      sortBy,
      order,
      ...(filterBy === "date_time" && exactDate ? { exactDate } : {})
    });

    let apiURL = `${PUBLIC_API_BASE_URL}/articles?${queryParams}`;

    try {
      const response = await fetch(apiURL);
      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }
      const data = await response.json();
      articles = [...data];
    } catch {
      errorWindowMessage = "Error fetching articles.";
      showErrorWindow = true;
    }
  }

  function handleSearch() {
    if (filterBy === "date_time" && exactDate) {
      let formattedDate = new Date(exactDate).toISOString().split("T")[0];
      exactDate = formattedDate;
    }
    searchQuery = searchQuery.replace(/[""„‟❝❞＂]/g, '"').trim();
    fetchMyArticles();
  }

  function handleFilterChange(event) {
    filterBy = event.target.value;
    if (filterBy !== "date_time") {
      exactDate = "";
    }
    fetchMyArticles();
  }

  function handleSort(event) {
    sortBy = event.target.value;
    fetchMyArticles();
  }

  function toggleOrder() {
    order = order === "ASC" ? "DESC" : "ASC";
    fetchMyArticles();
  }

  function getImageUrl(article) {
    const image = article.image_path || article.image_url;
    if (!image) return "";
    return `${PUBLIC_IMAGES_URL}/${image.split("/").pop()}`;
  }

  /** Delete article */
  function confirmDeleteArticle(id) {
    articleToDelete = id;
    showDeleteWindow = true;
  }

  async function deleteArticle(id) {
    if (!articleToDelete) {
      return;
    }
    try {
      const response = await fetch(`${PUBLIC_API_BASE_URL}/articles/${articleToDelete}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        // Pass userId here
        body: JSON.stringify({ userId: user_id })
      });

      if (response.ok) {
        articles = articles.filter((article) => article.id !== articleToDelete);
      } else {
        errorWindowMessage = "Failed to delete article.";
        showErrorWindow = true;
      }
    } catch {
      errorWindowMessage = "Error deleting article.";
      showErrorWindow = true;
    } finally {
      showDeleteWindow = false;
      articleToDelete = null;
    }
  }

  function cancelDelete() {
    showDeleteWindow = false;
    articleToDelete = null;
  }

  function handleErrorConfirm() {
    showErrorWindow = false;
  }

  // Fetch user information first, then get articles when the component loads
  onMount(async () => {
    const currentUser = await fetchUser();
    if (currentUser) fetchMyArticles();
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
      console.error("Failed to retrieve user avatar:", error);
    }
  });
</script>

<svelte:head>
  <title>My Articles</title>
</svelte:head>

<main class="library-shell">
  <header class="library-heading">
    <p class="eyebrow">PINKBOOK JOURNAL <span>·</span> YOUR SPACE</p>
    <h1>Your stories</h1>
    <p>Manage the ideas you have shared with the community.</p>
  </header>

<div class="search-container">
  <div class="search-wrapper">
    <div class="search-bar">
      <div class="sort-container">
        <select aria-label="Sort stories by" bind:value={sortBy} on:change={handleSort}>
          <option value="date_time">Date</option>
          <option value="title">Title</option>
        </select>

        <button type="button" aria-label={order === "DESC" ? "Sort descending" : "Sort ascending"} on:click={toggleOrder} class="order-button">
          {order === "DESC" ? "⬇" : "⬆"}
        </button>
      </div>

      {#if filterBy === "date_time"}
        <span class="date-label">Select date:</span>
        <input aria-label="Filter by date" type="date" bind:value={exactDate} on:change={handleSearch} />
      {:else}
        <input
          aria-label="Search your stories"
          type="text" 
          bind:value={searchQuery} 
          placeholder="Search your stories"
          class="search-input"
        />
      {/if}

      <select aria-label="Search field" bind:value={filterBy} on:change={handleFilterChange}>
        <option value="title">Title</option>
        <option value="date_time">Date</option>
      </select>

      <button type="button" on:click={handleSearch}>Search</button>
    </div>
  </div>
</div>

{#if articles.length > 0}
  <div class="articles">
    {#each articles as article}
      {#if !article.image_url}
        <div class="article">
          <a href={`/articles/${article.id}`}>
            <div class="article-content">
              <h2>{article.title}</h2>
              <div class="article-meta">
                <div>Published on: {article.date_time}</div>
              </div>
              <div class="articleWithoutImg">{@html article.content}</div>
            </div>
          </a>
          <div class="button-container">
            <button class="delete-button" on:click={() => confirmDeleteArticle(article.id)}>
              Delete
            </button>
          </div>
        </div>
      {:else}
        <div class="article">
          <a href={`/articles/${article.id}`}>
            <div class="article-content">
              <img src={getImageUrl(article)} alt="" loading="lazy" />
              <h2>{article.title}</h2>
              <div class="article-meta">
                <div>Published on: {article.date_time}</div>
              </div>
              <div class="article-preview">{@html article.content}</div>
            </div>
          </a>
          <div class="button-container">
            <button class="delete-button" on:click={() => confirmDeleteArticle(article.id)}>
              Delete
            </button>
          </div>
        </div>
      {/if}
    {/each}
  </div>
{:else if $logedIn}
  <p class="no-articles">No articles found.</p>
{:else}
  <p class="no-articles">Please log in to view your articles.</p>
{/if}

</main>

{#if showDeleteWindow}
  <DeleteConfirmWindow
    message={confirmMessage}
    on:confirm={deleteArticle}
    on:cancel={cancelDelete}
  />
{/if}

{#if showErrorWindow}
  <AlertWindow message={errorWindowMessage} on:confirm={handleErrorConfirm} />
{/if}

<style>
  .library-shell { box-sizing: border-box; width: 100%; max-width: 1200px; margin: 0 auto; padding: 42px 32px 80px; }
  .library-heading { margin: 0 0 26px; }
  .eyebrow { margin: 0 0 10px; color: #8b6d5f; font-size: .68rem; font-weight: 700; letter-spacing: .16em; }
  .eyebrow span { padding: 0 6px; color: #d18a75; }
  .library-heading h1 { margin: 0 0 8px; color: #202b34; font-family: Georgia, "Times New Roman", serif; font-size: clamp(2.2rem, 5vw, 3.2rem); font-weight: 400; letter-spacing: -.045em; }
  .library-heading > p:last-child { margin: 0; color: #687378; font-size: .9rem; }
  .search-container { margin-bottom: 22px; }
  .search-wrapper { width: 100%; }
  .search-bar { display: grid; grid-template-columns: auto minmax(170px, 1fr) auto auto; align-items: center; gap: 10px; padding: 12px; border: 1px solid #e8e2d9; border-radius: 6px; background: #fff; }
  .sort-container { display: flex; align-items: center; gap: 8px; }
  .search-bar input, .search-bar select { box-sizing: border-box; min-width: 0; height: 40px; padding: 0 12px; border: 1px solid #e1ddd5; border-radius: 4px; background: #fff; color: #465359; font: inherit; font-size: .82rem; }
  .search-bar input:focus, .search-bar select:focus { outline: none; border-color: #ba7963; box-shadow: 0 0 0 3px rgba(186, 121, 99, .1); }
  .search-bar .search-input { width: 100%; }
  .search-bar button { height: 40px; padding: 0 17px; border: 0; border-radius: 4px; background: #283b43; color: white; font: inherit; font-size: .82rem; cursor: pointer; }
  .search-bar button:hover { background: #38545d; }
  .search-bar .order-button { width: 40px; padding: 0; background: #f2eee8; color: #45545a; font-size: 1rem; }
  .date-label { color: #697579; font-size: .78rem; white-space: nowrap; }
  .articles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }
  .article { display: flex; min-width: 0; flex-direction: column; overflow: hidden; border: 1px solid #e9e5dd; border-radius: 6px; background: white; transition: transform .2s ease, box-shadow .2s ease; }
  .article:hover { transform: translateY(-3px); box-shadow: 0 10px 24px rgba(52, 44, 34, .09); }
  .article > a { display: block; flex: 1; color: inherit; text-decoration: none; }
  .article img { display: block; width: 100%; aspect-ratio: 1.7; object-fit: cover; background: #eee9e0; }
  .article-content { padding: 18px; }
  .article-content:has(> img) { padding: 0 0 18px; }
  .article-content:has(> img) h2, .article-content:has(> img) .article-meta, .article-content:has(> img) .article-preview { margin-right: 18px; margin-left: 18px; }
  .article h2 { display: -webkit-box; overflow: hidden; margin: 0 0 9px; color: #26353b; font-family: Georgia, "Times New Roman", serif; font-size: 1.25rem; font-weight: 400; letter-spacing: -.02em; line-height: 1.25; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
  .article-meta { margin: 0 0 12px; color: #89918f; font-size: .72rem; }
  .article-preview, .articleWithoutImg { display: -webkit-box; overflow: hidden; color: #667276; font-size: .84rem; line-height: 1.6; -webkit-box-orient: vertical; -webkit-line-clamp: 3; }
  .articleWithoutImg { padding: 0; margin: 0; }
  .article-preview :global(p), .articleWithoutImg :global(p) { margin: 0 0 6px; }
  .button-container { display: flex; justify-content: flex-end; padding: 0 18px 16px; }
  .delete-button { padding: 8px 13px; border: 1px solid #eadbd3; border-radius: 4px; background: #fff9f5; color: #985d4d; font: inherit; font-size: .75rem; cursor: pointer; }
  .delete-button:hover { background: #f6e6df; }
  .no-articles { max-width: 560px; margin: 36px auto; padding: 28px; border: 1px solid #e9e5dd; background: #fff; color: #687378; text-align: center; }
  @media (max-width: 900px) { .articles { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (max-width: 600px) {
    .library-shell { padding: 28px 16px 64px; }
    .library-heading { margin-bottom: 20px; }
    .search-bar { grid-template-columns: 1fr auto; gap: 8px; }
    .sort-container { grid-column: 1 / -1; }
    .search-bar .search-input { grid-column: 1 / -1; }
    .search-bar select { width: 100%; }
    .search-bar button:not(.order-button) { justify-self: end; }
    .articles { grid-template-columns: 1fr; gap: 14px; }
    .article img { aspect-ratio: 1.8; }
    .article-content { padding: 16px; }
    .article-content:has(> img) h2, .article-content:has(> img) .article-meta, .article-content:has(> img) .article-preview { margin-right: 16px; margin-left: 16px; }
  }
</style>
