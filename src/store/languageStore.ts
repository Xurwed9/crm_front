import { create } from "zustand"
import { persist } from "zustand/middleware"
import i18n from "@/i18n"

interface LanguageState {
  language: string
  setLanguage: (lang: string) => void
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      language: "en",
      setLanguage: (language) => {
        set({ language })
        i18n.changeLanguage(language)
      },
    }),
    {
      name: "crm-language",
    }
  )
)

if (useLanguageStore.persist.hasHydrated()) {
  const state = useLanguageStore.getState()
  if (state.language) {
    i18n.changeLanguage(state.language)
  }
} else {
  useLanguageStore.persist.onFinishHydration((state) => {
    if (state?.language) {
      i18n.changeLanguage(state.language)
    }
  })
}
