"""Sets a Rigby2D project's Textures filter to Nearest (pixel art: one sample per pixel, no smoothing).
The CLI has no switch for it (v0.6.2); the project is a zip whose project.json carries "textureFilter".
Usage: python set_nearest.py <project.rigby>   (rewrites in place, other zip entries copied byte for byte)"""
import json, sys, zipfile
from pathlib import Path
src = Path(sys.argv[1]); tmp = src.with_suffix('.tmp')
with zipfile.ZipFile(src) as zin, zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED) as zout:
    for info in zin.infolist():
        data = zin.read(info.filename)
        if info.filename == 'project.json':
            doc = json.loads(data); doc['textureFilter'] = 'nearest'
            data = json.dumps(doc, indent=2).encode()
        zout.writestr(info, data)
tmp.replace(src)
print('textureFilter=nearest', src)
