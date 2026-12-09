import type { SidebarItemOptions } from '@vuepress/theme-classic'
import type { App, Page } from 'vuepress/core'
import { ins } from '@mdit/plugin-ins'
import multimdTable from '@peaceroad/markdown-it-multimd-table'
import { viteBundler } from '@vuepress/bundler-vite'
import { markdownImagePlugin } from '@vuepress/plugin-markdown-image'
import { classicTheme } from '@vuepress/theme-classic'
import markdownItAttrs from 'markdown-it-attrs'
import markdownItBracketedSpans from 'markdown-it-bracketed-spans'
import { defineUserConfig } from 'vuepress'

function chapterHeadings(headers: Page['headers'], prefix: string, depth = 3): SidebarItemOptions[] {
  return headers.map(header => ({
    text: header.title,
    link: `${prefix}#${header.slug}`,
    children: depth > 1 && header.children?.length
      ? chapterHeadings(header.children, prefix, depth - 1)
      : [],
  }))
}

function getChapters(pages: Page[]) {
  return pages
    .filter(page => page.path.startsWith('/parts/'))
    .sort((a, b) => a.path.localeCompare(b.path, 'en', { numeric: true }))
}

function setChapterSidebar(page: Page, chapters: Page[]) {
  page.frontmatter.sidebar = chapters.map((chapter): SidebarItemOptions => {
    const headers = chapter.headers[0]?.level === 1
      ? chapter.headers[0].children
      : chapter.headers

    if (!headers?.length)
      return { text: chapter.title, link: chapter.path }

    return {
      text: chapter.title,
      collapsible: true,
      children: chapterHeadings(headers, chapter === page ? '' : chapter.path),
    }
  })
}

function prepareChapterSidebars(app: App) {
  const chapters = getChapters(app.pages)
  for (const page of chapters)
    setChapterSidebar(page, chapters)
}

export default defineUserConfig({
  lang: 'zh-CN',
  title: 'Shizu\'s HRT Guide',
  description: 'Shizu\'s HRT Guide for transfemale',
  bundler: viteBundler(),
  alias: app => ({
    '@theme/resolvePrefix': app.dir.source('.vuepress/resolve-prefix.ts'),
    '@theme/VPToggleSidebarButton.vue': app.dir.source('.vuepress/ToggleSidebarButton.vue'),
  }),
  head: [
    ['link', { rel: 'icon', href: '/favicon.ico' }],
    ['link', { rel: 'stylesheet', href: '/custom.css', type: 'text/css' }],
  ],
  theme: classicTheme({
    logo: '/logo.png',
    repo: 'BBleae/hrt-book',
    repoLabel: 'GitHub',
    docsRepo: 'BBleae/hrt-book',
    docsDir: 'docs',
    docsBranch: 'main',
    editLink: true,
    editLinkText: '编辑本页面',
    contributors: true,
    contributorsText: '贡献者',
    lastUpdated: false,
    externalLinkIcon: true,
    sidebar: {
      '/cafe/': [
        'HOME',
        'DONATE',
        'Estradiol',
        'Progesterone',
        'Anti-Androgens',
        'HairLoss',
        'SERMs',
        'Miscellaneous',
        'RESOURCES',
        'CONTACT',
      ].map(name => ({ link: `${name}.html` })),
      '/menu/': [{ text: '目录链接', link: '/menu/' }],
      '/tools/': [{ text: '工具', link: '/tools/' }],
      '/': false,
    },
    navbar: [
      { text: '首页', link: '/' },
      { text: '目录', link: '/menu/' },
      { text: 'Cafe', link: '/cafe/' },
      { text: '工具', link: '/tools/' },
      { text: '链接', link: '/link/' },
      { text: 'Credits', link: '/credits/' },
    ],
  }),
  extendsMarkdown(md) {
    md.use(markdownItBracketedSpans)
    md.use(markdownItAttrs)
    md.use(ins)
    md.use(multimdTable, { rowspan: true })
  },
  plugins: [
    // Existing Markdown uses the original `![alt](url =150x)` syntax.
    markdownImagePlugin({ legacySize: true }),
    {
      name: 'chapter-sidebars',
      onInitialized: prepareChapterSidebars,
      extendsPage(page, app) {
        // Vite also creates a fresh page when it hot-reloads a Markdown file.
        if (app.env.isDev && page.path.startsWith('/parts/') && app.pages?.length) {
          const otherPages = app.pages.filter(otherPage => otherPage.path !== page.path)
          setChapterSidebar(page, getChapters([...otherPages, page]))
        }
      },
      onPageUpdated(app, _event, page, previousPage) {
        if (page?.path.startsWith('/parts/') || previousPage?.path.startsWith('/parts/'))
          prepareChapterSidebars(app)
      },
    },
  ],
})
