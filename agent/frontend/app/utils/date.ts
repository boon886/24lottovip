import { format } from 'date-fns/format'
import { th, enUS } from 'date-fns/locale'
import { parseISO } from 'date-fns/parseISO'

export const locales = { th, enUS }

function getCurrentLocale() {
  const { locale } = useI18n()

  if (locale.value === 'en') return enUS
  else return th
}

export function str2Date(dateString: string) {
  return parseISO(dateString)
}

export function stringToDateTime(dateString: string | Date, includeSecond: boolean = true) {
  const date = dateString instanceof Date ? dateString : str2Date(dateString)
  const f = includeSecond ? `hh:mm:ss dd/MM/yyyy` : `hh:mm dd/MM/yyyy`
  return format(date, f, {
    locale: getCurrentLocale()
  })
}

export function stringDate(dateString: string | Date, includeDay: boolean = false) {
  const date = dateString instanceof Date ? dateString : str2Date(dateString)
  const f = includeDay ? `cccc dd/MM/yyyy` : `dd/MM/yyyy`
  return format(date, f, {
    locale: getCurrentLocale()
  })
}
