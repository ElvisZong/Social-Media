<script>
  /**
   * Custom Select
   * Used in ArticleGallery page
   *
   * Overall base
   * @author Nathan Naylin
   */

  import { fly } from "svelte/transition";
  import Icon from "@iconify/svelte";
  import { onMount, onDestroy } from "svelte";

  export let options = [];
  export let selVal;
  let isOpen = false;
  let label = "Newest First";

  const updateSelLabel = () => {
    const selectedOpt = options.find((option) => option.value === selVal);
    if (selectedOpt) {
      label = selectedOpt.label;
      return;
    }
    if (options.length > 0) {
      selVal = options[0].value;
      label = options[0].label;
    }
  };
  $: if (options.length > 0 || selVal) updateSelLabel();

  const toggleDropdown = () => (isOpen = !isOpen);

  const selOption = (optionVal) => {
    selVal = optionVal;
    updateSelLabel();
    isOpen = false;
  };

  const handleClickOutside = (event) => {
    if (isOpen && !event.target.closest(".custom-select")) isOpen = false;
  };

  onMount(() => {
    document.addEventListener("click", handleClickOutside);
  });

  onDestroy(() => {
    document.removeEventListener("click", handleClickOutside);
  });
</script>

<div class="custom-select" class:open={isOpen}>
  <!-- Select Box -->
  <button class="selected-display" on:click={toggleDropdown}>
    <span>{label}</span>
    <Icon class="dropdown-icon" icon="mdi:chevron-down" />
  </button>

  <!-- Select Dropdown -->
  {#if isOpen}
    <ul class="options-list" transition:fly={{ y: -5, duration: 150 }}>
      {#each options as option (option.value)}
        <!-- svelte-ignore a11y-click-events-have-key-events -->
        <!-- svelte-ignore a11y-no-noninteractive-element-interactions -->
        <li
          class="option-item"
          class:selected={option.value === selVal}
          on:click={() => selOption(option.value)}
        >
          {option.label}
          {#if option.value === selVal}
            <Icon class="check-icon" icon="mdi:check" />
          {/if}
        </li>
      {/each}
    </ul>
  {/if}
</div>

<style>
  .custom-select {
    position: relative;
    width: 100%;
    z-index: 10;

    &.open {
      & .selected-display {
        & .dropdown-icon {
          transform: rotate(180deg);
        }
      }
    }

    & .selected-display {
      display: flex;
      align-items: center;
      justify-content: space-between;

      width: 100%;
      padding: 0.3rem 0.5rem;
      border: 0;
      border-radius: 0.5rem;
      background-color: var(--input-background);

      font-size: 1rem;
      cursor: pointer;
      text-align: left;
      outline: none;
      transition: all 0.2s ease-in-out;

      & .dropdown-icon {
        font-size: 1.5em;
        transform: rotate(0deg);
        transition: transform 0.2s ease-in-out;
      }
    }

    & .options-list {
      position: absolute;
      top: calc(100% + 0.2rem);
      left: 0;
      width: 100%;
      background-color: white;
      border-radius: 0.5rem;
      list-style: none;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);

      & .option-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0.5rem 0.8rem;
        cursor: pointer;
        font-size: 1rem;
        transition: background-color 0.2s;

        &:hover {
          background-color: #f0f0f0;
        }

        &.selected {
          background-color: var(--input-background);
          font-weight: 500;
        }

        & .check-icon {
          font-size: 1.2em;
        }
      }
    }
  }
</style>
