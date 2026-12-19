<script>
  import { PUBLIC_IMAGES_URL } from "$env/static/public";
  import { onDestroy } from "svelte";
  export let avatar;
  let custom = "",
    upload,
    error = "";
  function choose(value) {
    if (custom) URL.revokeObjectURL(custom);
    error = "";
    custom = typeof value === "string" ? "" : URL.createObjectURL(value);
    avatar = value;
  }
  function load(event) {
    const image = event.currentTarget.files?.[0];
    if (!image) return;
    if (
      !["image/png", "image/jpeg", "image/webp", "image/gif"].includes(
        image.type,
      ) ||
      image.size > 5242880
    ) {
      error = "Use a JPEG, PNG, WebP or GIF under 5 MB.";
      event.currentTarget.value = "";
      return;
    }
    choose(image);
  }
  onDestroy(() => {
    if (custom) URL.revokeObjectURL(custom);
  });
</script>

<div class="avatar">
  <img src={custom || PUBLIC_IMAGES_URL + "/" + avatar} alt="Selected avatar" />
  <div>
    <button type="button" on:click={() => upload.click()}>Upload a photo</button
    >
    <input
      type="file"
      accept="image/png,image/jpeg,image/webp,image/gif"
      hidden
      bind:this={upload}
      on:change={load}
    />
    <div class="choices">
      {#each [1, 2, 3, 4, 5] as n}
        {@const file = "avatar" + n + ".jpg"}
        <button
          type="button"
          aria-label={"Avatar " + n}
          aria-pressed={avatar === file}
          on:click={() => choose(file)}
          ><img src={PUBLIC_IMAGES_URL + "/" + file} alt="" /></button
        >
      {/each}
    </div>
  </div>
</div>
{#if error}<small role="alert">{error}</small>{/if}

<style>
  .avatar,
  .choices {
    display: flex;
    gap: 14px;
    align-items: center;
  }
  .choices {
    gap: 4px;
    flex-wrap: wrap;
  }
  img {
    width: 62px;
    height: 62px;
    border-radius: 50%;
    object-fit: cover;
  }
  button {
    font: 550 13px system-ui;
    cursor: pointer;
    color: #862951;
    background: none;
    border: none;
    padding: 5px 0;
  }
  .choices button {
    border: 2px solid transparent;
    border-radius: 50%;
    padding: 2px;
    display: flex;
  }
  .choices button[aria-pressed="true"] {
    border-color: #992a55;
  }
  .choices img {
    width: 27px;
    height: 27px;
  }
</style>
