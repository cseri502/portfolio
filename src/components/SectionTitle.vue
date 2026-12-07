<script setup lang="ts">
defineProps<{
    id: string;
    index: number;
    title: string;
}>();
</script>

<template>
    <h2
        :id="id"
        class="mb-7 flex items-baseline gap-3 text-[1.05rem] font-bold lowercase after:flex-1 after:-translate-y-1 after:border-b after:border-dashed after:border-muted after:content-['']"
    >
        <span class="font-normal text-orange" aria-hidden="true">{{ String(index).padStart(2, '0') }}.</span>
        <span>{{ title }}</span>
    </h2>
</template>
