<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useLang } from '../composables/useLang';
import CmdLink from '../components/CmdLink.vue';
import TagList from '../components/TagList.vue';
import projects from '../data/projects.json';

const { t } = useI18n();
const lang = useLang();
const route = useRoute();

const project = computed(() => projects.find((p) => p.id === Number(route.params.id)));
</script>

<template>
    <article v-if="project" class="mx-auto max-w-page px-5">
        <header class="pt-12">
            <CmdLink to="/projects">{{ t('projects.back') }}</CmdLink>
            <h1 class="mt-6 text-[clamp(1.6rem,5vw,2.25rem)] font-bold">{{ project.title }}</h1>
            <TagList :tags="project.tags" />
        </header>

        <figure v-if="project.image" class="mt-8 border border-line bg-paper-2">
            <img
                :src="project.image"
                :alt="t('projects.screenshot', { title: project.title })"
                class="w-full"
                loading="lazy"
                decoding="async"
            />
        </figure>

        <section class="mt-10" aria-labelledby="overview-title">
            <h2 id="overview-title" class="mb-3.5 font-bold before:text-orange before:content-['##_']">{{ t('projects.overview') }}</h2>
            <p class="max-w-[68ch]">{{ project.description[lang] }}</p>
        </section>

        <section class="mt-10" aria-labelledby="features-title">
            <h2 id="features-title" class="mb-3.5 font-bold before:text-orange before:content-['##_']">{{ t('projects.features') }}</h2>
            <ul class="space-y-1.5">
                <li
                    v-for="feature in project.features[lang]"
                    :key="feature"
                    class="relative pl-[2ch] before:absolute before:left-0 before:text-orange before:content-['-']"
                >
                    {{ feature }}
                </li>
            </ul>
        </section>

        <p class="mt-8 flex flex-wrap gap-4 border-y border-dashed border-line py-3">
            <a v-if="project.github" :href="project.github" target="_blank" rel="noopener noreferrer" class="inline-block border border-ink px-4 py-1.5 font-medium text-ink no-underline hover:bg-ink hover:text-paper">
                {{ t('projects.source') }} &nearr;
            </a>
            <a v-if="project.demo" :href="project.demo" target="_blank" rel="noopener noreferrer" class="inline-block border border-ink bg-ink px-4 py-1.5 font-medium text-paper no-underline hover:border-orange hover:bg-orange hover:text-black">
                {{ t('projects.demo') }} &nearr;
            </a>
        </p>
    </article>
</template>
