<script>
  /**
   * Home Page
   *
   * Home Page base
   * Article Gallery
   * @author Nathan Naylin
   *
   * Data is now loaded from +page.js before the page renders
   * @author Htin Kyaw
   */

  import ArticleGallery from "../lib/components/ArticleGallery.svelte";

  import SuggestedUsers from "../lib/components/SuggestedUsers.svelte";
  import FollowingActivity from "../lib/components/FollowingActivity.svelte";
  import { BASE_URL } from "../lib/js/api-urls";
  import { onMount } from "svelte";

  export let data;
  let users = [];
  let articles = [];
  let doRefreshInArticleGallery;

  // Refresh both articles and suggested users when follow status changes
  const refreshData = async () => {
    try {
      // Refresh articles
      const articlesResp = await fetch(`${BASE_URL}/articles?onlyFollowing=truepageSize=20`, {
        credentials: "include"
      });
      if (articlesResp.ok) {
        const articlesData = await articlesResp.json();
        articles = articlesData.articles || [];
      }

      // Refresh suggested users
      const usersResp = await fetch(`${BASE_URL}/users/suggested?limit=5`, {
        credentials: "include"
      });
      if (usersResp.ok) {
        const usersData = await usersResp.json();
        users = usersData || [];
      }
    } catch (error) {
      console.error("Error refreshing data:", error);
    }
  };

  onMount(refreshData);
</script>

<svelte:head>
  <title>Home</title>
</svelte:head>

<div class="container">
  <div class="main-content">
    <ArticleGallery
      {data}
      onFollowSuccess={refreshData}
      bind:doRefresh={doRefreshInArticleGallery}
    />
  </div>

  {#if data.isLoggedIn}
    <aside class="sidebar">
      <SuggestedUsers
        {users}
        currentUser={data.user}
        onFollowSuccess={() => {
          refreshData();
          if (doRefreshInArticleGallery) doRefreshInArticleGallery();
        }}
      />
      <FollowingActivity {articles} />
    </aside>
  {/if}
</div>

<style>
  .container {
    display: flex;
    gap: 2rem;
    padding: 1rem min(10rem, 5%);
    max-width: 100%;
  }

  .main-content {
    flex: 1;
    min-width: 0;
  }

  .sidebar {
    width: 300px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  @media (max-width: 1200px) {
    .sidebar {
      display: none;
    }

    .container {
      padding: 1rem 5%;
    }
  }
</style>
