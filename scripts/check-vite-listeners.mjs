import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
for (const key of ['WEB_PORT', 'WEB_PREVIEW_PORT', 'INSPECT_PORT', 'INSPECT_PREVIEW_PORT']) {
  delete process.env[key];
}

for (const [directory, configFile, devPort, previewPort] of [
  ['apps/kimi-web', 'vite.config.ts', 5175, 4175],
  ['apps/kimi-inspect', 'vite.config.ts', 5176, 4176],
  ['apps/vis/web', 'vite.config.ts', 5173, 4173],
  ['apps/vscode', 'webview-ui/vite.config.ts', 5173, 4173],
  ['packages/agent-core-v2', 'scripts/dep-graph/vite.config.ts', 5187, 4173],
  ['docs', 'vite.config.ts', 5173, 4173],
]) {
  process.chdir(resolve(root, directory));
  const local = createRequire(join(process.cwd(), 'package.json'));
  if (directory === 'docs') {
    const fromVitePress = createRequire(local.resolve('vitepress/package.json'));
    assert.equal(fromVitePress('vite/package.json').version, '6.4.6', 'Review the VitePress override');
  }
  const entry = join(dirname(local.resolve('vite/package.json')), 'dist/node/index.js');
  const { resolveConfig } = await import(pathToFileURL(entry).href);
  const load = (options = {}) => resolveConfig({ configFile, ...options }, 'serve');
  const { server, preview } = await load();
  for (const listener of [server, preview]) {
    assert.equal(listener.host, '127.0.0.1');
    assert.equal(listener.strictPort, true);
  }
  assert.equal(server.port, devPort);
  assert.equal(preview.port, previewPort);
  await load({ server: { middlewareMode: true, ws: false } });
  for (const options of [
    { server: { middlewareMode: true } },
    { server: { middlewareMode: true, hmr: false } },
    { server: { middlewareMode: true, hmr: {} } },
    { server: { hmr: { server: createServer() } } },
    { server: { host: true } },
    { server: { host: '::' } },
    { preview: { host: '0.0.0.0' } },
    { server: { port: 3000 } },
    { preview: { port: 3000 } },
    { server: { strictPort: false } },
    { preview: { strictPort: false } },
    { server: { hmr: { port: 24678 } } },
    { server: { hmr: { host: '0.0.0.0' } } },
  ]) {
    await assert.rejects(load(options), /loopback/);
  }
}
