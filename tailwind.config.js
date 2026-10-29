import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Figtree', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                brand: {
                    dark: "#282B64",
                    primary: "#484D91",
                    secondary: "#4698C2",
                    gold: "#F0C653",
                    red: "#DC2D37",
                    surface: "#F8F6EF",
                    muted: "#EEF3F8",
                },
            },
        },
    },

    plugins: [forms],
};
