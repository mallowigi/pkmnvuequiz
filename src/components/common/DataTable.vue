<script setup lang="ts">
/**
 * Rounded table with a themed header row and striped body rows (leaderboards style).
 *
 * Slots:
 * - `head`: the header cells (`<th>`), rendered inside `<thead><tr>`
 * - default: the body rows (`<tr>`), rendered inside `<tbody>`
 */
</script>

<template>
  <div class="table-container">
    <table class="data-table">
      <thead>
        <tr>
          <slot name="head" />
        </tr>
      </thead>

      <tbody>
        <slot />
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.table-container {
  width: 100%;
  overflow-x: auto;
  background-color: var(--text-inverted);
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);

  .mobile & {
    scrollbar-width: none;
  }
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  color: var(--text);
  font-size: 15px;

  & :deep(th),
  & :deep(td) {
    padding: 10px 14px;
    text-align: left;
    vertical-align: middle;
    white-space: nowrap;
  }

  & thead {
    background-color: var(--type-btn-color, var(--primary));
    color: white;
  }

  & :deep(th) {
    font-weight: 500;
    letter-spacing: 0.5px;
  }

  & :deep(tbody tr) {
    border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  }

  & :deep(tbody tr:last-child) {
    border-bottom: none;
  }

  & :deep(tbody tr:nth-of-type(even)) {
    background-color: rgba(0, 0, 0, 0.2);
  }

  .mobile & {
    font-size: 12px;

    & :deep(th),
    & :deep(td) {
      padding: 8px 10px;
    }
  }
}
</style>
