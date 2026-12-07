<script setup lang="ts">
defineProps<{
    tags: string[];
    /** Currently selected filter tag; highlighted when `clickable`. */
    active?: string;
    /** Render tags as buttons that emit `toggle` (used by the projects filter). */
    clickable?: boolean;
}>();

const emit = defineEmits<{ toggle: [tag: string] }>();
</script>

<template>
    <ul class="mt-2.5 flex flex-wrap gap-x-4 gap-y-0.5 text-sm text-teal">
        <li v-for="tag in tags" :key="tag">
            <button
                v-if="clickable"
                type="button"
                :aria-pressed="active === tag"
                class="group cursor-pointer px-0.5 underline-offset-3 hover:underline aria-pressed:bg-teal aria-pressed:text-paper"
                @click="emit('toggle', tag)"
            >
                <span class="text-muted group-aria-pressed:text-paper">#</span>{{ tag.toLowerCase() }}
            </button>
            <template v-else><span class="text-muted">#</span>{{ tag.toLowerCase() }}</template>
        </li>
    </ul>
</template>
