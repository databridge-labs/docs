module.exports = {
  title: 'DataBridge Docs', tagline: 'Connect. Transform. Deliver.',
  url: 'https://databridge-labs.github.io', baseUrl: '/docs/',
  organizationName: 'databridge-labs', projectName: 'docs',
  trailingSlash: true, onBrokenLinks: 'warn',
  markdown: {format: 'md'},
  presets: [['classic', {docs: {path: 'site_docs', routeBasePath: '/', sidebarPath: require.resolve('./sidebars.js')}, blog: false, theme: {customCss: require.resolve('./src/css/custom.css')}}]],
  themes: [['@easyops-cn/docusaurus-search-local', {hashed: true, indexBlog: false, docsRouteBasePath: '/'}]],
  themeConfig: {navbar: {title: 'DataBridge', logo: {alt: 'DataBridge logo', src: 'https://avatars.githubusercontent.com/u/361218886?v=4'}, items: [
    {to: '/', label: 'Documentation', position: 'left'},
    {to: '/architecture/system-design/', label: 'Architecture', position: 'left'},
    {to: '/architecture/connectors/', label: 'Connectors', position: 'left'},
    {to: '/development/workflow-and-testing/', label: 'Developers', position: 'left'},
    {href: 'https://databridge.xanmoy.com/', label: 'Website', position: 'right'},
    {href: 'https://github.com/databridge-labs/databridge', label: 'GitHub', position: 'right'}
  ]}, colorMode: {defaultMode: 'light', respectPrefersColorScheme: true}, footer: {style: 'dark', copyright: 'DataBridge Labs'}}
};