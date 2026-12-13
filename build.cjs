// 生成无需网络和本地服务的单文件版本
const fs = require('node:fs')
const path = require('node:path')
const read = file => fs.readFileSync(path.join(__dirname,file),'utf8')
const inline = (file,mime) => 'data:'+mime+';base64,'+fs.readFileSync(path.join(__dirname,file)).toString('base64')
const images = {}
for(const prefix of ['','portraits/']){
  for(const file of fs.readdirSync(path.join(__dirname,'assets',prefix))){
    if(file.endsWith('.webp'))images[prefix+path.basename(file,'.webp')]=inline('assets/'+prefix+file,'image/webp')
  }
}
const css=read('style.css')
  .replace('assets/brush.ttf',()=>inline('assets/brush.ttf','font/ttf'))
  .replaceAll('assets/chibi.webp',()=>images.chibi).replaceAll('assets/sangu.webp',()=>images.sangu)
const scripts=['stories.js','atlas.js','chapters.js','profiles.js','events.js','app.js'].map(read).join('\n')
  .replace("const asset=key=>'assets/'+key+'.webp'",()=> 'const images='+JSON.stringify(images)+'\nconst asset=key=>images[key]')
const html=read('index.html')
  .replace(/<link rel="preload".*?>/g,'')
  .replaceAll('assets/icon.svg',()=>inline('assets/icon.svg','image/svg+xml'))
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
  .replace(/<script src="stories.js".*<\/script>/,()=>'<script>'+scripts+'</script>')
  .replace('</body>',()=> '<!-- Ma Shan Zheng font license\n'+read('assets/OFL.txt')+'\n-->\n</body>')
fs.writeFileSync(path.join(__dirname,'山河纪.html'),html)

