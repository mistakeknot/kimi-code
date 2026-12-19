interface Listener {
  host?: unknown;
  port?: number;
  strictPort?: boolean;
}

interface DevListener extends Listener {
  middlewareMode?: unknown;
  ws?: unknown;
  hmr?: unknown;
}

export function loopbackOnly(devPort: number, previewPort: number) {
  function local(listener: Listener, port: number) {
    // Port 3000 is a reverse-proxy target, even when bound to loopback.
    return listener.host === '127.0.0.1' && listener.strictPort &&
      listener.port === port && Number.isInteger(port) && port > 0 && port <= 65535 &&
      port !== 3000;
  }

  return {
    name: 'loopback-only',
    apply: 'serve' as const,
    configResolved({ server, preview }: { server: DevListener; preview: Listener }) {
      const socket = server.hmr;
      if (
        !local(server, devPort) || !local(preview, previewPort) ||
        (server.middlewareMode && server.ws !== false) ||
        (socket && typeof socket === 'object' &&
          ('host' in socket || 'port' in socket || 'server' in socket))
      ) {
        throw new Error(`Use loopback on dev port ${devPort} or preview port ${previewPort}. Port 3000 is reserved.`);
      }
    },
  };
}
