<script>
  /**
   * Icon Only Button
   *
   * Overall base
   * @author Nathan Naylin
   */

  import Icon from "@iconify/svelte";

  export let icon;
  export let onClick;
  export let isFilled = true;
</script>

<button on:click={onClick} class:filled={isFilled}>
  <Icon class="icon" {icon} />
</button>

<style>
  button {
    border: none;
    width: 2.5rem;
    height: 2.5rem;
    border-radius: 0.5rem;
    background-color: white;
    cursor: pointer;
    padding: 0.5rem;
    transition: all 0.2s ease;
    display: flex;
    justify-content: center;
    align-items: center;

    &:hover {
      background-color: var(--accent);
      transform: translateY(-2px);
    }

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
      font-size: 1.3rem;
    }
  }
</style>
