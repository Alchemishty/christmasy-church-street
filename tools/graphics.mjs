import {existsSync} from 'node:fs'

const driver=['lvp_icd.json','lvp_icd.x86_64.json','lvp_icd.aarch64.json']
 .map(name=>'/usr/share/vulkan/icd.d/'+name).find(p=>existsSync(p))
export const flags=driver
 ? ['--use-gl=angle','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface','--ignore-gpu-blocklist']
 : ['--enable-unsafe-swiftshader']
if(driver)process.env.VK_ICD_FILENAMES=driver
console.log('Chromium renderer selection',driver?'Mesa lavapipe ('+driver+')':'SwiftShader')
