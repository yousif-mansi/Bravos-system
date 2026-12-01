#!/usr/bin/env bash
source "$(dirname -- "$0")/lib.sh"
require_env
compose ps
compose exec -T api node -e 'fetch("http://127.0.0.1:3010/api/public/health").then(async r => { console.log(await r.text()); process.exit(r.ok ? 0 : 1); }).catch(e => { console.error(e); process.exit(1); })'
compose exec -T api node -e 'fetch("http://127.0.0.1:3010/api/public/runtime").then(async r => { if (!r.ok) throw new Error(`Ordering status returned HTTP ${r.status}`); const data = await r.json(); if (typeof data.publicOrderingEnabled !== "boolean") throw new Error("Ordering status is invalid"); console.log(`Public ordering: ${data.publicOrderingEnabled ? "enabled" : "disabled"}`); }).catch(e => { console.error(e); process.exit(1); })'
