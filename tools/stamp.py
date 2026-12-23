"""Stamp code and style links in index.html with a content hash, so browsers never mix old and new files.
Run after changing anything in src/ or style.css:  python3 tools/stamp.py"""
import hashlib, json, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
ver = lambda p: f'{p}?v={hashlib.sha256((root / p).read_bytes()).hexdigest()[:8]}'
page = root / 'index.html'
html = re.sub(r'<script type="importmap">.*?</script>\n', '', page.read_text('utf-8'), flags=re.S)
mods = {f'./src/{p.name}': './' + ver(f'src/{p.name}') for p in sorted((root / 'src').glob('*.js'))}
html, a = re.subn(r'href="style\.css[^"]*"', f'href="{ver("style.css")}"', html)
html, b = re.subn(r'<script type="module" src="src/main\.js[^"]*"></script>',
                  lambda m: f'<script type="importmap">{json.dumps({"imports": mods})}</script>\n<script type="module" src="{ver("src/main.js")}"></script>', html)
assert a == b == 1, 'index.html: style or script link not found'
page.write_text(html, 'utf-8')
