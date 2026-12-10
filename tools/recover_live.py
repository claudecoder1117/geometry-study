#!/usr/bin/env python3
"""Pull topics that were deployed outside `source` back into the working tree.

If someone deployed a build of index.html to `main` from another copy of the
source, the topic files and manifest it used can be read back out of it:
build.py inlines the manifest as one JSON line and each topic file verbatim
after a `// ---- topic: <slug> ----` marker. This writes them into topics/,
then rebuilds the working tree in a scratch copy and checks the result is
byte-identical to the live page. If it isn't, something other than topics
changed too (template.html, client.js, build.py) and needs a manual diff.

Usage: python3 tools/recover_live.py [rev]     (rev defaults to origin/main;
       run `git fetch` first)
"""
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

BASE = pathlib.Path(__file__).resolve().parent.parent
END = '\n</script>\n<script>\n'


def main():
    rev = sys.argv[1] if len(sys.argv) > 1 else 'origin/main'
    live = subprocess.run(['git', 'show', rev + ':index.html'], cwd=BASE,
                          capture_output=True, check=True).stdout
    text = live.decode('utf-8')
    tpl = (BASE / 'template.html').read_text()
    pre, post = tpl.split('/*__MANIFEST__*/null', 1)
    if not post.startswith(';\n/*__TOPIC_FILES__*/' + END):
        sys.exit('template layout changed: update this script')
    anchor = pre[-40:]
    i = text.index(anchor) + len(anchor)
    j = text.index(';\n', i)
    manifest = json.loads(text[i:j])
    block = text[j + 2:text.index(END, j)]
    parts = re.split(r'// ---- topic: ([a-z0-9-]+) ----\n', block)
    if parts[0] != '':
        sys.exit('unexpected text before the first topic marker')
    slugs, bodies = parts[1::2], parts[2::2]
    if slugs != manifest['active'] + manifest['archive']:
        sys.exit('topic order does not match the manifest')
    # build.py joins the chunks with '\n'
    bodies = [b[:-1] if k < len(bodies) - 1 else b for k, b in enumerate(bodies)]
    topics = BASE / 'topics'
    changed = []
    for slug, body in zip(slugs, bodies):
        p = topics / (slug + '.js')
        if not p.exists() or p.read_text() != body:
            changed.append(slug)
            p.write_text(body)
    mpath = topics / 'manifest.json'
    raw = mpath.read_text()
    if json.loads(raw) != manifest:
        changed.append('manifest.json')
        mpath.write_text(json.dumps(manifest, separators=(',', ':'), ensure_ascii=False)
                         + ('\n' if raw.endswith('\n') else ''))
    print('updated:', ', '.join(changed) if changed else 'nothing (topics already match)')

    with tempfile.TemporaryDirectory() as d:
        dst = pathlib.Path(d) / 'b'
        shutil.copytree(BASE, dst, ignore=shutil.ignore_patterns('.git', 'index.html', '.push_key'))
        subprocess.run([sys.executable, '-I', str(dst / 'build.py')], check=True, capture_output=True)
        same = (dst / 'index.html').read_bytes() == live
    if same:
        print('rebuild of the working tree is byte-identical to %s: recovery complete' % rev)
    else:
        sys.exit('rebuild differs from %s: something besides topics changed; diff by hand' % rev)


if __name__ == '__main__':
    main()
