<script>
  import { goto } from "$app/navigation";
  function backToHome() {
    goto("/");
  }
</script>

<div class="pattern">
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    stroke-width="1.5"
    stroke="#6b7280"
    class="w-10 h-10"
  >
    <path
      stroke-linecap="round"
      stroke-linejoin="round"
      d="M17.25 6.75V21L12 18l-5.25 3V6.75A2.25 2.25 0 019 4.5h6a2.25 2.25 0 012.25 2.25z"
    />
  </svg>
</div>

<h2 class="word">No saved articles yet</h2>

<p class="text-gray-600">Start bookmarking articles to read them later</p>

<button on:click={backToHome}> Browse Articles </button>

<style>
  button {
    background: #cba0a0;
    color: white;
    border: none;
    border-radius: 8px;
    padding: 0.5rem 1rem;
    cursor: pointer;
  }
  button:hover {
    background: #b88383;
  }
  p {
    text-align: center;
    margin: 30px;
  }
  h2 {
    text-align: center;
  }
  .pattern {
    width: 200px;
    height: 200px;
    margin: 50px;
    justify-items: center;
  }
  .word {
    text-align: center;
  }
</style>
