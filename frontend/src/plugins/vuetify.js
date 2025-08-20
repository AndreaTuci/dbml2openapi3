// plugins/vuetify.js
import 'vuetify/styles';
import { createVuetify } from 'vuetify';
import { aliases, mdi } from 'vuetify/iconsets/mdi';

export default createVuetify({
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        colors: {
          primary: '#1976D2',   
          secondary: '#424242',
          accent: '#82B1FF',
          error: '#FF5252',
          info: '#2196F3',
          success: '#4CAF50',
          warning: '#FFC107',
          background: '#F5F5F5',
          surface: '#FFFFFF'
        }
      }
    }
  },
  defaults: {
    VTextField: {
      variant: 'solo',
      density: 'comfortable',
      rounded: 'md',
    },
    VBtn: {
      variant: 'contained',
      rounded: 'md',
      elevation: 2
    },
    VCard: {
      elevation: 2,
      rounded: 'lg',
    }
  },
  icons: {
    defaultSet: 'mdi',
    aliases,
    sets: {
      mdi,
    },
  },
});
