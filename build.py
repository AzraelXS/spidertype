#!/usr/bin/env python3
"""Build Spidertype: stitch engine/ + game/ into one self-contained page, play/index.html.

    python3 build.py            build it
    python3 build.py --check    fail if play/index.html is out of date with its sources
"""
import os, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join('play', 'index.html')
ENGINE = ['math', 'world', 'spider', 'gfx', 'spiderView', 'camera', 'ui', 'store', 'picture', 'clothes', 'look', 'fly']
GAME = ['keys', 'words', 'lessons', 'code', 'progress', 'sound', 'hands', 'stage', 'game']


def read(*parts):
    with open(os.path.join(ROOT, *parts), encoding='utf-8') as f:
        return f.read()


def build():
    html = read('game', 'template.html')
    scripts = [read('engine', m + '.js') for m in ENGINE] + [read('game', m + '.js') for m in GAME]
    for slot, text in (('/*CSS*/', read('game', 'style.css')), ('/*SCRIPTS*/', '\n'.join(scripts))):
        if html.count(slot) != 1:
            sys.exit(f'template.html must contain {slot} exactly once')
        html = html.replace(slot, text)
    return html.replace('<head>\n', '<head>\n<!-- Built by build.py from engine/ + game/ - edit those, then run: python3 build.py -->\n', 1)


if __name__ == '__main__':
    html, path = build(), os.path.join(ROOT, OUT)
    if '--check' in sys.argv:
        if not os.path.exists(path) or read(OUT) != html:
            sys.exit('play/index.html is out of date: run python3 build.py')
        print('up to date')
    else:
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, 'w', encoding='utf-8') as f:
            f.write(html)
        print(f'{OUT}: {len(html) // 1024} KB')
