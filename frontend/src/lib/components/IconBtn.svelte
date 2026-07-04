<script>
  /**
   * Icon Text Button with optional icon
   *
   * Overall base
   * @author Nathan Naylin
   */

  import Icon from "@iconify/svelte";

  export let btnText = "Create New Article";
  export let icon;
  export let onClick = () => {};
  export let isFilled = true;
</script>

<button on:click={onClick} class:filled={isFilled}>
  {#if icon}
    <Icon class="icon" {icon} />
  {/if}
  {btnText}
</button>

<style>
  button {
    font-size: 0.9rem;
    border: none;
    height: 2.5rem;
    border-radius: 0.5rem;
    background-color: transparent;
    cursor: pointer;
    gap: 0.5rem;
    padding: 1rem 0.5rem;

    display: flex;
    align-items: center;
    transition: all 0.2s ease;

    &.filled {
      color: white;
      background-color: var(--primary);

      &:hover {
        filter: brightness(1.2);
        background-color: var(--primary);
        transform: translateY(-2px);
      }
    }

    & .icon {
      font-size: 1.2rem;
    }

    &:hover {
      background-color: var(--accent);
      transform: translateY(-2px);
    }
  }
</style>
