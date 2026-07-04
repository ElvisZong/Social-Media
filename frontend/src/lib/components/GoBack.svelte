<script>
  /**
   * GoBack Button
   * Used in ArticleDetails page, CreateNewArticle page, EditArticle page
   *
   * Overall base
   * @author Nathan Naylin
   */

  import { afterNavigate, goto } from "$app/navigation";
  import IconBtn from "./IconBtn.svelte";

  export let previousPage = "/";
  export let btnText = "Back";

  afterNavigate(({ from }) => (previousPage = from?.url?.pathname || previousPage));
</script>

<div class="header">
  <IconBtn
    {btnText}
    icon="material-symbols-light:arrow-left-alt"
    isFilled={false}
    onClick={() => goto(previousPage)}
  />
</div>

<style>
</style>
