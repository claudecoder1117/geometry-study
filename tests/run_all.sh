#!/bin/sh
# Run every test; stops at the first failing file.
# The browser test needs Playwright + Chromium. Point NODE_PATH at a
# node_modules that has it, or that one test prints SKIP:
#   NODE_PATH=/path/to/node_modules sh tests/run_all.sh
cd "$(dirname "$0")/.." || exit 1
set -e
node tests/test_topics.js
node tests/test_mastery.js
node tests/test_backend.js
node tests/test_build.js
node tests/test_attempts_browser.js
