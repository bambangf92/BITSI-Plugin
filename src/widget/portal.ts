import type { InjectionKey, Ref } from 'vue'
import { inject } from 'vue'

/** wadah portal di DALAM Shadow DOM, agar daftar pilihan (Select) dan Tooltip tetap memakai gaya menu */
export const PORTAL_KEY: InjectionKey<Ref<HTMLElement | null>> = Symbol('bitsi-portal')
export function usePortalTarget() {
  const r = inject(PORTAL_KEY, null)
  return () => (r && r.value) || undefined
}
