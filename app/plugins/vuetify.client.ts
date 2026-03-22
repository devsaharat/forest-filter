import "@mdi/font/css/materialdesignicons.css";

import "vuetify/styles";
import { createVuetify } from "vuetify";

export default defineNuxtPlugin((app) => {
  const vuetify = createVuetify({
    theme: {
      defaultTheme: 'forestCafe',
      themes: {
        forestCafe: {
          dark: false,
          colors: {
            background: '#FDF6EC',
            surface: '#FFF9F0',
            primary: '#8B6F4E',
            'primary-darken-1': '#5C4A32',
            secondary: '#A8C686',
            accent: '#E8B86D',
            error: '#D4726A',
            warning: '#E8A045',
            info: '#7BA8C6',
            success: '#7BA05B',
          },
        },
      },
    },
  });
  app.vueApp.use(vuetify);
});
