export const THEME_KEY = 'foliarc.theme'
export const DARK_QUERY = '(prefers-color-scheme: dark)'
export const LIGHT_COLOR = '#fbf9f5'
export const DARK_COLOR = '#0d0e11'

// The generated HTML and the Worker CSP both use these exact script bytes.
export const themeBootstrap = `(()=>{let t;try{t=localStorage.getItem('${THEME_KEY}')}catch{}const d=t==='dark'||(t!=='light'&&matchMedia('${DARK_QUERY}').matches);document.documentElement.classList.toggle('dark',d);document.querySelector('meta[name="theme-color"]').content=d?'${DARK_COLOR}':'${LIGHT_COLOR}';})()`
