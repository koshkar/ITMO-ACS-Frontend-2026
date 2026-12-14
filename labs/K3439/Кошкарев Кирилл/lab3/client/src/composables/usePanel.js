import { ref, onMounted, onUnmounted } from 'vue'

export function usePanel() {
  const panel = ref(null)

  function close() {
    panel.value.open = false
    panel.value.querySelector('summary').focus()
  }

  function outside(event) {
    const el = panel.value
    if (el?.open && !el.contains(event.target)) el.open = false
  }

  function escape(event) {
    if (event.key === 'Escape' && panel.value?.open) close()
  }

  onMounted(() => {
    document.addEventListener('click', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
  })
  onUnmounted(() => {
    document.removeEventListener('click', outside)
    document.removeEventListener('focusin', outside)
    document.removeEventListener('keydown', escape)
  })
  return { panel, close }
}
