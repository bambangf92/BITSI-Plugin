import type { tr, trf } from './engine/i18n'
declare module 'vue' {
  interface ComponentCustomProperties {
    $t: typeof tr
    $tf: typeof trf
  }
}
export {}
