#!/usr/bin/env python3
"""Uso: python3 update_game.py ciudad_neon_vX.html
Convierte una nueva versión del juego (que carga three.js y la fuente desde internet) en www/index.html sin conexión.
Si tienes `npx terser` disponible, además lo minifica."""
import os,re,subprocess,sys,shutil
if os.path.isdir('www/js') and '--forzar' not in sys.argv:
    sys.exit('DETENIDO: www/ ahora es modular (ver ARQUITECTURA.md). Este script reemplazaría www/index.html '
             'por el HTML de un solo archivo y se perderían el menú y los controles nuevos. Usa --forzar solo si eso quieres.')
s=open(sys.argv[1],encoding='utf-8').read()
font=''.join("@font-face{font-family:'Orbitron';font-style:normal;font-weight:%d;font-display:swap;src:url(fonts/orbitron-%d.woff2) format('woff2')}"%(w,w) for w in(500,700,900))
s=s.replace('<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n','')
s=re.sub(r'<link rel="stylesheet" href="https://fonts.googleapis.com[^>]*>','<style>'+font+'</style>',s)
s=s.replace('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','three.min.js')
s=s.replace('<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">','<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">')
if shutil.which('npx'):
    def mini(m):
        open('/tmp/_in.js','w').write(m.group(1))
        r=subprocess.run(['npx','--yes','terser','/tmp/_in.js','-c','passes=2','-m','--comments','false'],capture_output=True,text=True)
        return '<script>'+r.stdout.replace('</script','<\\/script')+'</script>' if r.returncode==0 and r.stdout else m.group(0)
    s=re.sub(r'<script>(.*?)</script>',mini,s,flags=re.S)
open('www/index.html','w',encoding='utf-8').write(s)
print('listo: www/index.html',len(s),'bytes; externos:',re.findall(r'https?://[^"\'\s)<>]+',s))
