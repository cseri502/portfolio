<script setup lang="ts">
defineProps<{ pressed: boolean }>();
</script>

<template>
    <button
        type="button"
        :aria-pressed="pressed"
        class="cursor-pointer px-1.5 py-0.5 text-muted before:content-['['] after:content-[']'] hover:text-ink aria-pressed:bg-ink aria-pressed:text-paper"
    >
        <slot />
    </button>
</template>
