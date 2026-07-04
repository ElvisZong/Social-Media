<script>
  import { TOGGLE_ARTICLES_FOLLOWING } from "../js/constants";

  /**
   * Articles Gallery Toggle Button
   * Used in ArticleGallery page
   *
   * Overall base
   * @author Nathan Naylin
   */

  export let selOption = TOGGLE_ARTICLES_FOLLOWING.ALL_ARTICLES;
</script>

<div class="toggle-container">
  <input
    type="radio"
    id="all-articles"
    name="toggle-option"
    checked
    value={TOGGLE_ARTICLES_FOLLOWING.ALL_ARTICLES}
    bind:group={selOption}
  />
  <label for="all-articles" class="toggle-label">All Articles</label>
  <input
    type="radio"
    id="following"
    name="toggle-option"
    value={TOGGLE_ARTICLES_FOLLOWING.FOLLOWING}
    bind:group={selOption}
  />
  <label for="following" class="toggle-label">Following</label>
  <span class="slider"></span>
</div>

<style>
  .toggle-container {
    --width: 15rem;
    --gap: 0.4rem;

    width: calc(var(--width) + var(--gap) * 2);
    display: flex;
    position: relative;
    background-color: var(--input-background);
    border-radius: 2rem;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
    overflow: hidden;

    & input[type="radio"] {
      display: none;
    }

    & .toggle-label {
      width: calc(var(--width) / 2);
      padding: 0.8rem 1rem;
      font-size: 1rem;
      cursor: pointer;
      transition: color 0.3s ease;
      text-align: center;
      z-index: 10;
    }

    & .slider {
      position: absolute;
      top: var(--gap);
      left: var(--gap);
      bottom: var(--gap);
      width: calc(var(--width) / 2 - (var(--gap) * 2));
      background-color: white;
      border-radius: 30px;
      transition: left 0.3s ease;
      z-index: 5;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    & #all-articles:checked + .toggle-label {
      color: #444;
    }

    & #following:checked + .toggle-label {
      color: #444;
    }

    & #following:checked ~ .slider {
      left: calc(50%);
    }

    & #all-articles:checked + .toggle-label,
    #following:checked ~ .toggle-label:nth-of-type(2) {
      color: #444;
    }

    & #all-articles:checked + .toggle-label {
      font-weight: 600;
    }

    & #following:checked ~ .toggle-label:nth-of-type(2) {
      font-weight: 600;
    }
  }
</style>
