import { useTranslation } from "react-i18next"
import { useLanguageStore } from "@/store/languageStore"
import { useChangeLanguage } from "@/hooks/useAuth"
import { LANGUAGES } from "@/utils/constants"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function LanguageSwitcher() {
  const { i18n } = useTranslation()
  const { language, setLanguage } = useLanguageStore()
  const changeLang = useChangeLanguage()

  const handleChange = (value: string) => {
    setLanguage(value)
    changeLang.mutate(value)
  }

  return (
    <Select value={language} onValueChange={handleChange}>
      <SelectTrigger className="w-[130px]">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {LANGUAGES.map((lang) => (
          <SelectItem key={lang.code} value={lang.code}>
            <span className="flex items-center gap-2">
              <span>{lang.flag}</span>
              <span>{lang.label}</span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
