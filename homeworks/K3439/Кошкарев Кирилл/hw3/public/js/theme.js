const systemDark = window.matchMedia('(prefers-color-scheme: dark)')

function applyTheme() {
  const saved = localStorage.getItem('theme')
  const theme = saved || (systemDark.matches ? 'dark' : 'light')
  document.documentElement.dataset.theme = theme
}

applyTheme()
systemDark.addEventListener('change', applyTheme)
