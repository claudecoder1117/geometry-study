#!/usr/bin/env python3
"""Push the built study app (index.html) to the script.google.com mirror.

The mirror lives in the SAME Apps Script web app as the leaderboard
backend: opening the exec URL with no ?action serves the app page.
Storage is the AppHtml sheet in the backend spreadsheet (chunked).

Usage: python3 push_mirror.py
Reads: backend.json (exec URL), .push_key (PUSH_KEY script property).
"""
import json
import pathlib
import sys
import urllib.parse
import urllib.request

BASE = pathlib.Path(__file__).resolve().parent


def main():
    api = json.loads((BASE / 'backend.json').read_text())['api']
    key = (BASE / '.push_key').read_text().strip()
    html = (BASE / 'index.html').read_text()
    data = urllib.parse.urlencode(
        {'action': 'pushApp', 'key': key, 'html': html}).encode()
    req = urllib.request.Request(api, data=data, method='POST')
    with urllib.request.urlopen(req, timeout=120) as r:
        body = r.read().decode('utf-8', 'replace')
    print('mirror push response:', body[:300])
    try:
        res = json.loads(body)
    except Exception:
        sys.exit('mirror push: non-JSON response (deployment may not be live yet)')
    if not res.get('ok'):
        sys.exit('mirror push failed: %s' % res)
    print('mirror updated: %d bytes in %d chunks' % (res['bytes'], res['chunks']))


if __name__ == '__main__':
    main()
