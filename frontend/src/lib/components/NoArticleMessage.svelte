<script>
  /**
   * No Article Message
   * Used in CreateNewArticle page
   *
   * Overall base
   * @author Nathan Naylin
   */
</script>

<div class="no-articles-message">
  <p class="icon">🤔</p>
  <p class="text">No articles found.</p>
  <p class="suggestion">Try adjusting your search or filters.</p>
</div>

<style>
  .no-articles-message {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    background-color: var(--color-gray-100);
    padding: 2rem 2rem;
    border: 1px solid lightgray;
    border-radius: 1rem;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05);
    transition: all 0.2s ease-in-out;
    gap: 0.5rem;

    & .icon {
      font-size: 3.5rem;
    }

    & .text {
      font-size: 1.4rem;
      font-weight: 600;
    }

    & .suggestion {
      font-size: 1rem;
      color: gray;
    }

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 15px rgba(0, 0, 0, 0.08);
    }
  }
</style>
