import vuetify, { transformAssetUrls } from 'vite-plugin-vuetify'

export default defineNuxtConfig({
  // ...

  build: {
    transpile: ['vuetify'],
  },

  modules: [
    (_options, nuxt) => {
      nuxt.hooks.hook('vite:extendConfig', (config) => {
        // @ts-expect-error
        config.plugins.push(vuetify({ autoImport: true }))
      })
    },
    // ...
  ],

  // compatibility
  nitro: {
    compatibilityDate: '2025-12-12'
  },

  routeRules: {
    '/**': { middleware: 'auth' },
    '/login': { middleware: false } // Don't apply to login page
  },

  vite: {
    vue: {
      template: {
        transformAssetUrls,
      },
    },
  },
})
