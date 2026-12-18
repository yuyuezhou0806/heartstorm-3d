const fs=require('fs'),es=require('esbuild')
let code=es.buildSync({entryPoints:['game.js'],bundle:true,minify:true,write:false}).outputFiles[0].text
fs.writeFileSync('../心动火力3D.html',fs.readFileSync('shell.html','utf8').replaceAll('COVER','data:image/png;base64,'+fs.readFileSync('cover.png').toString('base64')).replace('ENGINE',()=>code.replace('MODEL',()=>fs.readFileSync('actors.glb').toString('base64'))))


