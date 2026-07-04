<script>
  /**
   * Add New Article Card
   * Used in CreateNewArticle page
   *
   * Overall base
   * @author Nathan Naylin
   */

  import Icon from "@iconify/svelte";
  import IconBtn from "./IconBtn.svelte";

  export let onClickCreateNewArticle = () => {};
</script>

<div class="card">
  <div class="plus-card">
    <Icon class="icon" icon="mdi-light:plus" />
  </div>
  <p class="title">No Article yet</p>
  <p class="text">Start sharing your thoughts and experiences by creating your first article.</p>
  <IconBtn btnText={"Create Your First Article"} onClick={onClickCreateNewArticle} />
</div>

<style>
  .card {
    border: 1px solid lightgray;
    border-radius: 1rem;
    background-color: var(--card);
    padding: 2rem 1rem;
    gap: 1rem;

    flex: 1 1 auto;
    align-self: flex-start;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;

    & p.title {
      font-size: 1.2rem;
    }

    & p.text {
      line-height: 1.5rem;
      width: 40%;
      text-align: center;
    }

    & .plus-card {
      border-radius: 50%;
      background-color: var(--color-gray-100);
      padding: 1rem;
      display: flex;
      justify-content: center;

      & .icon {
        font-size: 2rem;
        color: var(--color-gray-400);
      }
    }
  }
</style>
