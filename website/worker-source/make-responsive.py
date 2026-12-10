import json, base64, io, re
from pathlib import Path
from PIL import Image
p=Path('emerald-assets.mjs')
s=p.read_text(encoding='utf-8')
assets=dict(re.findall(r'["\'](/emerald-assets/[^"\']+\.webp)["\']\s*:\s*["\']([A-Za-z0-9+/=]+)["\']',s))
widths={'hero-rtl':1100,'hero-ltr':1100,'botanical-leaves':700,'herbal-oil':650,'historical-library':1000}
out={}
for name,width in widths.items():
    old='/emerald-assets/'+name+'.webp'
    raw=base64.b64decode(assets[old])
    im=Image.open(io.BytesIO(raw))
    assert im.width>width
    resized=im.resize((width,round(im.height*width/im.width)),Image.Resampling.LANCZOS)
    b=io.BytesIO()
    resized.save(b,format='WEBP',quality=85,method=6,icc_profile=im.info.get('icc_profile',b''))
    data=b.getvalue()
    assert len(data)<len(raw),name
    out['/emerald-assets/'+name+'-'+str(width)+'-v1.webp']=base64.b64encode(data).decode()
    print(name,im.size,resized.size,len(raw),len(data))
Path('responsive-assets.mjs').write_text('// Responsive copies; originals are unchanged.\\n'.replace('\\n','\n')+'export default '+json.dumps(out,separators=(',',':'))+';\n',encoding='utf-8')
