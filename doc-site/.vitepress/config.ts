import { defineConfig, type HeadConfig } from 'vitepress'

const base = process.env.VITEPRESS_BASE || '/'
const siteUrl = process.env.VITEPRESS_SITE_URL
const summary = '48 legal skills and 12 specialist roles for England and Wales. Available for Claude Code, ChatGPT and Codex.'
const socialImageUrl = siteUrl
  ? new URL(`${base}images/uk-legal-skills.jpg`, siteUrl).href
  : 'https://raw.githubusercontent.com/davendra/uk-legal-skills/main/doc-site/public/images/uk-legal-skills.jpg'

function canonicalPath(relativePath: string): string {
  if (relativePath === 'index.md') return base.replace(/\/$/, '')
  if (relativePath.endsWith('/index.md')) {
    return `${base}${relativePath.slice(0, -'index.md'.length)}`.replace(/\/$/, '')
  }
  return `${base}${relativePath.replace(/\.md$/, '')}`
}

function normalizeDocsLinks(code: string): string {
  return code.replace(
    /href="(\/docs-site(?:\/[^"#?]*)?)(\.html|\/)(#[^"]*)?"/g,
    (_match, path: string, _suffix: string, hash = '') => `href="${path}${hash}"`,
  )
}

export default defineConfig({
  appearance: true,
  cleanUrls: true,
  base,
  title: 'UK Legal Skills',
  description: summary,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}mark.svg` }],
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    ['meta', { name: 'theme-color', content: '#091e3b' }],
  ],
  transformHead({ pageData }) {
    const canonical = siteUrl && new URL(canonicalPath(pageData.relativePath), siteUrl).href
    const title = pageData.title
      ? `${pageData.title} · UK Legal Skills`
      : 'UK Legal Skills'
    const description = pageData.description || summary

    return [
      ...(canonical ? [
        ['link', { rel: 'canonical', href: canonical }] as HeadConfig,
        ['meta', { property: 'og:url', content: canonical }] as HeadConfig,
      ] : []),
      ['meta', { name: 'robots', content: 'index, follow' }],
      ['meta', { property: 'og:type', content: 'website' }],
      ['meta', { property: 'og:site_name', content: 'UK Legal Skills' }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { property: 'og:image', content: socialImageUrl }],
      ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
      ['meta', { name: 'twitter:title', content: title }],
      ['meta', { name: 'twitter:description', content: description }],
      ['meta', { name: 'twitter:image', content: socialImageUrl }],
    ]
  },
  transformHtml(code) {
    return normalizeDocsLinks(code).replace(
      '<div class="VPContent is-home" id="VPContent"',
      '<div class="VPContent is-home" id="VPContent" role="main"',
    )
  },
  ignoreDeadLinks: [
    /localhost/,
  ],
  themeConfig: {
    logo: '/mark.svg',
    siteTitle: 'UK Legal Skills',

    search: {
      provider: 'local',
      options: {
        detailedView: true,
      },
    },

    nav: [
      { text: 'Get the plugin', link: 'https://uklegalskills.dev/#install' },
      { text: 'Guide', link: '/getting-started/' },
      { text: 'CLI Commands', link: '/cli/' },
      {
        text: 'More',
        items: [
          { text: 'MCP Servers', link: '/mcp/' },
          { text: 'Concepts', link: '/concepts/how-it-works' },
          { text: 'Architecture', link: '/architecture/' },
          { text: 'Contributing', link: '/contributing/' },
          { text: 'Reference', link: '/reference/all-commands' },
        ],
      },
    ],

    sidebar: {
      '/getting-started/': [
        {
          text: 'Getting Started',
          items: [
            { text: 'Overview', link: '/getting-started/' },
            { text: 'Requirements', link: '/getting-started/requirements' },
            { text: 'Installation', link: '/getting-started/installation' },
            { text: 'Quick Start', link: '/getting-started/quick-start' },
          ],
        },
      ],

      '/cli/': [
        {
          text: 'CLI Commands',
          items: [
            { text: 'Overview', link: '/cli/' },
            { text: 'Contract Analysis', link: '/cli/contract-analysis' },
            { text: 'Case Law', link: '/cli/caselaw' },
            { text: 'Employment & IR35', link: '/cli/employment' },
            { text: 'Corporate & AML', link: '/cli/corporate' },
            { text: 'Property & Tenancy', link: '/cli/property' },
            { text: 'Compliance & GDPR', link: '/cli/compliance' },
            { text: 'Document Generation', link: '/cli/document-generation' },
            { text: 'Business Intelligence', link: '/cli/business-intelligence' },
            { text: 'Specialist', link: '/cli/specialist' },
            { text: 'Utilities', link: '/cli/utilities' },
          ],
        },
      ],

      '/mcp/': [
        {
          text: 'MCP Servers',
          items: [
            { text: 'What is MCP?', link: '/mcp/' },
            { text: 'UK Legislation Server', link: '/mcp/uk-legislation' },
            { text: 'Caselaw Server', link: '/mcp/caselaw' },
            { text: 'Lex Court Cases', link: '/mcp/lex-server' },
          ],
        },
      ],

      '/concepts/': [
        {
          text: 'Concepts',
          items: [
            { text: 'How It Works', link: '/concepts/how-it-works' },
            { text: 'Jurisdiction', link: '/concepts/jurisdiction' },
            { text: 'Risk Scoring', link: '/concepts/risk-scoring' },
            { text: 'Disclaimer & Limitations', link: '/concepts/disclaimer' },
          ],
        },
      ],

      '/architecture/': [
        {
          text: 'Architecture',
          items: [
            { text: 'Overview', link: '/architecture/' },
            { text: 'Skills System', link: '/architecture/skills-system' },
            { text: 'Agent Orchestration', link: '/architecture/agents' },
            { text: 'MCP Server Internals', link: '/architecture/mcp-server' },
          ],
        },
      ],

      '/contributing/': [
        {
          text: 'Contributing',
          items: [
            { text: 'How to Contribute', link: '/contributing/' },
            { text: 'Adding Skills', link: '/contributing/adding-skills' },
            { text: 'Adding Agents', link: '/contributing/adding-agents' },
            { text: 'Coding Standards', link: '/contributing/coding-standards' },
          ],
        },
      ],

      '/reference/': [
        {
          text: 'Reference',
          items: [
            { text: 'All Commands', link: '/reference/all-commands' },
            { text: 'Example Output', link: '/reference/sample-report' },
            { text: 'UK Legislation', link: '/reference/legislation' },
            { text: 'File Naming', link: '/reference/file-naming' },
            { text: 'FAQ', link: '/reference/faq' },
          ],
        },
      ],
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/davendra/uk-legal-skills' },
    ],

    footer: {
      message: 'UK Legal Skills · England & Wales · Not legal advice.',
      copyright: 'Source-available under the Functional Source License (FSL-1.1-Apache-2.0)',
    },

    editLink: {
      pattern: 'https://github.com/davendra/uk-legal-skills/edit/main/doc-site/:path',
      text: 'Edit this page on GitHub',
    },
  },
})
