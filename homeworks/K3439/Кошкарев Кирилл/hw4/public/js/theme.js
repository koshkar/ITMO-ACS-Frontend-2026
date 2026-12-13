const systemDark = window.matchMedia('(prefers-color-scheme: dark)')

function applyTheme() {
  const saved = localStorage.getItem('theme')
  const theme = saved || (systemDark.matches ? 'dark' : 'light')
  document.documentElement.dataset.theme = theme
  for (const option of document.querySelectorAll('input[name="theme"]')) {
    option.checked = option.value === (saved || 'system')
  }
}

applyTheme()
systemDark.addEventListener('change', applyTheme)
window.addEventListener('storage', applyTheme)
