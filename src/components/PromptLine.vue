<script setup lang="ts">
defineProps<{ path: string; command: string }>();
</script>

<template>
    <p class="mb-4 text-muted" aria-hidden="true">
        <span class="text-teal">guest@withdavid</span>:<span class="text-orange">{{ path }}</span>$ {{ command }}
    </p>
</template>
