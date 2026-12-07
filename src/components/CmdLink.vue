<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router';

defineProps<{ to: RouteLocationRaw }>();
</script>

<template>
    <router-link
        :to="to"
        class="font-medium text-ink no-underline before:text-orange before:content-['>_'] hover:bg-ink hover:text-paper"
    >
        <slot />
    </router-link>
</template>
