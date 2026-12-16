<script>
  import { onMount, createEventDispatcher } from 'svelte';
  export let searchQuery = '';
  export let filterBy = 'title';
  export let sortBy = 'date_time';
  export let order = 'DESC';
  export let exactDate = '';
  export let personal = false;
  const dispatch = createEventDispatcher();
  let sentinel;
  let pinned = false;
  let expanded = false;
  onMount(() => {
    const observer = new IntersectionObserver(([entry]) => {
      pinned = !entry.isIntersecting && entry.boundingClientRect.top < 80;
      if (!pinned) expanded = false;
    }, { rootMargin: '-80px 0px 0px 0px' });
    observer.observe(sentinel);
    return () => observer.disconnect();
  });
  function updateFilter() { exactDate = ''; dispatch('change'); }
  function toggleOrder() { order = order === 'DESC' ? 'ASC' : 'DESC'; dispatch('change'); }
</script>
<div class="sentinel" bind:this={sentinel} aria-hidden="true"></div>
<form class:pinned class:expanded on:submit|preventDefault={() => dispatch('change')} role="search">
  <label class="search">
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/></svg>
    {#if filterBy === 'date_time'}
      <input aria-label="Filter by date" type="date" bind:value={exactDate} on:change={() => dispatch('change')} />
    {:else}
      <input aria-label={personal ? 'Search your stories' : 'Search stories'} type="search" bind:value={searchQuery} placeholder={personal ? 'Search your stories' : 'Find a story or writer'} />
    {/if}
  </label>
  <div class="options">
    <select aria-label="Search field" bind:value={filterBy} on:change={updateFilter}>
      <option value="title">Title</option>
      {#if !personal}<option value="username">Writer</option>{/if}
      <option value="date_time">Date</option>
    </select>
    <select aria-label="Sort stories by" bind:value={sortBy} on:change={() => dispatch('change')}>
      <option value="date_time">Date</option><option value="title">Title</option>
      {#if !personal}<option value="username">Writer</option>{/if}
    </select>
    <button class="direction" type="button" on:click={toggleOrder} aria-label={order === 'DESC' ? 'Sort descending' : 'Sort ascending'}>{order === 'DESC' ? '↓' : '↑'}</button>
  </div>
  <button class="submit" type="submit">Search</button>
  <button class="toggle" type="button" aria-expanded={expanded} on:click={() => expanded = !expanded}>{expanded ? 'Done' : 'Filters'}</button>
</form>
<style>
  .sentinel { height:1px }
  form { position:sticky; top:80px; z-index:28; box-sizing:border-box; display:flex; align-items:center; gap:8px; width:100%; max-width:1040px; margin:0 auto 28px; padding:10px; border:1px solid #e5ded3; border-radius:14px; background:rgba(255,255,255,.97); box-shadow:0 8px 26px rgba(52,44,34,.07); transition:max-width .25s ease,padding .25s ease,box-shadow .25s ease; }
  form.pinned { max-width:700px; padding:6px; box-shadow:0 12px 32px rgba(32,43,52,.14); backdrop-filter:blur(14px) }
  form:focus-within { border-color:#ba7963; box-shadow:0 0 0 3px rgba(186,121,99,.12),0 12px 32px rgba(32,43,52,.1) }
  .search { display:flex; align-items:center; flex:1; gap:10px; min-width:0; padding:0 10px }
  svg { width:18px; height:18px; flex:none; fill:none; stroke:#8c9697; stroke-width:1.6 }
  input { width:100%; min-width:0; border:0; outline:0; color:#273239; background:transparent; font:inherit; font-size:.85rem }
  .options { display:flex; align-items:center; gap:5px }
  select,button { min-height:38px; border:0; border-radius:7px; padding:0 10px; color:#59646a; background:#f7f5f1; font:inherit; font-size:.78rem; cursor:pointer }
  .direction { width:36px; font-size:1.1rem }
  .submit { padding:0 17px; background:#283b43; color:white; font-weight:650 }
  .toggle { display:none; background:#f3eee7; color:#5b4d45 }
  .pinned .toggle { display:block }
  .pinned:not(.expanded) .options { display:none }
  @media(max-width:600px) { form { flex-wrap:wrap; top:70px } .search { flex-basis:100%; min-height:38px } .options { flex:1 } .pinned .search { flex:1; flex-basis:0 } .pinned.expanded .options { order:3; flex-basis:100% } }
  @media(prefers-reduced-motion:reduce) { form { transition:none } }
</style>
