<script>
  import { createEventDispatcher } from "svelte";
  import dayjs from "dayjs";
  import IconText from "./IconText.svelte";
  import { BASE_URL, IMAGES_URL } from "../js/api-urls";
  import { getAvatarUrl } from "../js/ui";

  export let data;
  export let c;
  export let articleId;
  export let articleAuthorId;

  let replying = false;
  let showReplies = true;
  let replyText = "";

  const dispatch = createEventDispatcher();

  async function postReply() {
    if (!replyText.trim()) return;
    const res = await fetch(`${BASE_URL}/articles/${articleId}/comments`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: replyText, parentCommentId: c.id })
    });
    const newReply = await res.json();
    dispatch("replyAdded", { parentId: c.id, reply: newReply });
    replyText = "";
    replying = false;
    showReplies = true;
  }

  async function deleteComment() {
    const res = await fetch(`${BASE_URL}/comments/${c.id}`, {
      method: "DELETE",
      credentials: "include"
    });
    if (res.ok) {
      dispatch("commentDeleted", c.id); // introduce parent component delete
    }
  }
</script>

<div class="comment">
  <img
    class="avatar"
    src={getAvatarUrl(c.user.avatarUrl, IMAGES_URL)}
    alt="avatar"
    on:error={(e) => {
      console.error("Comment avatar load error:", c.user.avatarUrl);
      e.target.src = `${IMAGES_URL}/images/default-avatar.png`;
    }}
  />
  <div class="content">
    <div>
      <strong>{c.user.name}</strong>
      {#if c.user.isAdmin}
        <div id="adminMark"><strong>Admin</strong></div>
      {/if}
      <span class="meta">
        <IconText icon="mdi-light:calendar" text={dayjs(c.createdAt).format("MMMM DD, YYYY")} />
      </span>
    </div>
    <div style="margin:0.4rem 0;">{c.content}</div>

    <div class="meta">
      <a href="javascript:void(0)" on:click={() => (replying = !replying)} style="color:#c66;"
        >Reply</a
      >
      {#if c.replies?.length}
        · <a
          href="javascript:void(0)"
          on:click={() => (showReplies = !showReplies)}
          style="color:#c66;"
        >
          {showReplies
            ? "Hide replies"
            : `${c.replies.length} repl${c.replies.length > 1 ? "ies" : "y"}`}
        </a>
      {/if}
      {#if data?.user?.id === c.user.id || data?.user?.isAdmin || data?.user?.id === articleAuthorId}
        · <a href="javascript:void(0)" on:click={deleteComment} style="color:#c66;">Delete</a>
      {/if}
    </div>

    {#if replying}
      <div class="reply-box">
        <textarea placeholder={"Reply to " + c.user.name + "..."} bind:value={replyText}></textarea>
        <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
          <button style="color:#eee;" on:click={() => (replying = false)} disabled={!data.user}>Cancel</button>
          <button on:click={postReply} disabled={!data.user}>Post Reply</button>
        </div>
      </div>
    {/if}

    {#if showReplies && c.replies?.length}
      <div class="nested">
        {#each c.replies as reply}
          <svelte:self
            c={reply}
            {articleId}
            {articleAuthorId}
            {data}
            on:replyAdded={(e) => dispatch("replyAdded", e.detail)}
            on:commentDeleted={(e) => dispatch("commentDeleted", e.detail)}
          />
        {/each}
      </div>
    {/if}
  </div>
</div>

<style>
  .comment {
    display: flex;
    gap: 0.75rem;
    margin-top: 1rem;
  }
  .content:hover {
    border: 1px solid #cba0a0;
    box-shadow: 5px 5px 10px #d8c5c5;
  }
  .avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    object-fit: cover;
    background-color: #f0f0f0;
  }
  .content {
    background: #fff;
    border-radius: 12px;
    padding: 0.75rem 1rem;
    flex: 1;
    border: 1px solid #eee;
    transition: all 1s ease;
  }
  .meta {
    color: #888;
    font-size: 0.8rem;
    & .icon {
      font-size: 1rem;
      color: black;
    }
  }
  .reply-box {
    margin-top: 0.5rem;
    background: #f8f0f0;
    padding: 0.5rem;
    border-radius: 12px;
  }
  .nested {
    margin-left: 3rem;
    border-left: 2px solid #eee;
    padding-left: 1rem;
  }
  .admin {
    background: #f5e4e4;
    color: #a44;
    font-weight: bold;
    font-size: 0.75rem;
    padding: 0.1rem 0.4rem;
    border-radius: 5px;
    margin-left: 0.5rem;
  }
  textarea {
    width: 100%;
    height: 90px;
    padding: 0.75rem;
    border: 1px solid #ddd;
    border-radius: 12px;
    resize: none;
    margin-bottom: 0.5rem;
  }
  button {
    background: #cba0a0;
    color: white;
    border: none;
    border-radius: 8px;
    padding: 0.5rem 1rem;
    cursor: pointer;
  }
  button:not(:disabled):hover {
    background: #b88383;
  }
  button:disabled{
    background: #ccc;
  }
  textarea:focus {
    border-color: #ddd;
    box-shadow: 0 0 5px rgba(0, 123, 255, 0.5);
    outline: none;
  }
  #adminMark {
    display: inline-block;
    background-color: #ba4175;
    color: #fff;
    font-size: 10px;
    font-weight: 600;
    padding: 3px 5px;
    border-radius: 12px;
    line-height: 1;
    vertical-align: middle;
    letter-spacing: 0.3px;
  }

  #adminMark strong {
    font-weight: 600;
  }
</style>
