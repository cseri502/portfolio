<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import RetroStripes from './RetroStripes.vue';

const { t } = useI18n();

function toTop() {
    window.scrollTo({ top: 0 });
}
</script>

<template>
    <footer>
        <RetroStripes />
        <div class="mx-auto flex max-w-page flex-wrap justify-between gap-x-6 gap-y-2 px-5 pt-5 pb-7 text-sm text-muted">
            <p>/* {{ t('footer.text') }} */</p>
            <a href="#" @click.prevent="toTop">{{ t('footer.top') }} &uarr;</a>
        </div>
    </footer>
</template>
