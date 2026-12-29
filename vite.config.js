import {defineConfig,loadEnv} from 'vite'

export default defineConfig(({mode,command})=>{
  const env=loadEnv(mode,process.cwd(),'VITE_')
  const site=new URL(env.VITE_SITE_URL||'https://alchemishty.github.io/christmasy-church-street/')
  if(site.protocol!=='https:'||!site.pathname.endsWith('/')||site.search||site.hash||site.username||site.password)
    throw Error('VITE_SITE_URL must be an HTTPS base URL ending in /')
  return {
    base:'./',
    define:{__CAPTURE_TOOLS__:command==='serve','import.meta.env.VITE_SITE_ORIGIN':JSON.stringify(site.origin)},
    plugins:[{
      name:'street-metadata',
      transformIndexHtml:{order:'pre',handler:html=>html.replaceAll('%SITE_URL%',site.href)}
    }]
  }
})
