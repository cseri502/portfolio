<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useLang } from '../composables/useLang';
import PromptLine from '../components/PromptLine.vue';
import CmdLink from '../components/CmdLink.vue';
import TagList from '../components/TagList.vue';
import ToggleChip from '../components/ToggleChip.vue';
import projects from '../data/projects.json';
import models from '../data/models.json';

type Tab = 'software' | 'models';

const { t } = useI18n();
const lang = useLang();
const route = useRoute();
const router = useRouter();

// The active tab lives in the URL (?tab=models) so detail pages can link back to it.
const tab = computed<Tab>(() => (route.query.tab === 'models' ? 'models' : 'software'));
const tag = ref('');

watch(tab, () => (tag.value = ''));

function setTab(next: Tab) {
    router.replace({ query: next === 'models' ? { tab: 'models' } : {} });
}

function toggleTag(name: string) {
    tag.value = tag.value === name ? '' : name;
}

/** Tags of the active tab with their usage count, most used first (feeds the tag <select>). */
const tagOptions = computed(() => {
    const counts = new Map<string, number>();
    const items = tab.value === 'software' ? projects : models;
    for (const name of items.map((item) => item.tags).flat()) counts.set(name, (counts.get(name) ?? 0) + 1);
    return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
});

const visibleProjects = computed(() => projects.filter((p) => !tag.value || p.tags.includes(tag.value)));
const visibleModels = computed(() => models.filter((m) => !tag.value || m.tags.includes(tag.value)));
const count = computed(() =>
    tab.value === 'software' ? visibleProjects.value.length : visibleModels.value.length,
);
</script>

<template>
    <div class="mx-auto max-w-page px-5">
        <header class="pt-12">
            <PromptLine path="~/projects" command="ls" />
            <h1 class="mt-6 text-[clamp(1.6rem,5vw,2.25rem)] font-bold">{{ t('projects.page.title') }}</h1>
            <p class="mt-3 max-w-[68ch] text-muted">{{ t('projects.page.subtitle') }}</p>
        </header>

        <div
            class="mt-8 flex flex-col gap-x-6 gap-y-3 border-y border-dashed border-line py-3 md:flex-row md:items-center md:justify-between"
        >
            <ul class="flex flex-wrap gap-2" :aria-label="t('projects.page.title')">
                <li>
                    <ToggleChip :pressed="tab === 'software'" @click="setTab('software')">{{ t('projects.page.types.software') }} ({{ projects.length }})</ToggleChip>
                </li>
                <li>
                    <ToggleChip :pressed="tab === 'models'" @click="setTab('models')">{{ t('projects.page.types.models') }} ({{ models.length }})</ToggleChip>
                </li>
            </ul>

            <p class="flex items-center gap-3">
                <label for="tag-filter" class="text-muted after:content-[':']">{{ t('projects.page.tagLabel') }}</label>
                <span
                    class="relative flex-1 after:pointer-events-none after:absolute after:top-1/2 after:right-2.5 after:-translate-y-1/2 after:text-orange after:content-['▾'] md:flex-none"
                >
                    <select
                        id="tag-filter"
                        v-model="tag"
                        class="w-full min-w-[14ch] cursor-pointer appearance-none border border-line bg-paper-2 py-1.5 pr-8 pl-2.5 focus-visible:border-orange focus-visible:outline-none"
                    >
                        <option value="">{{ t('projects.page.allTags') }}</option>
                        <option v-for="[name, n] in tagOptions" :key="name" :value="name">
                            #{{ name.toLowerCase() }} ({{ n }})
                        </option>
                    </select>
                </span>
            </p>
        </div>

        <p class="mt-4 text-sm text-muted" aria-live="polite">{{ t('projects.page.count', count) }}</p>

        <ul v-if="tab === 'software'" class="divide-y divide-dashed divide-line">
            <li v-for="project in visibleProjects" :key="project.id">
                <article class="py-6">
                    <h2 class="text-lg font-bold">
                        <router-link :to="`/projects/${project.id}`">{{ project.title }}</router-link>
                    </h2>
                    <p class="mt-2 max-w-[68ch]">{{ project.description[lang] }}</p>
                    <TagList :tags="project.tags" :active="tag" clickable @toggle="toggleTag" />
                    <p class="mt-3.5 flex flex-wrap gap-x-6 gap-y-1">
                        <CmdLink :to="`/projects/${project.id}`">{{ t('projects.details') }}</CmdLink>
                        <a v-if="project.github" :href="project.github" target="_blank" rel="noopener noreferrer">
                            {{ t('projects.source') }}
                        </a>
                        <a v-if="project.demo" :href="project.demo" target="_blank" rel="noopener noreferrer">
                            {{ t('projects.demo') }}
                        </a>
                    </p>
                </article>
            </li>
        </ul>

        <ul v-else class="divide-y divide-dashed divide-line">
            <li v-for="model in visibleModels" :key="model.id">
                <article class="py-6">
                    <header class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <h2 class="text-lg font-bold">
                            <router-link :to="`/models/${model.id}`">{{ model.title }}</router-link>
                        </h2>
                        <p class="text-sm text-muted">
                            {{ model.dimensions.width }} &times; {{ model.dimensions.height }} &times;
                            {{ model.dimensions.depth }} {{ model.dimensions.unit }}
                        </p>
                    </header>
                    <p class="mt-2 max-w-[68ch]">{{ model.description[lang] }}</p>
                    <TagList :tags="model.tags" :active="tag" clickable @toggle="toggleTag" />
                    <p class="mt-3.5 flex flex-wrap gap-x-6 gap-y-1">
                        <CmdLink :to="`/models/${model.id}`">{{ t('models.view') }}</CmdLink>
                        <a :href="model.stlFile" download>{{ t('models.download') }}</a>
                    </p>
                </article>
            </li>
        </ul>

        <p v-if="count === 0" class="py-12 text-muted">{{ t('projects.page.empty') }}</p>
    </div>
</template>
