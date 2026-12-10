#!/usr/bin/env python3
"""Deploy the study app: GitHub Pages (the `main` branch) + the school mirror.

Usage:
  python3 deploy.py           check, test, build, deploy both, verify both
  python3 deploy.py --check   only report what is live vs. `source`; changes nothing
  python3 deploy.py --no-mirror   deploy Pages only (the mirror keeps the old build)

What it guarantees, so a deploy can never drop someone else's work:
  - It deploys exactly what is committed AND pushed on `source` (clean tree,
    HEAD == origin/source). It builds from `git archive HEAD`, not the
    working tree.
  - The page live now must be reproducible from `source` history. Each deploy
    writes `source@<sha>` into its main commit; the next deploy rebuilds that
    commit and needs a byte match. A page that got there any other way is
    accepted only if one of the last 40 `source` commits rebuilds it exactly;
    otherwise the deploy stops (pull it back first: tools/recover_live.py).
  - All tests pass, including the browser test (it must actually run, not SKIP:
    set NODE_PATH to a node_modules that has Playwright).
  - The mirror push key (.push_key, gitignored) exists before Pages is touched,
    so the two copies never drift apart.
"""
import argparse
import os
import pathlib
import re
import subprocess
import sys
import tempfile
import time
import urllib.request

BASE = pathlib.Path(__file__).resolve().parent
ID_RE = re.compile(r'__BUILD_ID__.{0,20}?([0-9a-f]{12})(?![0-9a-f])')


def git(*args, input=None, env=None):
    r = subprocess.run(['git', *args], cwd=BASE, input=input, env=env,
                       capture_output=True)
    if r.returncode != 0:
        sys.exit('git %s failed: %s' % (' '.join(args), r.stderr.decode().strip()))
    return r.stdout


def git_s(*args, **kw):
    return git(*args, **kw).decode().strip()


def build_at(rev):
    """Bytes of index.html built from commit `rev`, or None if it doesn't build."""
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(['tar', '-x', '-C', d], input=git('archive', rev), check=True)
        r = subprocess.run([sys.executable, '-I', os.path.join(d, 'build.py')],
                           capture_output=True, text=True)
        out = pathlib.Path(d, 'index.html')
        if r.returncode != 0 or not out.exists():
            return None
        return out.read_bytes()


def build_id(html):
    m = ID_RE.search(html.decode('utf-8', 'replace') if isinstance(html, bytes) else html)
    return m.group(1) if m else None


def fetch(url):
    req = urllib.request.Request(url, headers={'Cache-Control': 'no-cache'})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read().decode('utf-8', 'replace')


def pages_url():
    url = git_s('remote', 'get-url', 'origin')
    m = re.search(r'github\.com[:/]([^/]+)/([^/.]+)', url)
    if not m:
        sys.exit('origin is not a GitHub repo: ' + url)
    return 'https://%s.github.io/%s/' % (m.group(1).lower(), m.group(2))


def mirror_url():
    import json
    return json.loads((BASE / 'backend.json').read_text())['api']


def live_origin(live_bytes):
    """Find the source commit the live page was built from, or exit."""
    msg = git_s('log', '-1', '--format=%B', 'origin/main')
    m = re.search(r'source@([0-9a-f]{7,40})', msg)
    if m:
        cands = [git_s('rev-parse', m.group(1))]
    else:
        print('  main was last written by something other than deploy.py:')
        print('    "%s"' % msg.splitlines()[0] if msg else '    (empty message)')
        print('  looking for a source commit that rebuilds it exactly...')
        cands = git_s('rev-list', '--first-parent', '-n', '40', 'HEAD').split()
    for c in cands:
        if build_at(c) == live_bytes:
            return c
    sys.exit('STOP: the live page is not a build of any recent source commit.\n'
             'Someone deployed changes that are not on `source`. Pull them back with\n'
             '  python3 tools/recover_live.py\n'
             'review, commit, push, then deploy again.')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--check', action='store_true', help='report only, change nothing')
    ap.add_argument('--no-mirror', action='store_true', help='skip the mirror push')
    args = ap.parse_args()

    print('fetching origin...')
    git('fetch', '-q', 'origin')
    head = git_s('rev-parse', 'HEAD')
    live = git('show', 'origin/main:index.html')
    live_id = build_id(live)
    new = build_at('HEAD')
    if new is None:
        sys.exit('STOP: HEAD does not build (run python3 build.py to see why).')
    new_id = build_id(new)
    print('  source HEAD  %s  builds %s' % (head[:12], new_id))
    print('  live (main)  %s  build  %s' % (git_s('rev-parse', '--short=12', 'origin/main'), live_id))
    try:
        mirror_id = build_id(fetch(mirror_url()))
    except Exception as e:  # report, don't die, in --check
        mirror_id = 'unreachable (%s)' % e
    print('  mirror               build  %s' % mirror_id)

    base = live_origin(live)
    print('  live page = build of source %s' % base[:12])
    if subprocess.run(['git', 'merge-base', '--is-ancestor', base, head], cwd=BASE).returncode != 0:
        sys.exit('STOP: the live build came from %s, which is not in the history of HEAD.\n'
                 'Deploying HEAD would roll that back.' % base[:12])

    if args.check:
        state = 'up to date' if new_id == live_id else 'HEAD has undeployed changes'
        print('check only: %s; mirror %s' % (state, 'matches' if mirror_id == live_id else 'DIFFERS from Pages'))
        return

    branch = git_s('rev-parse', '--abbrev-ref', 'HEAD')
    if branch != 'source':
        sys.exit('STOP: on branch %r; deploy from `source`.' % branch)
    if git_s('status', '--porcelain', '--untracked-files=no'):
        sys.exit('STOP: uncommitted changes. Commit and push them first.')
    if head != git_s('rev-parse', 'origin/source'):
        sys.exit('STOP: HEAD is not what origin/source has. Push first (`git push origin source`).')

    key = BASE / '.push_key'
    if not args.no_mirror and not (key.exists() and key.read_text().strip()):
        sys.exit('STOP: .push_key is missing, so the mirror cannot be updated.\n'
                 'Put the PUSH_KEY script property in .push_key, or pass --no-mirror.')

    if new_id == live_id:
        print('Pages already serves %s; nothing to deploy there.' % new_id)
    else:
        print('running tests...')
        r = subprocess.run(['sh', 'tests/run_all.sh'], cwd=BASE, capture_output=True, text=True)
        out = r.stdout + r.stderr
        print('\n'.join(l for l in out.splitlines() if re.search(r'PASS|FAIL|SKIP', l)))
        if r.returncode != 0:
            sys.exit('STOP: tests failed.')
        if 'SKIP' in out:
            sys.exit('STOP: a test was skipped. Set NODE_PATH to a node_modules with Playwright.')

        subject = git_s('log', '-1', '--format=%s', 'HEAD')
        blob = git_s('hash-object', '-w', '--stdin', input=new)
        with tempfile.TemporaryDirectory() as d:
            env = dict(os.environ, GIT_INDEX_FILE=os.path.join(d, 'index'))
            git('read-tree', 'origin/main', env=env)
            git('update-index', '--add', '--cacheinfo', '100644,%s,index.html' % blob, env=env)
            tree = git_s('write-tree', env=env)
        msg = 'Deploy source@%s build %s\n\n%s\n' % (head[:12], new_id, subject)
        commit = git_s('commit-tree', tree, '-p', 'origin/main', input=msg.encode())
        git('push', 'origin', '%s:refs/heads/main' % commit)
        print('pushed main %s (build %s)' % (commit[:12], new_id))

    if not args.no_mirror and mirror_id != new_id:
        (BASE / 'index.html').write_bytes(new)  # gitignored; push_mirror.py reads it
        r = subprocess.run([sys.executable, '-I', 'push_mirror.py'], cwd=BASE)
        if r.returncode != 0:
            sys.exit('STOP: mirror push failed. Pages is on %s; rerun to retry the mirror.' % new_id)

    print('verifying...')
    pages = pages_url() + '?v=' + new_id
    ok_pages = ok_mirror = False
    for _ in range(int(os.environ.get('DEPLOY_VERIFY_TRIES', 40))):  # Pages usually rebuilds in 1-2 min
        try:
            ok_pages = ok_pages or new_id in fetch(pages)
            if not args.no_mirror:
                ok_mirror = ok_mirror or new_id in fetch(mirror_url())
        except Exception:
            pass
        if ok_pages and (args.no_mirror or ok_mirror):
            break
        time.sleep(15)
    print('  Pages  %s' % ('serves ' + new_id if ok_pages else 'NOT serving it yet: ' + pages))
    if not args.no_mirror:
        print('  mirror %s' % ('serves ' + new_id if ok_mirror else 'NOT serving it yet'))
    if not ok_pages or (not args.no_mirror and not ok_mirror):
        sys.exit(1)
    print('deployed build %s' % new_id)


if __name__ == '__main__':
    main()
