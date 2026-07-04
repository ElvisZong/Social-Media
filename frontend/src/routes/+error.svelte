<script>
  /**
   * Error page
   *
   * Overall base
   * @author Nathan Naylin
   */

  import Icon from "@iconify/svelte";
  import IconBtn from "../lib/components/IconBtn.svelte";
</script>

<div class="container">
  <div class="error-card">
    <div class="icon-container">
      <Icon class="icon" icon="material-symbols-light:error-outline" />
    </div>
    <p class="error-title">Server Unavailable</p>
    <p class="error-message">
      We're experiencing issues connecting to the server. Please check your connection or try again
      shortly.
    </p>
    <IconBtn btnText="Retry Connection" onClick={() => window.location.reload()} />
  </div>
</div>

<style>
  .container {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 10rem min(20rem, 5%);
  }

  @media (max-width: 1200px) {
    .container {
      padding: 10rem 5%;
    }
  }

  .error-card {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    text-align: center;
    max-width: 30rem;
    background: white;
    padding: 2rem;
    border-radius: 1rem;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
    transition: transform 0.3s ease;
    gap: 1rem;

    &:hover {
      transform: translateY(-5px);
    }

    & .icon {
      font-size: 3rem;
      font-weight: 600;
      color: red;
    }

    & .error-title {
      font-size: 1.8rem;
      font-weight: 600;
    }

    & .error-message {
      color: var(--color-gray-500);
      font-size: 1rem;
    }
  }
</style>
