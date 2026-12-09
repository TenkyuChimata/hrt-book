import { resolvePrefix as resolveThemePrefix } from '@vuepress/theme-classic/dist/client/utils/resolvePrefix.js'

export const resolvePrefix: typeof resolveThemePrefix = (prefix, link) =>
  // Classic rc.142 prefixes fragment-only links with the site path.
  link?.startsWith('#') ? link : resolveThemePrefix(prefix, link)
