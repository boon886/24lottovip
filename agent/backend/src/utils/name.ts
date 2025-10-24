
export type NameObject = {
  th: string
  en: string
}

export function getName(names: NameObject, locale: string) {
  if (isExistLocale(names, locale)) return names[locale]

  const firstKey = Object.keys(names)
  if (firstKey.length > 0)
    return names[firstKey[0] as keyof typeof names]

  return '-'
}

function isExistLocale(names: NameObject, locale: string): locale is keyof NameObject {
  return locale in names
}
