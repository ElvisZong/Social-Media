<script>
  /**
   * Articles Gallery
   * Used in Home page
   *
   * Overall base
   * @author Nathan Naylin
   */

  import { BASE_URL } from "../js/api-urls";
  import CustomSelect from "./CustomSelect.svelte";
  import AritclesScroll from "./AritclesScroll.svelte";
  import SearchTextField from "./SearchTextField.svelte";
  import ToggleBtn from "./ToggleBtn.svelte";
  import { TOGGLE_ARTICLES_FOLLOWING } from "../js/constants";

  const sortOptions = [
    { value: "date_desc", label: "Newest First" },
    { value: "date_asc", label: "Oldest First" },
    { value: "title_asc", label: "Title A-Z" },
    { value: "title_desc", label: "Title Z-A" },
    { value: "username_asc", label: "Author A-Z" },
    { value: "username_desc", label: "Author Z-A" },
    { value: "likes_desc", label: "Most Liked" },
    { value: "views_desc", label: "Most Viewed" }
  ];
  const pageSize = 6;

  export let data;
  export let onFollowSuccess = () => {}; // Callback to refresh data after follow/unfollow
  export const doRefresh = () => fetchArticles(1, false);
  let searchText = "";
  let sort = "date_desc";
  $: [sortBy, sortOrder] = sort.split("_");
  let selToggleArticlesFollowing = TOGGLE_ARTICLES_FOLLOWING.ALL_ARTICLES;

  let fetchArticles;
  const fetchArticlesFromAPI = async (page = 1) => {
    const ARTICLE_URL = `${BASE_URL}/articles`;
    let url = `${ARTICLE_URL}?sortBy=${sortBy}&sortOrder=${sortOrder}&page=${page}&pageSize=${pageSize}`;
    if (selToggleArticlesFollowing == TOGGLE_ARTICLES_FOLLOWING.FOLLOWING) {
      url += `&onlyFollowing=true`;
    }
    if (searchText != "") url += `&search=${searchText}`;
    const resp = await fetch(url, { credentials: "include" });
    if (!resp.ok) return;
    const data = await resp.json();
    if (!data || !data.articles) return;
    return data;
  };

  $: if (
    searchText !== undefined ||
    sort != undefined ||
    selToggleArticlesFollowing !== undefined
  ) {
    if (fetchArticles != undefined) fetchArticles(1, false);
  }

  const onFollowSuccessInner = () => {
    fetchArticles(1, false);
    onFollowSuccess();
  };
</script>

<div class="container">
  <p class="title">Articles</p>

  {#if data.isLoggedIn}
    <ToggleBtn bind:selOption={selToggleArticlesFollowing} />
  {/if}

  <div class="search-bar">
    <SearchTextField bind:searchText />
    <div class="order">
      <CustomSelect options={sortOptions} bind:selVal={sort} />
    </div>
  </div>

  <AritclesScroll
    {data}
    {fetchArticlesFromAPI}
    bind:fetchArticles
    onFollowSuccess={onFollowSuccessInner}
  />
</div>

<style>
  .container {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;

    & .title {
      font-size: 2rem;
    }

    & .search-bar {
      display: flex;
      gap: 1rem;

      & .search {
        display: flex;
        align-items: center;
        border: 1px solid lightgray;
        border-radius: 0.5rem;
        padding: 0.3rem 0.5rem 0.3rem 0.5rem;
        gap: 0.5rem;
        flex: 9;
        background-color: var(--input-background);

        & input {
          flex-grow: 1;
          border: 0;
          outline: none;
          font-size: 1rem;
          background-color: transparent;
        }
      }

      & .order {
        display: flex;
        border: 1px solid lightgray;
        border-radius: 0.5rem;
        gap: 0.5rem;
        flex: 3;
        background-color: var(--input-background);
      }
    }

    @media (max-width: 768px) {
      & .search-bar {
        flex-direction: column;
      }
    }
  }
</style>
