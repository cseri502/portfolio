import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import VueI18nPlugin from '@intlify/unplugin-vue-i18n/vite';

// https://vite.dev/config/
export default defineConfig({
    plugins: [
        vue(),
        tailwindcss(),
        // Precompiles src/locales/*.json at build time, so the runtime message compiler is not shipped.
        VueI18nPlugin({
            include: 'src/locales/**',
            runtimeOnly: true,
            compositionOnly: true,
            fullInstall: false,
        }),
    ],
    base: '/',
});
