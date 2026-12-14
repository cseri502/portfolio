<template>
    <div aria-hidden="true">
        <div v-for="stripe in stripes" :key="stripe" class="h-2" :class="stripe"></div>
    </div>
</template>

<script setup lang="ts">
const stripes = ['bg-[rgb(200,35,55)]', 'bg-[rgb(224,98,54)]', 'bg-[rgb(215,171,97)]', 'bg-[rgb(47,76,121)]'];
</script>
