<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import PromptLine from '../components/PromptLine.vue';
import CmdLink from '../components/CmdLink.vue';
import SnakeGame from '../components/SnakeGame.vue';

const { t } = useI18n();
</script>

<template>
    <div class="mx-auto max-w-4xl px-5">
        <header class="pt-12">
            <CmdLink to="/">{{ t('snake.back') }}</CmdLink>
            <PromptLine class="mt-8" path="~/.secret" command="./snake.sh" />
            <h1 class="mt-6 text-[clamp(1.6rem,5vw,2.25rem)] font-bold">{{ t('snake.heading') }}</h1>
            <p class="mt-3 mb-10 max-w-[68ch] text-muted">{{ t('snake.intro') }}</p>
        </header>
        <SnakeGame />
    </div>
</template>
