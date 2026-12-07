<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { onClickOutside, onKeyStroke } from '@vueuse/core';
import { LANGUAGES } from '../i18n';
import { isDark, toggleDark } from '../theme';
import RetroStripes from './RetroStripes.vue';
import ToggleChip from './ToggleChip.vue';

const { t, locale } = useI18n();
const route = useRoute();

const header = useTemplateRef<HTMLElement>('header');
const menuOpen = ref(false);

const links = computed(() => [
    { to: '/#about', label: t('nav.items.about') },
    { to: '/#skills', label: t('nav.items.skills') },
    { to: '/#education', label: t('nav.items.education') },
    { to: '/#academy', label: t('nav.items.academy') },
    { to: '/#certificates', label: t('nav.items.certificates') },
    { to: '/projects', label: t('nav.items.projects') },
    { to: '/#contact', label: t('nav.items.contact') },
]);

const isActive = (to: string) => to === '/projects' && route.path.startsWith('/projects');

function closeMenu() {
    menuOpen.value = false;
}

watch(() => route.fullPath, closeMenu);
onKeyStroke('Escape', closeMenu);
onClickOutside(header, closeMenu);
</script>

<template>
    <!-- Small screens: sticky header, links behind a [menu] toggle in a panel capped at the screen height.
         md+: static header, brand + controls on the first row, links on the second. -->
    <header id="site-header" ref="header" class="sticky top-0 z-20 border-b border-line bg-paper md:static">
        <div class="mx-auto flex max-w-page flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4">
            <router-link to="/" class="font-bold text-ink no-underline hover:bg-transparent hover:text-orange">
                ~/dávid<span class="text-orange" aria-hidden="true">_</span>
            </router-link>

            <button
                type="button"
                class="cursor-pointer px-2.5 py-1.5 before:content-['['] after:content-[']'] md:hidden"
                aria-controls="site-menu"
                :aria-expanded="menuOpen"
                @click="menuOpen = !menuOpen"
            >
                {{ menuOpen ? t('nav.close') : t('nav.menu') }}
            </button>

            <div
                id="site-menu"
                :class="menuOpen ? 'block' : 'hidden'"
                class="absolute inset-x-0 top-full max-h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain border-b border-line bg-paper px-5 pb-4 md:contents"
            >
                <nav class="md:order-3 md:w-full" :aria-label="t('nav.primary')">
                    <ul class="md:flex md:flex-wrap md:gap-x-6 md:gap-y-1">
                        <li v-for="link in links" :key="link.to" class="border-t border-dashed border-line md:border-0">
                            <router-link
                                :to="link.to"
                                :class="isActive(link.to) ? 'text-orange' : 'text-ink'"
                                class="block px-1 py-3 text-[1.05rem] no-underline before:text-muted before:content-['./'] hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper md:inline md:p-0 md:text-base md:hover:bg-transparent md:hover:text-orange md:focus-visible:bg-transparent md:focus-visible:text-orange"
                                @click="closeMenu"
                            >
                                {{ link.label }}
                            </router-link>
                        </li>
                    </ul>
                </nav>

                <div
                    class="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-line pt-3.5 md:border-0 md:pt-0 md:text-sm"
                >
                    <ul class="flex flex-wrap gap-2" :aria-label="t('nav.language')">
                        <li v-for="lang in LANGUAGES" :key="lang">
                            <ToggleChip :lang="lang" :pressed="locale === lang" @click="locale = lang">
                                {{ lang }}
                            </ToggleChip>
                        </li>
                    </ul>
                    <ToggleChip :aria-label="t('nav.theme')" :pressed="isDark" @click="toggleDark()">
                        {{ isDark ? t('nav.themeDark') : t('nav.themeLight') }}
                    </ToggleChip>
                </div>
            </div>
        </div>
        <RetroStripes />
    </header>
</template>
