// Licence check: a licence key is signed by the owner (private key) and is valid for ONE computer only.
const crypto = require('crypto'), os = require('os'), fs = require('fs');
const { execFileSync } = require('child_process');
const subtle = crypto.webcrypto.subtle;

function rawMachineId() {
  try {
    if (process.platform === 'win32') {
      const out = execFileSync('reg', ['query', 'HKLM\\SOFTWARE\\Microsoft\\Cryptography', '/v', 'MachineGuid'], { windowsHide: true, timeout: 5000 }).toString();
      const m = /MachineGuid\s+REG_SZ\s+(\S+)/i.exec(out); if (m) return m[1];
    } else if (process.platform === 'darwin') {
      const out = execFileSync('ioreg', ['-rd1', '-c', 'IOPlatformExpertDevice'], { timeout: 5000 }).toString();
      const m = /"IOPlatformUUID" = "([^"]+)"/.exec(out); if (m) return m[1];
    } else {
      for (const f of ['/etc/machine-id', '/var/lib/dbus/machine-id']) { try { const t = fs.readFileSync(f, 'utf8').trim(); if (t) return t; } catch (e) {} }
    }
  } catch (e) {}
  const macs = Object.values(os.networkInterfaces()).flat().filter(n => n && !n.internal && n.mac && n.mac !== '00:00:00:00:00:00').map(n => n.mac).sort().join(',');
  return os.hostname() + '|' + macs + '|' + ((os.cpus()[0] || {}).model || '');
}
function machineId() {                       // for example  3F2A-91BC-07DE-44A1
  const h = crypto.createHash('sha256').update('smv-license|' + rawMachineId()).digest('hex').slice(0, 16).toUpperCase();
  return h.match(/.{4}/g).join('-');
}
async function verifyLicense(key, mid, pubJwk, now = new Date()) {
  try {
    const m = /^SMV1\.([\w-]+)\.([\w-]+)$/.exec(String(key || '').replace(/\s+/g, ''));
    if (!m) return { ok: false, reason: 'This is not a valid license key.' };
    let pub;
    try { pub = await subtle.importKey('jwk', pubJwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']); }
    catch (e) { return { ok: false, config: true, reason: 'This program was built without the owner\u2019s public key (file public-key.json).' }; }
    const bytes = Buffer.from(m[1], 'base64url'), sig = Buffer.from(m[2], 'base64url');
    if (!(await subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, sig, bytes))) return { ok: false, reason: 'This license key is not genuine.' };
    const p = JSON.parse(bytes.toString('utf8'));
    if (p.machine !== mid) return { ok: false, reason: 'This license was issued for a different computer.' };
    if (p.expires && now > new Date(p.expires + 'T23:59:59')) return { ok: false, reason: 'This license expired on ' + p.expires + '.' };
    return { ok: true, payload: p };
  } catch (e) { return { ok: false, reason: 'This license key could not be read.' }; }
}
module.exports = { machineId, verifyLicense };
