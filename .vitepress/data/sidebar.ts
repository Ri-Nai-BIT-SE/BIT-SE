import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const docsPath = path.resolve(__dirname, '..', '..', 'docs')

function generateSidebarFromDir(dirPath: string, basePath = '') {
  const items: Array<{ text: string; link?: string; collapsed?: boolean; items?: any[] }> = []

  try {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true })

    entries.sort((a, b) => {
      if (a.isDirectory() && !b.isDirectory()) return -1
      if (!a.isDirectory() && b.isDirectory()) return 1
      return a.name.localeCompare(b.name, 'zh-CN')
    })

    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name)
      const linkPath = path.join(basePath, entry.name).replace(/\\/g, '/')

      if (entry.isDirectory()) {
        const subItems = generateSidebarFromDir(fullPath, linkPath)
        const indexPath = path.join(fullPath, 'index.md')
        const hasIndex = fs.existsSync(indexPath)

        if (subItems.length > 0) {
          const item: { text: string; link?: string; collapsed?: boolean; items?: any[] } = {
            text: entry.name,
            collapsed: true,
            items: subItems
          }

          if (hasIndex) {
            item.link = `/${linkPath}/`
          }

          items.push(item)
        } else if (hasIndex) {
          items.push({
            text: entry.name,
            link: `/${linkPath}/`
          })
        }
      } else if (entry.name.endsWith('.md') && entry.name !== 'index.md') {
        const fileName = entry.name.replace('.md', '')
        items.push({
          text: fileName,
          link: `/${linkPath.replace('.md', '')}`
        })
      }
    }
  } catch (error: any) {
    console.error(`读取目录 ${dirPath} 时出错:`, error.message)
  }

  return items
}

function generateFullSidebar() {
  const courseItems = generateSidebarFromDir(docsPath)
  const semesters = ['大一上', '大一下', '大二上', '大二下', '大三上', '大三下', '大四上', '大四下']

  return semesters
    .map(semester => courseItems.find(item => item.text === semester))
    .filter(Boolean)
}

export const sidebarData = generateFullSidebar()
