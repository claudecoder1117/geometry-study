#!/usr/bin/env python3
"""Assemble the single-file study app for GitHub Pages.

Reads template.html, inlines topics/manifest.json and every topic file
listed in the manifest (active first, then archive), and writes index.html.

The app is fully data-driven:
  - manifest.currentUnit drives the Current Unit mode (empty pool shows an
    empty state, never breaks)
  - topic `units` arrays decide which unit a topic belongs to
  - manifest.assignmentSets drives the Assignments screen (a set with an
    empty `topics` list renders as "No problems posted yet")
Adding a topic file + manifest entry is all a sync job needs to do.

Usage: build.py
"""
import hashlib
import json
import pathlib
import re
import sys

BASE = pathlib.Path(__file__).resolve().parent


def main():
    template = (BASE / 'template.html').read_text()
    manifest = json.loads((BASE / 'topics' / 'manifest.json').read_text())

    active = manifest.get('active', [])
    archive = manifest.get('archive', [])
    if set(active) & set(archive):
        sys.exit('manifest error: slug in both active and archive: %s'
                 % (set(active) & set(archive)))
    if len(set(active)) != len(active) or len(set(archive)) != len(archive):
        sys.exit('manifest error: duplicate slug')

    if not manifest.get('currentUnit'):
        sys.exit('manifest error: missing currentUnit')

    # validate assignmentSets against real topic files
    known = set(active) | set(archive)
    set_ids = set()
    for s in manifest.get('assignmentSets', []):
        for field in ('id', 'name', 'topics'):
            if field not in s:
                sys.exit('manifest error: assignmentSet missing %r: %r' % (field, s))
        if s['id'] in set_ids:
            sys.exit('manifest error: duplicate assignmentSet id %r' % s['id'])
        set_ids.add(s['id'])
        for t in s['topics']:
            if t not in known:
                sys.exit('manifest error: assignmentSet %r references unknown topic %r'
                         % (s['id'], t))

    chunks = []
    for slug in active + archive:
        p = BASE / 'topics' / (slug + '.js')
        if not p.exists():
            sys.exit('manifest lists %s but topics/%s.js is missing' % (slug, slug))
        chunks.append('// ---- topic: %s ----\n' % slug + p.read_text())

    if '/*__MANIFEST__*/null' not in template:
        sys.exit('template missing /*__MANIFEST__*/null placeholder')
    if '/*__TOPIC_FILES__*/' not in template:
        sys.exit('template missing /*__TOPIC_FILES__*/ placeholder')

    html = template.replace('/*__MANIFEST__*/null', json.dumps(manifest))
    html = html.replace('/*__TOPIC_FILES__*/', '\n'.join(chunks))

    backend_url = ''
    backend_cfg = BASE / 'backend.json'
    if backend_cfg.exists():
        backend_url = json.loads(backend_cfg.read_text()).get('api', '')
    client = (BASE / 'client.js').read_text()
    client = client.replace("/*__BACKEND__*/''", json.dumps(backend_url))
    if '/*__CLIENT__*/' not in template:
        sys.exit('template missing /*__CLIENT__*/ placeholder')
    html = html.replace('/*__CLIENT__*/', client)
    if "/*__BUILD_ID__*/'dev'" not in html:
        sys.exit('template missing /*__BUILD_ID__*/ placeholder')
    bid = hashlib.sha1(html.encode()).hexdigest()[:12]
    html = html.replace("/*__BUILD_ID__*/'dev'", json.dumps(bid))
    (BASE / 'index.html').write_text(html)
    print('built index.html: %d bytes, %d active + %d archived topics, unit %s, backend %s'
          % (len(html), len(active), len(archive),
             manifest['currentUnit'], 'linked' if backend_url else 'OFFLINE'))


if __name__ == '__main__':
    main()
