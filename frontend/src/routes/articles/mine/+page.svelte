<script>
  /**
   * MyArticles page
   *
   * Overall base
   * @author Nathan Naylin
   */

  import { goto } from "$app/navigation";
  import AritclesScroll from "../../../lib/components/AritclesScroll.svelte";
  import IconBtn from "../../../lib/components/IconBtn.svelte";
  import SearchTextField from "../../../lib/components/SearchTextField.svelte";
  import { BASE_URL } from "../../../lib/js/api-urls";

  const pageSize = 6;
  let searchText = "";

  export let data;
  let totalArticlesCount = 0;
  $: userID = data.user.id;

  let fetchArticles;
  const fetchArticlesFromAPI = async (page = 1) => {
    const ARTICLE_URL = `${BASE_URL}/articles`;
    let url = `${ARTICLE_URL}?authorId=${userID}&sortBy=date&sortOrder=desc&page=${page}&pageSize=${pageSize}`;
    if (searchText != "") url += `&search=${searchText}`;
    const resp = await fetch(url, { credentials: "include" });
    if (!resp.ok) return;
    const data = await resp.json();
    if (!data || !data.articles) return;
    totalArticlesCount = data.totalCount;
    return data;
  };

  $: if (searchText !== undefined) {
    if (fetchArticles != undefined) fetchArticles(1, false);
  }

  const onClickCreateNewArticle = () => goto(`/articles/create`);
</script>

<svelte:head>
  <title>My Articles</title>
</svelte:head>

<div class="container">
  <div class="header">
    <div>
      <p class="title">My Articles</p>
      <p>{totalArticlesCount} Articles Published</p>
    </div>
    <IconBtn onClick={onClickCreateNewArticle} />
  </div>

  <SearchTextField bind:searchText placeholder="Search by title or content..." />

  <AritclesScroll
    {data}
    {fetchArticlesFromAPI}
    bind:fetchArticles
    showViews={true}
    showAddIfNoContent={true}
    {onClickCreateNewArticle}
    showEditDelete={true}
  />
</div>

<style>
  .container {
    display: flex;
    flex-direction: column;
    padding: 1rem min(30rem, 15%);
    gap: 1.5rem;

    & .header {
      display: flex;
      justify-content: space-between;
      align-items: center;

      & .title {
        font-size: 2rem;
        margin-bottom: 0.5rem;
      }
    }

    @media (max-width: 768px) {
      & .search-bar {
        flex-direction: column;
      }
    }
  }

  @media (max-width: 1200px) {
    .container {
      padding: 1rem 5%;
    }
  }
</style>
