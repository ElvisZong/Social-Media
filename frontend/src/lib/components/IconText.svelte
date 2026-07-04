<script>
  /**
   * Icon Text Button
   *
   * Overall base
   * @author Nathan Naylin
   */

  import Icon from "@iconify/svelte";

  export let icon = "mdi-light:heart";
  export let text = "";
</script>

<div class="icon-container">
  <Icon class="icon" {icon} />
  <span>{text}</span>
</div>

<style>
  .icon-container {
    display: flex;
    align-items: center;
    gap: 0.3rem;

    & .icon {
      font-size: 1.5rem;
      color: var(--primary);
    }
  }
</style>
