#!/bin/bash
# BROWSER="/path/to/browser" bash test/run.sh
cd "$(dirname "$0")"; mkdir -p run; [ -f run/k.pem ] || openssl req -x509 -newkey rsa:2048 -nodes -keyout run/k.pem -out run/c.pem -days 365 -subj /CN=localhost 2>/dev/null
node --test unit.test.mjs > run/unit.log 2>&1; grep -E "(pass|fail) [0-9]|Error" run/unit.log
for p in "${@:-a}"; do node e2e.mjs $p > run/$p.log 2>&1 & done; wait; for p in "${@:-a}"; do cat run/$p.log; done
