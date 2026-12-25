# puts the dragon pieces into parts.js, next to human.py's
import json,sys
A=sys.argv[1];t=open(A+'/parts.js').read();gr=lambda k:json.loads(t[t.index(k+'=')+len(k)+1:].split('\n')[0].rstrip(',;'))
meta=json.load(open('dr/out/meta.json'));box=json.load(open('dr/out/box.json'));P,B,C=gr('PARTS'),gr('BOX'),gr('CUT')
import re
P.update(meta['names']);B={k:v for k,v in B.items() if not re.match(r'dragon\dh[1-3]|dragon\d_',k)};B.update(box);C.update(meta['cut'])
for k,v in(('PARTS',P),('BOX',B),('CUT',C)):
    i=t.index(k+'=')+len(k)+1;j=t.index('\n',i);e=t[i:j];t=t[:i]+json.dumps(v,separators=(',',':'))+e[len(e.rstrip(',;')):]+t[j:]
open(A+'/parts.js','w').write(t)
