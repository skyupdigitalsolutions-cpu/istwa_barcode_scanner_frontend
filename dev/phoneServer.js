import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import https from 'node:https';
import os from 'node:os';
import path from 'node:path';
import { generate } from 'selfsigned';

const PORT = 5174;
const VIRTUAL = /vethernet|virtualbox|vmware|wsl|docker|loopback|tailscale|zerotier/i;
const PRIVATE = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/;

// Addresses of this computer on the shop Wi-Fi. Usually there is only one.
function wifiAddresses() {
  return Object.entries(os.networkInterfaces())
    .filter(([name]) => !VIRTUAL.test(name))
    .flatMap(([, list]) => list)
    .filter((item) => item.family === 'IPv4' && !item.internal && PRIVATE.test(item.address))
    .map((item) => `https://${item.address}:${PORT}`)
    .sort((a, b) => b.includes('//192.168.') - a.includes('//192.168.'));
}

async function certificate(folder, addresses) {
  const file = path.join(folder, 'phone-certificate.json');
  const ips = addresses.map((address) => new URL(address).hostname);
  const saved = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
  if (saved?.ips.join() === ips.join() && saved.until > Date.now()) return saved;

  const notAfterDate = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
  const { private: key, cert } = await generate([{ name: 'commonName', value: 'ISTWA Saree' }], {
    keySize: 2048, algorithm: 'sha256', notAfterDate,
    extensions: [{ name: 'subjectAltName', altNames: ips.map((ip) => ({ type: 7, ip })) }],
  });
  const made = { key, cert, ips, until: notAfterDate.getTime() };
  mkdirSync(folder, { recursive: true });
  writeFileSync(file, JSON.stringify(made), { mode: 0o600 });
  return made;
}

// Development only. Phone cameras need https, so phones on the same Wi-Fi use a second, secure address.
export function phoneServer() {
  const addresses = wifiAddresses();
  return {
    name: 'istwa-phone-server',
    apply: 'serve',
    config: () => ({ define: { __PHONE_ADDRESSES__: JSON.stringify(addresses) } }),
    async configureServer(server) {
      if (process.env.VITEST || addresses.length === 0) return;
      const { key, cert } = await certificate(server.config.cacheDir, addresses);
      const secure = https.createServer({ key, cert }, server.middlewares);
      secure.on('error', (error) => server.config.logger.warn(`Phone address is not available: ${error.message}`));
      secure.listen(PORT, '0.0.0.0', () => server.config.logger.info(`  Phones on the same Wi-Fi: ${addresses[0]}`));
      server.httpServer?.once('close', () => secure.close());
    },
  };
}
