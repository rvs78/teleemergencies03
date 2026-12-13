"""Extreu imatges dels PDF de les presentacions (exportats de Canva) i les converteix a WebP.
Ús: python3 scripts/extract-images.py <carpeta amb ud1.pdf, ud2p1.pdf, ud2p2.pdf i img0/1/2 de pdfimages -png> <sortida>"""
import subprocess, sys, os
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
PICK = {
 'img0': ('ud1.pdf', {0:'ud1-sala',3:'ud1-escena',4:'ud1-cat112',5:'ud1-alertant',7:'ud1-ambulancia',8:'ud1-bombers',9:'ud1-proteccio-civil',10:'ud1-policia',
          11:'ud1-supervisio',13:'ud1-sala-112',14:'ud1-operador-mapa',15:'ud1-sig',17:'ud1-radio-bomber',18:'ud1-taula-mapa',20:'ud1-112-mon',21:'ud1-regions',
          24:'ud1-my112',25:'ud1-lsc',26:'ud1-flux-poster',27:'ud1-nau'}),
 'img1': ('ud2p1.pdf', {9:'p1-cce-node',11:'p1-excursionista',12:'p1-accident',52:'p1-operadora',53:'p1-telemetria',54:'p1-112-ue',63:'p1-my112',64:'p1-ecall',
          65:'p1-app',72:'p1-comunicacio',76:'p1-analogic-digital',105:'p1-fibra',112:'p1-cables',124:'p1-ambulancia-ones',133:'p1-ona',140:'p1-frequencia',
          143:'p1-espectre',160:'p1-direccio',207:'p1-torre',220:'p1-voip',239:'p1-satellit',260:'p1-mapa'}),
 'img2': ('ud2p2.pdf', {11:'p2-walkie',13:'p2-tes-radio',30:'p2-am-fm',39:'p2-tetra',58:'p2-estacio',60:'p2-repetidor-esquema',67:'p2-repetidor',84:'p2-estacio-fixa',
          85:'p2-estacio-mobil',86:'p2-embarcat',109:'p2-estats',110:'p2-embarcat-xarxes',127:'p2-embarcat-pantalla',132:'p2-midland-parts',135:'p2-midland',
          170:'p2-fitxa-sem',175:'p2-flota',176:'p2-rosco',177:'p2-tunel',196:'p2-trilateracio',197:'p2-gps',225:'p2-avl-mapa',233:'p2-avl-sala',242:'p2-aml',
          244:'p2-ecall-boto',253:'p2-ecall',263:'p2-my112',294:'p2-mapa'}),
}
os.makedirs(out, exist_ok=True)
for d,(pdf,pick) in PICK.items():
    rows = [l.split() for l in subprocess.run(['pdfimages','-list',os.path.join(src,pdf)],capture_output=True,text=True).stdout.splitlines()[2:]]
    bynum = {int(r[1]): r for r in rows}
    for num,name in pick.items():
        im = Image.open(os.path.join(src,d,f'p-{num:03d}.png'))
        nxt = bynum.get(num+1)
        if nxt and nxt[2]=='smask' and int(nxt[3])==im.width and int(nxt[4])==im.height:
            m = Image.open(os.path.join(src,d,f'p-{num+1:03d}.png')).convert('L')
            im = im.convert('RGB'); im.putalpha(m)
        else:
            im = im.convert('RGB')
        im.thumbnail((1280,1280))
        im.save(os.path.join(out,name+'.webp'),'WEBP',quality=80,method=4)
        print(name, im.size, im.mode)
