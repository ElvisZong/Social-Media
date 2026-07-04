<script>
  /**
   * Icon Toggle Filled Button
   *
   * Overall base
   * @author Nathan Naylin
   */

  import Icon from "@iconify/svelte";

  export let iconOn = "mdi:cards-heart-outline";
  export let iconOff = "mdi:cards-heart-outline";
  export let isOn = false;
  export let text = "";
  export let callAPI;

  const toggle = () => {
    if (callAPI != undefined) callAPI();
    isOn = !isOn;
  };
</script>

<!-- svelte-ignore a11y-click-events-have-key-events -->
<!-- svelte-ignore a11y-no-static-element-interactions -->
<div class="icon-container" class:filled={isOn} on:click={() => toggle()}>
  {#if isOn}
    <Icon class="icon-filled" icon={iconOn} />
  {:else}
    <Icon class="icon" icon={iconOff} />
  {/if}
  <span>{text}</span>
</div>

<style>
  .icon-container {
    display: flex;
    align-items: center;
    font-size: 1rem;
    color: black;
    border: 1px solid lightgray;
    border-radius: 0.5rem;
    padding: 0.4rem 0.8rem;
    background-color: var(--background);
    gap: 0.5rem;
    transition: all 0.4s ease;
    cursor: pointer;

    &.filled {
      background-color: var(--primary);
      color: white;
    }

    & .icon {
      font-size: 1.2rem;
      color: black;
    }

    & .icon-filled {
      font-size: 1.2rem;
      color: white;
    }
  }
</style>
