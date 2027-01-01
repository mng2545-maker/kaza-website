"""Draws video/kaza-life.html into assets/kaza-life.mp4 and its poster.

Run from the website root: python3 video/render.py
Needs Playwright (Chromium), ffmpeg and Pillow. `--frames 2,8` only saves stills to /tmp.
"""
import io, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
FPS, LENGTH = 30, 44

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={'width': 1280, 'height': 720})
    page.goto((ROOT / 'video/kaza-life.html').as_uri())
    page.evaluate('document.fonts.ready')
    page.wait_for_timeout(500)
    starts = page.evaluate("[...document.querySelectorAll('.scene')].map(s => +s.dataset.from)")

    def frame(t):
        page.evaluate('t => render(t)', t)
        return page.screenshot(type='jpeg', quality=92)

    if '--frames' in sys.argv:
        for t in sys.argv[sys.argv.index('--frames') + 1].split(','):
            Path(f'/tmp/frame-{t}.jpg').write_bytes(frame(float(t)))
        sys.exit()

    work = Path(tempfile.mkdtemp())
    parts = []
    for i, (start, end) in enumerate(zip(starts, starts[1:] + [LENGTH])):
        part = work / f'scene{i}.mp4'
        ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', str(FPS), '-i', '-',
                               '-vf', 'format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', str(part)],
                              stdin=subprocess.PIPE)
        for n in range(round(start * FPS), round(end * FPS)):
            ff.stdin.write(frame(n / FPS))
        ff.stdin.close()
        if ff.wait():
            sys.exit('ffmpeg failed')
        parts.append(part)
        print('scene', i, flush=True)
    (work / 'list.txt').write_text(''.join(f"file '{p}'\n" for p in parts))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(work / 'list.txt'),
                    '-c', 'copy', '-movflags', '+faststart', str(ROOT / 'assets/kaza-life.mp4')], check=True)
    # Poster: the swipe screen, so it reads as a video of the app.
    Image.open(io.BytesIO(frame(14.6))).save(ROOT / 'assets/kaza-life-poster.webp', quality=82)
