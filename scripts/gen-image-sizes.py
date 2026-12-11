import os, re, sys
from PIL import Image
root = sys.argv[1]
out = {}
for d, _, fs in os.walk(os.path.join(root, 'public', 'assets', 'img')):
    for f in fs:
        p = os.path.join(d, f); rel = '/' + os.path.relpath(p, os.path.join(root, 'public')).replace('\\', '/')
        try:
            if f.lower().endswith('.svg'):
                t = open(p, encoding='utf-8', errors='ignore').read(4000)
                m = re.search(r'viewBox="\s*[\d.-]+[ ,]+[\d.-]+[ ,]+([\d.]+)[ ,]+([\d.]+)', t)
                w = re.search(r'\bwidth="([\d.]+)(px)?"', t); h = re.search(r'\bheight="([\d.]+)(px)?"', t)
                if w and h: out[rel] = (round(float(w.group(1))), round(float(h.group(1))))
                elif m: out[rel] = (round(float(m.group(1))), round(float(m.group(2))))
            elif f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')):
                out[rel] = Image.open(p).size
        except Exception as e:
            print('skip', rel, e, file=sys.stderr)
lines = ['/** Intrinsic sizes of the images in public/assets/img (generated; rerun scripts/gen-image-sizes.py after adding images). */',
         'export const IMAGE_SIZES: Record<string, readonly [number, number]> = {']
lines += [f'  "{k}": [{w}, {h}],' for k, (w, h) in sorted(out.items())]
lines += ['};', '',
          '/** width/height props for an <img> so the browser reserves its space (no layout shift); {} when unknown. */',
          'export function imgSize(src: string | undefined): { width?: number; height?: number } {',
          '  const s = src ? IMAGE_SIZES[src.split("?")[0]] : undefined;',
          '  return s ? { width: s[0], height: s[1] } : {};',
          '}', '']
open(os.path.join(root, 'src', 'data', 'imageSizes.ts'), 'w', encoding='utf-8', newline='\n').write('\n'.join(lines))
print(len(out), 'images')
