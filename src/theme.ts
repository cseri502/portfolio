import { useDark, useToggle } from '@vueuse/core';

/*
 * Shared dark-mode state. useDark writes data-theme="light|dark" on <html>, which the
 * `dark` variant and the colour tokens in style.css key off. The inline script in
 * index.html reads the same localStorage key to set the theme before first paint.
 */
export const isDark = useDark({
    selector: 'html',
    attribute: 'data-theme',
    valueDark: 'dark',
    valueLight: 'light',
});

export const toggleDark = useToggle(isDark);
