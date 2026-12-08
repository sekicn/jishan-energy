import { readonly, ref } from 'vue'

const message = ref('')
let timer

export function showToast(text) {
  message.value = text
  clearTimeout(timer)
  timer = setTimeout(() => { message.value = '' }, 2400)
}

export function useToast() {
  return { message: readonly(message), showToast }
}
