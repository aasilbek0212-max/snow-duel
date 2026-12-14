"""Builds webapp/index.html from webapp/src (one file, nothing else to upload). Run: python build.py"""
import pathlib
here = pathlib.Path(__file__).parent
d = here / 'src'
parts = [here.parent / 'shared' / 'daily.js'] + [d / f for f in ['i18n.js', 'i18n2.js', 'art.js', 'game.js', 'tg.js', 'extras.js', 'net.js', 'app.js']]
js = '\n'.join(p.read_text(encoding='utf-8') for p in parts if p.exists())
html = (d / 'head.html').read_text(encoding='utf-8') + '<script>\n{\n' + js + '\n}\n</script>\n</body>\n</html>\n'
(here / 'index.html').write_text(html, encoding='utf-8')
print('index.html', len(html), 'bytes')
