import 'vuetify/styles';
import '@mdi/font/css/materialdesignicons.css';
import { createVuetify } from 'vuetify';

export const vuetify = createVuetify({
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        colors: {
          primary: '#1E3A8A',
          secondary: '#475569',
          success: '#15803D',
          error: '#B91C1C',
          warning: '#D97706',
          background: '#F8FAFC',
        },
      },
    },
  },
});