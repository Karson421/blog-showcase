<script>
  import { PUBLIC_API_BASE_URL, PUBLIC_IMAGES_URL } from "$env/static/public";
  import { onMount } from "svelte";
  import { iconName, logedIn } from "$lib/store/userStore";

  export let data;

  let articles = data.articles ?? [];
  let searchQuery = "";
  let filterBy = "title";
  let sortBy = "date_time";
  let exactDate = "";
  let order = "DESC";
  let loading = false;
  let loadError = data.initialLoadError
    ? "We couldn't load the stories. Check that the Blog service is running and try again."
    : "";

  const categories = {
    "book1.jpg": "Reading",
    "travel1.jpg": "Places",
    "climate1.jpg": "Climate",
    "paris1.jpg": "Travel",
    "fashion1.jpg": "Design",
    "recipe1.jpg": "Food",
    "workout1.jpg": "Wellbeing",
    "music1.jpg": "Culture",
    "tech1.jpg": "Technology",
    "sports1.jpg": "Movement",
    "architecture-1850689_1920.jpg": "Architecture",
    "woman-7009979_1920.jpg": "Photography"
  };

  $: featuredArticle = articles[0];

  onMount(() => {
    checkLogin();
  });

  async function checkLogin() {
    try {
      const response = await fetch(`${PUBLIC_API_BASE_URL}/auth/check`, {
        credentials: "include"
      });
      if (!response.ok) return;

      const iconResponse = await fetch(`${PUBLIC_API_BASE_URL}/users/icon`, {
        credentials: "include"
      });
      if (iconResponse.ok) {
        iconName.set(await iconResponse.json());
        logedIn.set(true);
      }
    } catch (error) {
      console.error("Unable to restore the local session", error);
    }
  }

  async function fetchArticles() {
    loading = true;
    loadError = "";
    const queryParams = new URLSearchParams({
      search: searchQuery.trim(),
      filterBy,
      sortBy,
      order,
      ...(filterBy === "date_time" && exactDate ? { exactDate } : {})
    });

    try {
      const response = await fetch(`${PUBLIC_API_BASE_URL}/articles?${queryParams}`);
      if (!response.ok) throw new Error("The stories could not be loaded.");
      articles = await response.json();
    } catch (error) {
      loadError = "We couldn't load the stories. Check that the Blog service is running and try again.";
    } finally {
      loading = false;
    }
  }

  function handleSearch() {
    searchQuery = searchQuery.replace(/[“”„‟❝❞＂]/g, '"').trim();
    fetchArticles();
  }

  function handleFilterChange() {
    exactDate = "";
    fetchArticles();
  }

  function toggleOrder() {
    order = order === "ASC" ? "DESC" : "ASC";
    fetchArticles();
  }

  function getExcerpt(content = "") {
    return content
      .replace(/<\/(p|li|h[1-6])>/gi, " ")
      .replace(/<br\s*\/?>/gi, " ")
      .replace(/<[^>]*>/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, " ")
      .trim();
  }

  function getImageUrl(article) {
    const image = article.image_path || article.image_url;
    if (!image) return "";
    return `${PUBLIC_IMAGES_URL}/${image.split("/").pop()}`;
  }

  function formatDate(value) {
    const date = new Date(value.replace(" ", "T") + "Z");
    return new Intl.DateTimeFormat("en-NZ", {
      day: "numeric",
      month: "short",
      year: "numeric"
    }).format(date);
  }
</script>

<svelte:head>
  <title>Pinkbook Journal — stories for everyday life</title>
  <meta
    name="description"
    content="Thoughtful notes on places, culture, wellbeing, and the little things worth noticing."
  />
</svelte:head>

<main class="home-shell">
  <section class="intro" aria-labelledby="home-title">
    <div class="intro-copy">
      <p class="eyebrow">PINKBOOK JOURNAL <span>·</span> A COMMUNITY OF IDEAS</p>
      <h1 id="home-title">A little more room for <em>curiosity.</em></h1>
      <p class="intro-text">
        Notes on places, culture, wellbeing, and the everyday details that make life feel richer.
      </p>
      <a class="text-link" href="#stories">Explore the stories <span aria-hidden="true">↓</span></a>
    </div>
    <div class="intro-art" aria-hidden="true">
      <div class="art-orbit orbit-one"></div>
      <div class="art-orbit orbit-two"></div>
      <div class="art-sun"></div>
      <span class="art-word art-word-one">observe</span>
      <span class="art-word art-word-two">wonder</span>
      <span class="art-caption">small things, considered</span>
    </div>
  </section>

  {#if featuredArticle}
    <a class="featured-story" href={`/articles/${featuredArticle.id}`}>
      {#if getImageUrl(featuredArticle)}
        <img
          class="featured-image"
          src={getImageUrl(featuredArticle)}
          alt=""
          fetchpriority="high"
        />
      {/if}
      <div class="featured-copy">
        <p class="eyebrow">A STORY TO BEGIN WITH</p>
        <h2>{featuredArticle.title}</h2>
        <p class="featured-excerpt">{getExcerpt(featuredArticle.content)}</p>
        <span class="story-meta">{featuredArticle.username} <span>·</span> {formatDate(featuredArticle.date_time)}</span>
        <span class="read-link">Read the story <span aria-hidden="true">↗</span></span>
      </div>
    </a>
  {/if}

  <section class="story-section" id="stories" aria-labelledby="stories-title">
    <div class="section-heading">
      <div>
        <p class="eyebrow">THE LATEST</p>
        <h2 id="stories-title">Stories worth your time</h2>
      </div>
      <span class="story-count">{articles.length} {articles.length === 1 ? "story" : "stories"}</span>
    </div>

    <form class="discovery-bar" on:submit|preventDefault={handleSearch}>
      <label class="search-field">
        <span class="sr-only">Search by title or writer</span>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m16 16 4 4" />
        </svg>
        {#if filterBy === "date_time"}
          <input aria-label="Filter by date" type="date" bind:value={exactDate} on:change={handleSearch} />
        {:else}
          <input
            aria-label="Search stories"
            type="search"
            bind:value={searchQuery}
            placeholder="Find a story or writer"
          />
        {/if}
      </label>
      <label class="select-field">
        <span class="sr-only">Search field</span>
        <select bind:value={filterBy} on:change={handleFilterChange} aria-label="Search field">
          <option value="title">Title</option>
          <option value="username">Writer</option>
          <option value="date_time">Date</option>
        </select>
      </label>
      <label class="select-field sort-field">
        <span class="sr-only">Sort stories by</span>
        <select bind:value={sortBy} on:change={fetchArticles} aria-label="Sort stories by">
          <option value="date_time">Newest</option>
          <option value="title">Title</option>
          <option value="username">Writer</option>
        </select>
      </label>
      <button class="sort-direction" type="button" on:click={toggleOrder} aria-label={order === "DESC" ? "Sort descending" : "Sort ascending"}>
        {order === "DESC" ? "↓" : "↑"}
      </button>
      <button class="search-button" type="submit">Search</button>
    </form>

    {#if loadError}
      <div class="empty-state" role="alert">
        <p>{loadError}</p>
        <button class="text-link" type="button" on:click={fetchArticles}>Try again</button>
      </div>
    {:else if loading}
      <p class="status-message" role="status">Finding stories…</p>
    {:else if articles.length === 0}
      <div class="empty-state">
        <p>No stories match that search yet.</p>
        <button class="text-link" type="button" on:click={() => { searchQuery = ""; exactDate = ""; fetchArticles(); }}>Clear search</button>
      </div>
    {:else}
      <div class="story-grid">
        {#each articles as article, index (article.id)}
          {#if index !== 0 || articles.length === 1}
            <article class="story-card">
              <a href={`/articles/${article.id}`} class="story-card-link">
                <div class="card-image-wrap">
                  {#if getImageUrl(article)}
                    <img
                      src={getImageUrl(article)}
                      alt=""
                      loading="lazy"
                    />
                  {:else}
                    <div class="image-placeholder" aria-hidden="true">P</div>
                  {/if}
                  <span class="category-pill">{categories[article.image_url] ?? "Journal"}</span>
                </div>
                <div class="card-copy">
                  <div class="card-meta"><span>{article.username}</span><span>{formatDate(article.date_time)}</span></div>
                  <h3>{article.title}</h3>
                  <p class="card-excerpt">{getExcerpt(article.content)}</p>
                  <span class="card-read">Read story <span aria-hidden="true">↗</span></span>
                </div>
              </a>
            </article>
          {/if}
        {/each}
      </div>
    {/if}
  </section>

  <footer class="home-footer"><span>Pinkbook Journal</span><span>Made for ideas worth sharing.</span></footer>
</main>

<style>
  :global(body) { background: #f8f7f4; color: #202b34; }
  .home-shell { max-width: 1180px; margin: 0 auto; padding: 44px 32px 36px; }
  .intro { min-height: 272px; display: grid; grid-template-columns: 1.3fr 0.7fr; align-items: center; gap: 40px; margin-bottom: 36px; }
  .intro-copy { max-width: 650px; padding: 20px 0 24px; }
  .eyebrow { margin: 0 0 14px; color: #8b6d5f; font-size: 0.7rem; font-weight: 700; letter-spacing: 0.16em; }
  .eyebrow span { padding: 0 7px; color: #d18a75; }
  h1, h2, h3, p { margin-top: 0; }
  .intro h1 { max-width: 620px; margin-bottom: 14px; font-family: Georgia, "Times New Roman", serif; font-size: clamp(2.7rem, 5vw, 4.5rem); font-weight: 400; letter-spacing: -0.055em; line-height: 1.02; }
  .intro h1 em { color: #b96e58; font-weight: 400; }
  .intro-text { max-width: 470px; margin-bottom: 22px; color: #667077; font-size: 1.03rem; line-height: 1.7; }
  .text-link { display: inline-flex; align-items: center; gap: 10px; border: 0; padding: 0; background: none; color: #9f5c4a; font: inherit; font-size: 0.9rem; font-weight: 700; text-decoration: none; cursor: pointer; }
  .text-link span { transition: transform 180ms ease; }
  .text-link:hover span { transform: translate(3px, 2px); }
  .intro-art { position: relative; width: 280px; height: 235px; justify-self: center; overflow: hidden; border-radius: 48% 52% 44% 56% / 49% 45% 55% 51%; background: #efe6da; }
  .art-sun { position: absolute; top: 35px; left: 95px; width: 92px; height: 92px; border-radius: 50%; background: #d9896a; box-shadow: 0 0 0 18px rgba(217, 137, 106, 0.12); }
  .art-orbit { position: absolute; border: 1px solid rgba(105, 116, 104, 0.5); border-radius: 50%; transform: rotate(-28deg); }
  .orbit-one { top: 27px; left: 35px; width: 210px; height: 160px; }
  .orbit-two { top: 17px; left: 59px; width: 168px; height: 198px; transform: rotate(34deg); }
  .art-word { position: absolute; color: #59645b; font-family: Georgia, serif; font-size: 1.05rem; font-style: italic; }
  .art-word-one { top: 54px; left: 25px; transform: rotate(-55deg); }
  .art-word-two { right: 16px; bottom: 57px; transform: rotate(52deg); }
  .art-caption { position: absolute; bottom: 22px; left: 50%; color: #7b766d; font-size: 0.64rem; letter-spacing: 0.12em; text-transform: uppercase; transform: translateX(-50%); white-space: nowrap; }
  .featured-story { min-height: 300px; display: grid; grid-template-columns: 1.1fr 0.9fr; overflow: hidden; margin: 0 0 66px; border: 1px solid #eae5dc; border-radius: 8px; background: #eeebe4; color: inherit; text-decoration: none; transition: box-shadow 180ms ease, transform 180ms ease; }
  .featured-story:hover { box-shadow: 0 18px 38px rgba(48, 43, 35, 0.11); transform: translateY(-3px); }
  .featured-image { width: 100%; height: 100%; min-height: 300px; object-fit: cover; }
  .featured-copy { display: flex; flex-direction: column; justify-content: center; align-items: flex-start; padding: 36px clamp(28px, 5vw, 64px); }
  .featured-copy h2 { max-width: 430px; margin: 0 0 13px; font-family: Georgia, "Times New Roman", serif; font-size: clamp(1.8rem, 3vw, 2.6rem); font-weight: 400; letter-spacing: -0.035em; line-height: 1.12; }
  .featured-excerpt { display: -webkit-box; max-width: 420px; margin-bottom: 20px; overflow: hidden; color: #657077; font-size: 0.94rem; line-height: 1.65; -webkit-box-orient: vertical; -webkit-line-clamp: 3; }
  .story-meta { margin-bottom: 24px; color: #667077; font-size: 0.75rem; letter-spacing: 0.04em; }
  .story-meta span { padding: 0 6px; color: #b96e58; }
  .read-link, .card-read { color: #a65f4c; font-size: 0.8rem; font-weight: 700; letter-spacing: 0.02em; }
  .read-link span, .card-read span { display: inline-block; margin-left: 7px; transition: transform 180ms ease; }
  .featured-story:hover .read-link span, .story-card:hover .card-read span { transform: translate(3px, -3px); }
  .story-section { scroll-margin-top: 28px; }
  .section-heading { display: flex; justify-content: space-between; align-items: end; margin-bottom: 18px; }
  .section-heading .eyebrow { margin-bottom: 8px; }
  .section-heading h2 { margin-bottom: 0; font-family: Georgia, "Times New Roman", serif; font-size: clamp(1.7rem, 3vw, 2.35rem); font-weight: 400; letter-spacing: -0.035em; }
  .story-count { padding-bottom: 5px; color: #737b7d; font-size: 0.8rem; }
  .discovery-bar { display: flex; align-items: center; gap: 8px; max-width: 700px; margin: 0 0 28px; padding: 7px; border: 1px solid #e5e1d9; border-radius: 6px; background: #fff; box-shadow: 0 5px 16px rgba(52, 44, 34, 0.035); }
  .search-field { min-width: 180px; display: flex; flex: 1; align-items: center; gap: 10px; padding: 0 10px; }
  .search-field svg { width: 18px; height: 18px; flex: 0 0 auto; fill: none; stroke: #8c9697; stroke-width: 1.6; }
  .search-field input { width: 100%; min-width: 0; border: 0; outline: 0; background: transparent; color: #273239; font: inherit; font-size: 0.87rem; }
  .search-field input::placeholder { color: #9aa0a0; }
  .select-field select { min-height: 38px; border: 0; border-left: 1px solid #eeeae3; padding: 0 10px; background: #fff; color: #59646a; font: inherit; font-size: 0.78rem; cursor: pointer; }
  .sort-field select { max-width: 104px; }
  .sort-direction { width: 36px; height: 36px; border: 0; border-radius: 4px; background: #f3eee7; color: #755c50; font-size: 1.1rem; cursor: pointer; transition: background 160ms ease; }
  .sort-direction:hover { background: #eae0d5; }
  .search-button { min-height: 38px; border: 0; border-radius: 4px; padding: 0 17px; background: #283b43; color: white; font: inherit; font-size: 0.8rem; font-weight: 650; cursor: pointer; transition: background 160ms ease; }
  .search-button:hover { background: #38545d; }
  .story-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 22px; }
  .story-card { min-width: 0; overflow: hidden; border: 1px solid #e9e5dd; border-radius: 6px; background: #fff; transition: transform 180ms ease, box-shadow 180ms ease; }
  .story-card:hover { box-shadow: 0 14px 30px rgba(42, 39, 33, 0.09); transform: translateY(-3px); }
  .story-card-link { display: block; height: 100%; color: inherit; text-decoration: none; }
  .card-image-wrap { position: relative; aspect-ratio: 1.58; overflow: hidden; background: #e9e4da; }
  .card-image-wrap img { width: 100%; height: 100%; object-fit: cover; transition: transform 400ms ease; }
  .story-card:hover .card-image-wrap img { transform: scale(1.035); }
  .image-placeholder { display: grid; height: 100%; place-items: center; color: #a66a57; font-family: Georgia, serif; font-size: 3rem; }
  .category-pill { position: absolute; bottom: 12px; left: 12px; padding: 6px 9px; border: 1px solid rgba(255,255,255,0.6); border-radius: 3px; background: rgba(250, 249, 246, 0.94); color: #4d5c5f; font-size: 0.65rem; font-weight: 700; letter-spacing: 0.05em; }
  .card-copy { padding: 18px 19px 20px; }
  .card-meta { display: flex; justify-content: space-between; gap: 12px; margin-bottom: 12px; color: #87908e; font-size: 0.69rem; letter-spacing: 0.035em; }
  .card-meta span:first-child { color: #a2604d; font-weight: 700; }
  .card-copy h3 { display: -webkit-box; min-height: 2.6em; margin-bottom: 9px; overflow: hidden; font-family: Georgia, "Times New Roman", serif; font-size: 1.3rem; font-weight: 400; letter-spacing: -0.02em; line-height: 1.25; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
  .card-excerpt { display: -webkit-box; min-height: 4.5em; margin-bottom: 16px; overflow: hidden; color: #687378; font-size: 0.83rem; line-height: 1.55; -webkit-box-orient: vertical; -webkit-line-clamp: 3; }
  .card-read { font-size: 0.74rem; }
  .status-message, .empty-state { padding: 36px 0; color: #687378; }
  .empty-state p { margin-bottom: 12px; }
  .home-footer { display: flex; justify-content: space-between; margin-top: 72px; border-top: 1px solid #e4dfd6; padding-top: 18px; color: #7e8582; font-size: 0.73rem; letter-spacing: 0.03em; }
  .home-footer span:first-child { color: #a2604d; font-weight: 700; }
  .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
  :global(a:focus-visible), :global(button:focus-visible), :global(input:focus-visible), :global(select:focus-visible) { outline: 3px solid #d58a73; outline-offset: 3px; }

  @media (max-width: 850px) {
    .home-shell { padding: 34px 22px 28px; }
    .intro { grid-template-columns: 1fr 240px; gap: 20px; }
    .intro-art { width: 220px; height: 205px; }
    .featured-story { min-height: 260px; }
    .featured-image { min-height: 260px; }
    .story-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
  }
  @media (max-width: 600px) {
    .home-shell { padding: 22px 16px 24px; }
    .intro { min-height: 0; grid-template-columns: 1fr; gap: 2px; margin-bottom: 26px; }
    .intro-copy { padding: 14px 0 12px; }
    .intro h1 { max-width: 440px; font-size: clamp(2.45rem, 12vw, 3.5rem); }
    .intro-text { font-size: 0.94rem; }
    .intro-art { width: 160px; height: 130px; justify-self: end; margin: -8px 8px 0 0; }
    .art-sun { top: 21px; left: 56px; width: 60px; height: 60px; }
    .orbit-one { top: 17px; left: 18px; width: 126px; height: 94px; }
    .orbit-two { top: 9px; left: 38px; width: 90px; height: 112px; }
    .art-word { font-size: 0.75rem; }
    .art-word-one { top: 28px; left: 14px; }
    .art-word-two { right: 5px; bottom: 34px; }
    .art-caption { bottom: 10px; font-size: 0.48rem; }
    .featured-story { grid-template-columns: 1fr; margin-bottom: 46px; }
    .featured-image { min-height: 190px; max-height: 220px; }
    .featured-copy { padding: 23px 22px 24px; }
    .featured-copy h2 { font-size: 1.85rem; }
    .featured-excerpt { margin-bottom: 14px; }
    .story-meta { margin-bottom: 16px; }
    .section-heading { align-items: end; gap: 10px; }
    .section-heading h2 { font-size: 1.65rem; }
    .story-count { flex-shrink: 0; font-size: 0.72rem; }
    .discovery-bar { display: grid; grid-template-columns: 1fr auto auto; gap: 5px; }
    .search-field { grid-column: 1 / -1; min-height: 39px; }
    .select-field select { padding: 0 6px; font-size: 0.75rem; }
    .sort-field { justify-self: end; }
    .sort-field select { max-width: 92px; }
    .search-button { padding: 0 11px; }
    .story-grid { grid-template-columns: 1fr; gap: 14px; }
    .card-image-wrap { aspect-ratio: 1.8; }
    .card-copy { padding: 16px 16px 18px; }
    .card-copy h3 { min-height: 0; }
    .card-excerpt { min-height: 0; }
    .home-footer { flex-direction: column; gap: 6px; margin-top: 48px; }
  }
</style>
