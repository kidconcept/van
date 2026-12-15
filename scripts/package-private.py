"""Copy the static finder UI into a Ruth Connect checkout without any datasets."""
from pathlib import Path
import shutil
import sys

source = Path(__file__).resolve().parent.parent
target = Path(sys.argv[1]).resolve() / 'public' / 'vans'
(target / 'trackers').mkdir(parents=True, exist_ok=True)
for asset in ['vans.js', 'sync.js', 'finder.js', 'trackers/status.js', 'trackers/status.css',
              'trackers/foam.js', 'trackers/materials.js', 'trackers/materials.css', 'trackers/suppliers.js']:
    shutil.copyfile(source / asset, target / asset)
for name in ['index.html', 'gallery.html']:
    html = (source / name).read_text().replace('<body>', '<body data-ruth>')
    assert '<body data-ruth>' in html
    if name == 'gallery.html':
        html = html.replace('href="./"', 'href="finder.html"')
    (target / ('finder.html' if name == 'index.html' else name)).write_text(html)
