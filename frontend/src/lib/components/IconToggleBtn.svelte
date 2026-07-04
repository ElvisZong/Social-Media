<script>
  /**
   * Icon Toggle Button
   *
   * Overall base
   * @author Nathan Naylin
   */

  import Icon from "@iconify/svelte";

  export let iconOn = "material-symbols:bookmark";
  export let iconOff = "material-symbols-light:bookmark-outline";
  export let isOn = false;
  export let callAPI;

  const toggle = (event) => {
    event.stopPropagation();
    if (callAPI != undefined) callAPI(event);
    isOn = !isOn;
  };
</script>

<!-- svelte-ignore a11y-click-events-have-key-events -->
<!-- svelte-ignore a11y-no-static-element-interactions -->
<div class="icon-container" on:click={toggle}>
  {#if isOn}
    <Icon class="icon-filled" icon={iconOn} />
  {:else}
    <Icon class="icon" icon={iconOff} />
  {/if}
</div>

<style>
  .icon-container {
    display: flex;
    align-items: center;
    gap: 0.3rem;
    font-size: 1.5rem;

    & .icon {
      color: var(--primary);
    }

    & .icon-filled {
      color: var(--primary);
    }
  }
</style>
