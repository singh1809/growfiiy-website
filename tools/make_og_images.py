"""Make a 1200x630 social share image for each blog post.

Writes assets/img/blog/<slug>.jpg for every post in content/posts/ that does not
have one yet (pass --all to redo them). build.py uses the image when it exists
and falls back to assets/img/share.jpg otherwise.

Needs Playwright with Chromium (pip install playwright && playwright install chromium)
or a local Chrome. Run from the repo root:  python3 tools/make_og_images.py
"""
import glob, html, json, os, sys
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'img', 'blog')

TEMPLATE = """<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Geist;src:url('file://__ROOT__/assets/fonts/geist.woff2') format('woff2');font-weight:100 900}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1200px;height:630px;overflow:hidden}
body{font-family:Geist,Arial,sans-serif;color:#101418;background:#fff;position:relative}
.bg{position:absolute;inset:0;background:
  radial-gradient(520px 420px at 4% 28%,rgba(255,200,0,.62),transparent 70%),
  radial-gradient(620px 460px at 42% 62%,rgba(255,170,90,.38),transparent 70%),
  radial-gradient(560px 420px at 70% 0%,rgba(255,150,140,.40),transparent 70%),
  radial-gradient(460px 380px at 100% 18%,rgba(140,200,240,.55),transparent 70%),
  #FFF6DA;
  clip-path:polygon(0 0,100% 0,100% 57%,0 83%)}
.wrap{position:absolute;inset:0;padding:64px 80px}
.logo{height:56px}
.tag{margin-top:52px;font-size:22px;letter-spacing:.14em;text-transform:uppercase;font-weight:600;color:#2B3138}
h1{margin-top:18px;font-weight:400;font-size:__SIZE__px;line-height:1.08;letter-spacing:-.03em;max-width:1000px}
.foot{position:absolute;left:80px;bottom:62px;font-size:24px;color:#2B3138}
.foot b{font-weight:600}
</style></head><body><div class="bg"></div><div class="wrap">
<img class="logo" src="file://__ROOT__/assets/img/logo.png" alt="">
<div class="tag">__TAG__ &middot; Guide</div>
<h1>__TITLE__</h1>
</div><div class="foot"><b>growfiiy.com/blog</b> &nbsp;&middot;&nbsp; Websites, SEO and analytics guides</div></body></html>"""


def main():
    redo = '--all' in sys.argv
    os.makedirs(OUT, exist_ok=True)
    posts = [json.load(open(f, encoding='utf-8')) for f in sorted(glob.glob(os.path.join(ROOT, 'content', 'posts', '*.json')))]
    todo = [p for p in posts if redo or not os.path.exists(os.path.join(OUT, p['slug'] + '.jpg'))]
    if not todo:
        print('all posts already have share images'); return
    with sync_playwright() as pw:
        try:
            browser = pw.chromium.launch()
        except Exception:
            browser = pw.chromium.launch(channel='chrome')
        page = browser.new_page(viewport={'width': 1200, 'height': 630})
        for p in todo:
            title = p['title']
            size = 76 if len(title) <= 40 else 66 if len(title) <= 60 else 58
            doc = (TEMPLATE.replace('__ROOT__', ROOT).replace('__SIZE__', str(size))
                   .replace('__TAG__', html.escape(p['tag'])).replace('__TITLE__', html.escape(title)))
            tmp = os.path.join(OUT, '_render.html')
            open(tmp, 'w', encoding='utf-8').write(doc)
            page.goto('file://' + tmp)
            page.wait_for_timeout(150)
            page.screenshot(path=os.path.join(OUT, p['slug'] + '.jpg'), type='jpeg', quality=86)
            os.remove(tmp)
            print('made', p['slug'] + '.jpg')
        browser.close()


if __name__ == '__main__':
    main()
