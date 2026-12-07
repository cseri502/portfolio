<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import StlViewer from '../components/StlViewer.vue';
import { useI18n } from 'vue-i18n';
import { useLang } from '../composables/useLang';
import CmdLink from '../components/CmdLink.vue';
import TagList from '../components/TagList.vue';
import models from '../data/models.json';

const { t } = useI18n();
const lang = useLang();
const route = useRoute();

const model = computed(() => models.find((m) => m.id === Number(route.params.id)));
const state = ref<'loading' | 'ready' | 'error'>('loading');

watch(model, () => (state.value = 'loading'));
</script>

<template>
    <article v-if="model" class="mx-auto max-w-page px-5">
        <header class="pt-12">
            <CmdLink :to="{ path: '/projects', query: { tab: 'models' } }">{{ t('projects.back') }}</CmdLink>
            <h1 class="mt-6 text-[clamp(1.6rem,5vw,2.25rem)] font-bold">{{ model.title }}</h1>
            <TagList :tags="model.tags" />
        </header>

        <figure class="mt-8">
            <div class="relative h-[min(65vh,34rem)] border border-line bg-paper-2">
                <StlViewer
                    :src="model.stlFile"
                    :label="t('models.viewer', { title: model.title })"
                    @loaded="state = 'ready'"
                    @error="state = 'error'"
                />
                <p
                    v-if="state !== 'ready'"
                    class="pointer-events-none absolute inset-0 grid place-items-center text-muted"
                    role="status"
                >
                    {{ state === 'loading' ? t('models.loading') : t('models.error') }}
                </p>
            </div>
            <figcaption class="mt-2 text-xs text-muted">
                <span class="pointer-coarse:hidden">{{ t('models.controlsPointer') }}</span>
                <span class="hidden pointer-coarse:inline">{{ t('models.controlsTouch') }}</span>
            </figcaption>
        </figure>

        <section class="mt-10" aria-labelledby="overview-title">
            <h2 id="overview-title" class="mb-3.5 font-bold before:text-orange before:content-['##_']">{{ t('projects.overview') }}</h2>
            <p class="max-w-[68ch]">{{ model.description[lang] }}</p>
        </section>

        <section class="mt-10" aria-labelledby="specs-title">
            <h2 id="specs-title" class="mb-3.5 font-bold before:text-orange before:content-['##_']">{{ t('models.specs') }}</h2>
            <dl class="grid grid-cols-[max-content_1fr] gap-x-[2ch] gap-y-1 [&_dt]:text-muted [&_dt]:after:content-[':']">
                <dt>{{ t('models.dimensions') }}</dt>
                <dd>
                    {{ model.dimensions.width }} &times; {{ model.dimensions.height }} &times;
                    {{ model.dimensions.depth }} {{ model.dimensions.unit }}
                </dd>
                <dt>{{ t('models.layerHeight') }}</dt>
                <dd>{{ model.printSettings.layerHeight }} mm</dd>
                <dt>{{ t('models.infill') }}</dt>
                <dd>{{ model.printSettings.infill }}%</dd>
                <dt>{{ t('models.printTime') }}</dt>
                <dd>{{ model.printSettings.printTime }}</dd>
            </dl>
        </section>

        <p class="mt-8 flex flex-wrap gap-4 border-y border-dashed border-line py-3">
            <a :href="model.stlFile" download class="inline-block border border-ink bg-ink px-4 py-1.5 font-medium text-paper no-underline hover:border-orange hover:bg-orange hover:text-black">{{ t('models.download') }} &darr;</a>
        </p>
    </article>
</template>
