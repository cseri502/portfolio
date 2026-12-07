import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import type { Language } from '../i18n';

export function useLang() {
    const { locale } = useI18n();
    return computed(() => locale.value as Language);
}
