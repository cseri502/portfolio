import { watchEffect } from 'vue';
import { createI18n } from 'vue-i18n';
import en from './locales/en.json';
import hu from './locales/hu.json';
import de from './locales/de.json';

export const LANGUAGES = ['en', 'hu', 'de'] as const;
export type Language = (typeof LANGUAGES)[number];

type MessageSchema = typeof en;

// Gives `t('…')` key checking and autocompletion in components.
declare module 'vue-i18n' {
    export interface DefineLocaleMessage extends MessageSchema {}
}

export function isLanguage(value: unknown): value is Language {
    return LANGUAGES.includes(value as Language);
}

function detectLanguage(): Language {
    const saved = localStorage.getItem('language');
    if (isLanguage(saved)) return saved;
    const browser = navigator.language.split('-')[0];
    return isLanguage(browser) ? browser : 'en';
}

// Typed against `en`: vue-tsc fails if hu/de are missing a key.
export const i18n = createI18n<[MessageSchema], Language, false>({
    legacy: false,
    locale: detectLanguage(),
    fallbackLocale: 'en',
    messages: { en, hu, de },
});

watchEffect(() => {
    const lang = i18n.global.locale.value;
    localStorage.setItem('language', lang);
    document.documentElement.lang = lang;
    document.title = i18n.global.t('meta.title');
});
