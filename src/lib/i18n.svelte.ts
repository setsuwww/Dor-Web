type Lang = 'id' | 'en'

function readLang(): Lang {
  try {
    return localStorage.getItem('sheesh_lang') === 'en' ? 'en' : 'id'
  } catch {
    return 'id'
  }
}

export const locale = $state({ lang: readLang() })
document.documentElement.lang = locale.lang

export function t(indo_text: string, english_text: string) {
  return locale.lang === 'id' ? indo_text : english_text
}

export function toggleLang() {
  locale.lang = locale.lang === 'id' ? 'en' : 'id'
  document.documentElement.lang = locale.lang
  try {
    localStorage.setItem('sheesh_lang', locale.lang)
  } catch {}
}
