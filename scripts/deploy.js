import { execSync } from 'node:child_process';

// Builds the website and puts it on Cloudflare with the backend address from .env.
function backendAddress() {
  const value = process.env.API_ORIGIN?.trim();
  if (!value) throw new Error('Set API_ORIGIN in the .env file, for example API_ORIGIN=https://istwa.up.railway.app');
  if (!URL.canParse(value) || new URL(value).protocol !== 'https:') throw new Error('API_ORIGIN in the .env file must be a full https:// address.');
  return new URL(value).origin;
}

try {
  const address = backendAddress();
  const test = process.argv.includes('--dry-run') ? ' --dry-run' : '';
  execSync('npx vite build', { stdio: 'inherit' });
  execSync(`npx wrangler@4 deploy --var "API_ORIGIN:${address}"${test}`, { stdio: 'inherit' });
} catch (error) {
  // When a command fails, it has already shown its own message.
  if (error.status === undefined) console.error(error.message);
  process.exit(1);
}
