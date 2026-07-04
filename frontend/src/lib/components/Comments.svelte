<script>
  import { onMount } from "svelte";
  import CommentItem from "./CommentItem.svelte";
  import { BASE_URL } from "../js/api-urls";

  export let data;
  export let articleId;
  export let articleAuthorId;

  let comments = [];
  let loading = false;
  let newComment = "";
  let showComments = true;

  onMount(async () => {
    await fetchComments();
  });

  async function fetchComments() {
    const res = await fetch(`${BASE_URL}/articles/${articleId}/comments`);
    comments = await res.json();
  }

  async function postComment() {
    if (!newComment.trim()) return;
    loading = true;
    try {
      const res = await fetch(`${BASE_URL}/articles/${articleId}/comments`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newComment })
      });
      const newC = await res.json();
      fetchComments();
      newComment = "";
    } finally {
      loading = false;
    }
  }

  // add reply
  async function handleReplyAdded({ parentId, reply }) {
    function addReply(list) {
      return list.map((c) => {
        if (c.id === parentId) return { ...c, replies: [...(c.replies || []), reply] };
        else if (c.replies?.length) return { ...c, replies: addReply(c.replies) };
        else return c;
      });
    }
    fetchComments();
  }

  // delete comments or reply
  function handleCommentDeleted(id) {
    function removeComment(list) {
      return list
        .filter((c) => c.id !== id)
        .map((c) => (c.replies ? { ...c, replies: removeComment(c.replies) } : c));
    }
    comments = removeComment(comments);
  }
</script>

<h3>Comments ({comments.length})</h3>

<textarea placeholder="Share your thoughts..." bind:value={newComment}></textarea>
<button on:click={postComment} disabled={loading || !data.user}>
  {loading ? "Posting..." : "Post Comment"}
</button>

<a href="javascript:void(0)" on:click={() => (showComments = !showComments)} style="color:#c66;">
  {showComments ? "Hide Comments" : "Show Comments"}
</a>
{#if showComments}
  {#each comments as c}
    <CommentItem
      {c}
      {articleId}
      {data}
      {articleAuthorId}
      on:replyAdded={(e) => handleReplyAdded(e.detail)}
      on:commentDeleted={(e) => handleCommentDeleted(e.detail)}
    />
  {/each}
{/if}

<style>
  textarea {
    width: 100%;
    height: 100px;
    padding: 10px 70px 10px 10px;
    border: 1px solid #ddd;
    border-radius: 12px;
    resize: none;
    margin-bottom: 0.5rem;
    position: relative;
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
</style>
