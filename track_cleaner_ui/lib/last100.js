'use strict';

const fs = require('fs');
const path = require('path');

// Drops the entries that point at the deleted file from Volumio's Last 100 list.
// The list lives in /data/laststates.json and is written by the core
// music_service/last_100 plugin; that plugin has no public removal method.
//
// Best effort on purpose: the deletion of the file must never depend on this.
// Returns the number of removed entries, 0 when there was nothing to do, and
// -1 when the file exists but could not be read, parsed or written.
function clean(file, matches) {
  let raw;
  try {
    raw = fs.readFileSync(file, 'utf8');
  } catch (e) {
    return e && e.code === 'ENOENT' ? 0 : -1;
  }

  let data;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    return -1;
  }
  if (!Array.isArray(data)) return -1;

  const hit = it => {
    if (!it || typeof it.uri !== 'string') return false;
    try { return !!matches(it.uri); } catch (e) { return false; }
  };
  const kept = data.filter(it => !hit(it));
  if (kept.length === data.length) return 0;

  // Same folder, so the rename replaces the file in one step and Volumio never
  // sees a half-written list.
  let mode = 0o644;
  try { mode = fs.statSync(file).mode & 0o777; } catch (e) { /* keep the default */ }
  const tmp = path.join(path.dirname(file), '.' + path.basename(file) + '.' + process.pid + '.tmp');
  try {
    fs.writeFileSync(tmp, JSON.stringify(kept, null, 2));
    try { fs.chmodSync(tmp, mode); } catch (e) { /* keep the default mode */ }
    fs.renameSync(tmp, file);
  } catch (e) {
    try { fs.unlinkSync(tmp); } catch (_) { /* nothing to clean up */ }
    return -1;
  }
  return data.length - kept.length;
}

module.exports = { clean };
