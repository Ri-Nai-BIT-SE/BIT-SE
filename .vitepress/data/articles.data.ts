import { createContentLoader } from 'vitepress'

type ArticleData = {
  url: string
  frontmatter: Record<string, any>
}

const semesterOrder = ['大一上', '大一下', '大二上', '大二下', '大三上', '大三下', '大四上', '大四下']

export default createContentLoader('**/*.md', {
  transform(rawData): ArticleData[] {
    return rawData
      .map(({ url, frontmatter }) => ({ url, frontmatter }))
      .filter(page => {
        return page.url !== '/' &&
          page.url !== '/about/' &&
          page.url !== '/articles/' &&
          page.frontmatter?.course
      })
      .sort((a, b) => {
        const aSemesterIndex = semesterOrder.indexOf(a.frontmatter?.semester || '')
        const bSemesterIndex = semesterOrder.indexOf(b.frontmatter?.semester || '')

        if (aSemesterIndex !== bSemesterIndex) {
          return aSemesterIndex - bSemesterIndex
        }

        return String(a.frontmatter?.course || '').localeCompare(String(b.frontmatter?.course || ''), 'zh-CN')
      })
  }
})
