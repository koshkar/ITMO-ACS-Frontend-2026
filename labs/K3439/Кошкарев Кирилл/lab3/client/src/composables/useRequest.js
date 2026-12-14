import { ref, shallowRef } from 'vue'

export function useRequest(request) {
  const data = shallowRef(null)
  const pending = ref(false)
  const error = ref(null)

  async function run(...args) {
    if (pending.value) return
    pending.value = true
    error.value = null
    try {
      data.value = await request(...args)
      return data.value
    } catch (reason) {
      error.value = reason
    } finally {
      pending.value = false
    }
  }

  return { data, pending, error, run }
}
