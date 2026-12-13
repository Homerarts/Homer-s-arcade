import base64, json
src=open('src/game.template.html').read()
fr=json.load(open('assets/atlas/cheesecake_atlas.json'))['frames']
b64='data:image/png;base64,'+base64.b64encode(open('assets/atlas/cheesecake_atlas.png','rb').read()).decode()
out=src.replace('__FRAMES__',json.dumps(fr,separators=(',',':'))).replace('__ATLAS__',b64).replace('__MUSIC__','data:audio/mpeg;base64,'+base64.b64encode(open('assets/audio/cheesecake_music.mp3','rb').read()).decode()).replace('__FONT__','data:font/woff2;base64,'+base64.b64encode(open('assets/fonts/press-start-2p-latin-400-normal.woff2','rb').read()).decode())
open('index.html','w').write(out)
print(len(out))
