import { onMounted, onUnmounted, ref, watch } from 'vue'

const preference = ref('system')
const resolved = ref('light')
let media
let initialized = false

function applyTheme() {
  const stored = preference.value
  const nextResolved = stored === 'system' ? (media?.matches ? 'dark' : 'light') : stored
  resolved.value = nextResolved
  document.documentElement.dataset.theme = nextResolved
  document.querySelector('meta[name="color-scheme"]').content = stored === 'system' ? 'light dark' : stored
  document.querySelector('meta[name="theme-color"]').content = nextResolved === 'dark' ? '#0b0c0e' : '#f5f5f3'
}

export function useTheme() {
  onMounted(() => {
    if (!initialized) {
      media = matchMedia('(prefers-color-scheme: dark)')
      try { preference.value = localStorage.getItem('jishan-theme') || 'system' } catch {}
      media.addEventListener('change', applyTheme)
      window.addEventListener('storage', syncTheme)
      initialized = true
    }
    applyTheme()
  })

  onUnmounted(() => {})

  watch(preference, (value) => {
    try {
      if (value === 'system') localStorage.removeItem('jishan-theme')
      else localStorage.setItem('jishan-theme', value)
    } catch {}
    applyTheme()
  })

  return { preference, resolved }
}

function syncTheme(event) {
  if (event.key === 'jishan-theme') {
    preference.value = event.newValue || 'system'
    applyTheme()
  }
}
