// Serve the built site through intercepted requests. No hosting or analytics calls.
import {build} from 'vite'
import {chromium} from 'playwright'
import {flags} from './graphics.mjs'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'

const site='https://example.invalid/christmasy-church-street/'
const types={'.webp':'image/webp','.css':'text/css','.js':'text/javascript','.html':'text/html','.woff2':'font/woff2','.woff':'font/woff','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon'}
const browser=await chromium.launch({args:flags})
try{
  for(const visit of ['','https://counter.invalid/visit/']){
    process.env.VITE_SITE_URL=site
    process.env.VITE_VISIT_URL=visit
    const outDir='artifacts/static/'+(visit?'enabled':'default')
    await build({logLevel:'error',build:{outDir}})
    const page=await browser.newPage()
    const requests=[],errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.route('**/*',async route=>{
      const req=route.request(),u=new URL(req.url())
      if(req.url().startsWith(site)){
        const file=u.pathname.slice(new URL(site).pathname.length)||'index.html'
        try{
          return await route.fulfill({body:await readFile(outDir+'/'+file),contentType:types[extname(file)]})
        }catch{errors.push(file);return route.abort()}
      }
      requests.push([req.url(),req.headers().referer,req.headers().cookie])
      await route.abort()
    })
    await page.goto(site+'?test=private#fragment',{waitUntil:'networkidle'})
    await page.locator('#loading').waitFor({state:'detached'})
    await page.click('#help')
    await page.click('#done')
    await page.keyboard.press('m')
    await page.locator('#directory[open]').waitFor()
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('dialog').count(),2)
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),site)
    assert.equal(await page.locator('meta[property="og:image"]').getAttribute('content'),site+'street.png')
    assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0)
    assert.deepEqual(requests,visit?[[visit,undefined,undefined]]:[])
    assert.deepEqual(errors,[])
    await page.close()
    console.log('Static subpath and controls passed, page-view requests:',requests.length)
  }
}finally{await browser.close()}
