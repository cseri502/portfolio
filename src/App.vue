<script setup lang="ts">
import { useTemplateRef } from 'vue';
import SiteHeader from './components/SiteHeader.vue';
import SiteFooter from './components/SiteFooter.vue';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();
const main = useTemplateRef<HTMLElement>('main');

// Hash routing owns the URL fragment, so move focus manually.
function skipToContent() {
    main.value?.focus();
}
</script>

<template>
    <a
        href="#main"
        class="absolute top-[-10rem] left-4 z-30 bg-ink px-4 py-2 text-paper focus:top-4"
        @click.prevent="skipToContent">{{ t('nav.skip') }}</a>
    <SiteHeader />
    <main id="main" ref="main" tabindex="-1" class="pb-20 focus:outline-none">
        <router-view />
    </main>
    <SiteFooter />
</template>
