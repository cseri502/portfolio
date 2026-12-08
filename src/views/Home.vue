<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { Icon } from '@iconify/vue';
import SectionTitle from '../components/SectionTitle.vue';
import PromptLine from '../components/PromptLine.vue';
import CmdLink from '../components/CmdLink.vue';
import TagList from '../components/TagList.vue';
import ToggleChip from '../components/ToggleChip.vue';
import { useLang } from '../composables/useLang';
import skills from '../data/skills.json';
import spokenLanguages from '../data/languages.json';
import education from '../data/education.json';
import certificates from '../data/certificates.json';
import projects from '../data/projects.json';
import contacts from '../data/contacts.json';

/** Ids from projects.json shown under "projects" on the home page, in this order. */
const FEATURED_PROJECT_IDS = [1, 3, 7, 6];

const { t, tm, rt } = useI18n();
const lang = useLang();

const localizedList = (key: 'about.paragraphs' | 'academy.topics') =>
    computed(() => (tm(key) as unknown[]).map((p) => rt(p as string)));
const aboutParagraphs = localizedList('about.paragraphs');
const academyTopics = localizedList('academy.topics');

const sortedEducation = [...education].sort((a, b) => b.start - a.start);

const certCategory = ref('all');
const visibleCertificates = computed(() =>
    certificates.items
        .filter((c) => certCategory.value === 'all' || c.category === certCategory.value)
        .sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || a.name.localeCompare(b.name)),
);

const CERT_PREVIEW = 5;
const certsExpanded = ref(false);
const shownCertificates = computed(() =>
    certsExpanded.value ? visibleCertificates.value : visibleCertificates.value.slice(0, CERT_PREVIEW),
);
const hiddenCertCount = computed(() => visibleCertificates.value.length - CERT_PREVIEW);

function toggleCerts() {
    certsExpanded.value = !certsExpanded.value;
    // Collapsing from far down the table would leave the reader below the section.
    if (!certsExpanded.value) {
        const title = document.getElementById('certificates-title');
        if (title && title.getBoundingClientRect().top < 0) title.scrollIntoView({ behavior: 'smooth' });
    }
}

const featured = FEATURED_PROJECT_IDS.map((id) => projects.find((p) => p.id === id)).filter((p) => p !== undefined);
</script>

<template>
    <div class="mx-auto max-w-4xl px-5">
        <section class="pt-20 pb-4" aria-labelledby="hero-title">
            <PromptLine path="~" command="whoami" />
            <h1 id="hero-title" class="text-[clamp(2rem,7vw,3.5rem)] leading-tight font-bold tracking-tight">
                {{ t('hero.name') }}
            </h1>
            <p class="mt-3 text-lg">
                <span class="text-muted" aria-hidden="true">// </span>{{ t('hero.role')
                }}<span
                    class="ml-1 inline-block h-[1.1em] w-[0.6em] animate-blink bg-orange align-text-bottom motion-reduce:animate-none"
                    aria-hidden="true"
                ></span>
            </p>
            <p class="mt-8 flex flex-wrap gap-x-6 gap-y-3">
                <CmdLink to="/projects">{{ t('hero.projects') }}</CmdLink>
                <CmdLink to="/#contact">{{ t('hero.contact') }}</CmdLink>
            </p>
        </section>

        <section id="about" class="pt-18" aria-labelledby="about-title">
            <SectionTitle id="about-title" :index="1" :title="t('about.title')" />
            <div class="max-w-[68ch] space-y-4">
                <p v-for="(paragraph, i) in aboutParagraphs" :key="i">{{ paragraph }}</p>
            </div>
        </section>

        <section id="skills" class="pt-18" aria-labelledby="skills-title">
            <SectionTitle id="skills-title" :index="2" :title="t('skills.title')" />

            <dl class="divide-y divide-dashed divide-line border-y border-line">
                <div
                    v-for="(items, group) in skills"
                    :key="group"
                    class="grid gap-x-6 gap-y-3 py-4 md:grid-cols-[16ch_1fr]"
                >
                    <dt class="text-sm text-muted md:pt-2">
                        <span class="text-orange" aria-hidden="true">// </span>{{ t(`skills.groups.${group}`) }}
                    </dt>
                    <dd>
                        <ul class="flex flex-wrap gap-2">
                            <li
                                v-for="skill in items"
                                :key="skill.name"
                                class="flex items-center gap-2.5 border border-line bg-paper-2 px-2.5 py-1.5 text-sm transition-[translate,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0_var(--color-orange)] motion-reduce:transition-none"
                            >
                                <span class="size-5 shrink-0"><Icon :icon="skill.icon" class="size-full" /></span>
                                {{ skill.name }}
                            </li>
                        </ul>
                    </dd>
                </div>
            </dl>

            <section class="mt-9" aria-labelledby="spoken-title">
                <h3 id="spoken-title" class="mb-3 font-bold before:text-orange before:content-['##_']">
                    {{ t('skills.spokenTitle') }}
                </h3>
                <dl class="grid grid-cols-[max-content_1fr] gap-x-[2ch] gap-y-1">
                    <template v-for="spoken in spokenLanguages" :key="spoken.name.en">
                        <dt class="text-muted after:content-[':']">{{ spoken.name[lang] }}</dt>
                        <dd>{{ spoken.level[lang] }}</dd>
                    </template>
                </dl>
            </section>
        </section>

        <section id="education" class="pt-18" aria-labelledby="education-title">
            <SectionTitle id="education-title" :index="3" :title="t('education.title')" />
            <ol class="border-l border-line">
                <li
                    v-for="item in sortedEducation"
                    :key="item.start"
                    class="relative pb-8 pl-7 before:absolute before:top-[0.55em] before:-left-[5px] before:size-[9px] before:bg-orange before:content-[''] last:pb-0"
                >
                    <article>
                        <p class="text-sm text-orange">
                            <time :datetime="String(item.start)">{{ item.start }}</time>
                            <span class="text-muted"> &ndash; </span>
                            <time v-if="item.end" :datetime="String(item.end)">{{ item.end }}</time>
                            <template v-else>{{ t('education.present') }}</template>
                        </p>
                        <h3 class="mt-0.5 text-[1.05rem] font-bold">{{ item.degree[lang] }}</h3>
                        <p class="text-muted">@ {{ item.institution[lang] }}</p>
                        <p class="mt-2 max-w-[68ch]">{{ item.description[lang] }}</p>
                    </article>
                </li>
            </ol>
        </section>

        <section id="academy" class="pt-18" aria-labelledby="academy-title">
            <SectionTitle id="academy-title" :index="4" :title="t('academy.title')" />
            <p class="max-w-[68ch]">{{ t('academy.intro', { semester: t('academy.semester') }) }}</p>

            <article class="mt-6 border-l-2 border-orange pl-5">
                <h3 class="text-[1.05rem] font-bold">
                    {{ t('academy.role') }} <span class="font-normal text-muted">&middot;</span> {{ t('academy.course') }}
                </h3>
                <p class="text-muted">@ {{ t('academy.where') }}</p>

                <h4 class="mt-4 mb-2 text-sm font-bold before:text-orange before:content-['##_']">
                    {{ t('academy.semester') }}
                </h4>
                <ul class="max-w-[68ch] space-y-1.5">
                    <li
                        v-for="topic in academyTopics"
                        :key="topic"
                        class="relative pl-[2ch] before:absolute before:left-0 before:text-orange before:content-['-']"
                    >
                        {{ topic }}
                    </li>
                </ul>
            </article>
        </section>

        <section id="certificates" class="pt-18" aria-labelledby="certificates-title">
            <SectionTitle id="certificates-title" :index="5" :title="t('certificates.title')" />

            <ul class="flex flex-wrap gap-2" :aria-label="t('certificates.filter')">
                <li v-for="category in certificates.categories" :key="category">
                    <ToggleChip :pressed="certCategory === category" @click="certCategory = category">
                        {{ t(`certificates.categories.${category}`) }}
                    </ToggleChip>
                </li>
            </ul>

            <div class="mt-5 overflow-x-auto">
                <table class="w-full border-collapse text-left">
                    <caption class="sr-only">
                        {{ t('certificates.caption') }}
                    </caption>
                    <thead>
                        <tr class="border-b border-line text-muted">
                            <th scope="col" class="py-2 pr-4 font-medium">{{ t('certificates.columns.year') }}</th>
                            <th scope="col" class="py-2 pr-4 font-medium">{{ t('certificates.columns.name') }}</th>
                            <th scope="col" class="py-2 font-medium">{{ t('certificates.columns.issuer') }}</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-dashed divide-line">
                        <tr v-for="cert in shownCertificates" :key="cert.name" class="align-top">
                            <td class="w-[6ch] py-2 pr-4 whitespace-nowrap text-orange">{{ cert.year ?? '----' }}</td>
                            <td class="py-2 pr-4">
                                <a
                                    v-if="cert.file"
                                    :href="`/certificates/${cert.file}`"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    >{{ cert.name }}<span class="sr-only"> {{ t('certificates.opensPdf') }}</span></a
                                >
                                <template v-else>{{ cert.name }}</template>
                            </td>
                            <td class="py-2 whitespace-nowrap text-muted">{{ cert.issuer }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <p v-if="hiddenCertCount > 0" class="mt-4">
                <button
                    type="button"
                    class="cursor-pointer font-medium text-ink before:text-orange before:content-['>_'] hover:bg-ink hover:text-paper"
                    :aria-expanded="certsExpanded"
                    @click="toggleCerts"
                >
                    {{ certsExpanded ? t('certificates.showLess') : t('certificates.showAll', { n: hiddenCertCount }) }}
                </button>
            </p>
        </section>

        <section id="projects" class="pt-18" aria-labelledby="projects-title">
            <SectionTitle id="projects-title" :index="6" :title="t('projects.title')" />
            <p class="text-muted">{{ t('projects.featured') }}</p>

            <ul class="divide-y divide-dashed divide-line">
                <li v-for="project in featured" :key="project.id">
                    <article class="py-6">
                        <h3 class="text-lg font-bold">
                            <router-link :to="`/projects/${project.id}`">{{ project.title }}</router-link>
                        </h3>
                        <p class="mt-2 max-w-[68ch]">{{ project.description[lang] }}</p>
                        <TagList :tags="project.tags" />
                    </article>
                </li>
            </ul>

            <p class="mt-6">
                <CmdLink to="/projects">{{ t('projects.viewAll') }}</CmdLink>
            </p>
        </section>

        <section id="contact" class="pt-18" aria-labelledby="contact-title">
            <SectionTitle id="contact-title" :index="7" :title="t('contact.title')" />
            <p>{{ t('contact.intro') }}</p>
            <dl class="mt-5 grid grid-cols-[10ch_1fr] gap-y-1.5">
                <template v-for="contact in contacts" :key="contact.label">
                    <dt class="text-muted">{{ contact.label }}</dt>
                    <dd>
                        <a :href="contact.href" target="_blank" rel="noopener noreferrer">{{ contact.display }}</a>
                    </dd>
                </template>
            </dl>
        </section>

        <aside class="mt-24 border-t border-dashed border-line pt-8 text-center" :aria-label="t('snake.teaserLabel')">
            <p class="text-muted"><span class="text-orange" aria-hidden="true">// </span>{{ t('snake.title') }}</p>
            <p class="mt-3">
                <CmdLink to="/snake">{{ t('snake.teaser') }}</CmdLink>
            </p>
        </aside>
    </div>
</template>
