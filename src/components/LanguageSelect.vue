<script setup lang="ts">
import { ref, useTemplateRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { Icon } from '@iconify/vue';
import { onClickOutside } from '@vueuse/core';
import { LANGUAGES, type Language } from '../i18n';

const OPTIONS: Record<Language, { name: string; icon: string }> = {
    en: { name: 'English', icon: 'twemoji:flag-united-kingdom' },
    hu: { name: 'Magyar', icon: 'twemoji:flag-hungary' },
    de: { name: 'Deutsch', icon: 'twemoji:flag-germany' },
};

const { t, locale } = useI18n();

const root = useTemplateRef<HTMLElement>('root');
const trigger = useTemplateRef<HTMLButtonElement>('trigger');
const open = ref(false);

function close() {
    open.value = false;
}

function select(lang: Language) {
    locale.value = lang;
    close();
    trigger.value?.focus();
}

function onEscape(event: KeyboardEvent) {
    if (!open.value) return;
    event.stopPropagation(); // keep the surrounding mobile menu open
    close();
    trigger.value?.focus();
}

function onFocusOut(event: FocusEvent) {
    // Safari doesn't focus clicked buttons, so a null target doesn't mean focus left the dropdown.
    if (event.relatedTarget && !root.value?.contains(event.relatedTarget as Node)) close();
}

onClickOutside(root, close);
</script>

<template>
    <div ref="root" class="relative" @keydown.esc="onEscape" @focusout="onFocusOut">
        <button
            ref="trigger"
            type="button"
            class="flex cursor-pointer items-center gap-2 border border-line bg-paper-2 px-2.5 py-1 hover:border-orange"
            aria-controls="language-list"
            :aria-expanded="open"
            :aria-label="`${t('nav.language')}: ${OPTIONS[locale as Language].name}`"
            @click="open = !open"
        >
            <Icon :icon="OPTIONS[locale as Language].icon" class="size-5" aria-hidden="true" />
            <span class="hidden sm:inline">{{ locale }}</span>
            <span class="text-orange" aria-hidden="true">{{ open ? '▴' : '▾' }}</span>
        </button>

        <ul
            v-show="open"
            id="language-list"
            class="absolute top-full right-0 z-30 mt-1 min-w-40 border border-line bg-paper"
        >
            <li v-for="lang in LANGUAGES" :key="lang">
                <button
                    type="button"
                    :lang="lang"
                    :aria-current="locale === lang ? 'true' : undefined"
                    class="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper aria-[current=true]:not-hover:not-focus-visible:bg-paper-2"
                    @click="select(lang)"
                >
                    <Icon :icon="OPTIONS[lang].icon" class="size-5" aria-hidden="true" />
                    {{ OPTIONS[lang].name }}
                </button>
            </li>
        </ul>
    </div>
</template>
