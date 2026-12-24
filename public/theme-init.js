// Applies the saved color mode before first paint (no flash). Kept as a file, not inline, so CSP can forbid inline scripts.
// The key is the same as in features/theme-switch.
;(function () {
  var mode = localStorage.getItem('color-mode') || 'auto'
  var dark = window.matchMedia('(prefers-color-scheme: dark)').matches

  document.documentElement.setAttribute('data-theme', mode === 'auto' ? (dark ? 'dark' : 'light') : mode)
})()
