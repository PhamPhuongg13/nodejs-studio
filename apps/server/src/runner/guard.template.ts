export interface GuardOptions {
  networkMode: 'none' | 'loopback-only';
  workspaceDirUrl: string;
  realNodeModulesDir: string | null;
  allowedPackages: string[];
}

export function generateGuardScript(options: GuardOptions): string {
  return `// Auto-generated Node.js Studio Sandbox Preload Guard
import { createRequire, registerHooks, syncBuiltinESMExports } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const NETWORK_MODE = ${JSON.stringify(options.networkMode)};
const WORKSPACE_DIR_URL = ${JSON.stringify(options.workspaceDirUrl)};
const REAL_NODE_MODULES_DIR = ${JSON.stringify(options.realNodeModulesDir)};
const NODE_MODULES_DIR_URL = REAL_NODE_MODULES_DIR
  ? pathToFileURL(REAL_NODE_MODULES_DIR + path.sep).href
  : null;
const ALLOWED_PACKAGES = new Set(${JSON.stringify(options.allowedPackages)});

for (const key of Object.keys(process.env)) {
  if (key !== 'NODE_ENV' && key !== 'PATH') {
    delete process.env[key];
  }
}

const require = createRequire(import.meta.url);
const http = require('node:http');
const https = require('node:https');
const http2 = require('node:http2');
const net = require('node:net');
const tls = require('node:tls');
const dgram = require('node:dgram');
const dns = require('node:dns');
const dnsPromises = require('node:dns/promises');
const childProcess = require('node:child_process');
const workerThreads = require('node:worker_threads');

function sandboxError(code, message) {
  const err = new Error(message);
  err.code = code;
  return err;
}

// 1. Package allowlist & resolution hook (prevents loading workspace/server packages)
function getBarePackageName(specifier) {
  if (specifier.startsWith('@')) {
    const parts = specifier.split('/');
    return parts.length >= 2 ? parts[0] + '/' + parts[1] : specifier;
  }
  return specifier.split('/')[0];
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    const parentURL = context.parentURL ?? '';
    const parentIsWorkspace = parentURL.startsWith(WORKSPACE_DIR_URL);
    const parentIsDependency = Boolean(
      NODE_MODULES_DIR_URL && parentURL.startsWith(NODE_MODULES_DIR_URL),
    );
    const isBare =
      !specifier.startsWith('.') &&
      !specifier.startsWith('/') &&
      !specifier.startsWith('node:') &&
      !specifier.startsWith('file:') &&
      !specifier.startsWith('data:');

    if (isBare && parentIsWorkspace) {
      const pkgName = getBarePackageName(specifier);
      if (!ALLOWED_PACKAGES.has(pkgName)) {
        throw sandboxError(
          'ERR_SANDBOX_PACKAGE_BLOCKED',
          'Package "' + pkgName + '" is not permitted in this sandbox profile.',
        );
      }
      if (REAL_NODE_MODULES_DIR) {
        const anchorUrl = pathToFileURL(path.join(REAL_NODE_MODULES_DIR, '_anchor.js')).href;
        return nextResolve(specifier, { ...context, parentURL: anchorUrl });
      }
    }

    // A data: module could otherwise become an untrusted intermediary whose
    // parent URL no longer points at the workspace.
    if (specifier.startsWith('data:') && (parentIsWorkspace || parentURL.startsWith('data:'))) {
      throw sandboxError(
        'ERR_SANDBOX_PACKAGE_BLOCKED',
        'Inline data modules are not permitted in this sandbox profile.',
      );
    }

    const resolved = nextResolve(specifier, context);
    if (
      NODE_MODULES_DIR_URL &&
      resolved.url.startsWith(NODE_MODULES_DIR_URL) &&
      !parentIsDependency
    ) {
      throw sandboxError(
        'ERR_SANDBOX_PACKAGE_BLOCKED',
        'Direct file imports from node_modules are not permitted.',
      );
    }
    return resolved;
  },
});

// 2. Belt-and-suspenders block on child_process & worker_threads
const blockSpawn = (api) => () => {
  throw sandboxError('ERR_SANDBOX_FORBIDDEN', 'Sandbox blocked process/worker API: ' + api);
};

for (const fn of ['spawn', 'spawnSync', 'exec', 'execSync', 'execFile', 'execFileSync', 'fork']) {
  childProcess[fn] = blockSpawn('child_process.' + fn);
}
workerThreads.Worker = class BlockedWorker {
  constructor() {
    throw sandboxError('ERR_SANDBOX_FORBIDDEN', 'Sandbox blocked worker_threads.Worker');
  }
};

// 3. Network Isolation
const allowedLoopbackPorts = new Set();

function isLoopbackHost(host) {
  if (host === undefined || host === null || host === '') return true;
  const h = String(host).toLowerCase().replace(/^\\[|\\]$/g, '');
  return h === '127.0.0.1' || h === 'localhost' || h === '::1' || h === '0:0:0:0:0:0:0:1';
}

function parseNetConnectTarget(args) {
  const first = args[0];
  if (first && typeof first === 'object' && !Array.isArray(first)) {
    return {
      port: first.port !== undefined ? Number(first.port) : undefined,
      host: first.host,
      path: first.path,
    };
  }
  if (Array.isArray(first)) {
    return parseNetConnectTarget(first);
  }
  if (typeof first === 'string' && Number.isNaN(Number(first))) {
    return { path: first };
  }
  const port = Number(first);
  const host = typeof args[1] === 'string' ? args[1] : undefined;
  return { port, host };
}

function parseHttpTarget(args) {
  const first = args[0];
  if (typeof first === 'string' || first instanceof URL) {
    const parsed = new URL(String(first));
    const opts = typeof args[1] === 'object' && args[1] !== null && typeof args[1] !== 'function' ? args[1] : {};
    return {
      protocol: parsed.protocol,
      host: opts.hostname || opts.host || parsed.hostname,
      port: opts.port ? Number(opts.port) : parsed.port ? Number(parsed.port) : parsed.protocol === 'https:' ? 443 : 80,
    };
  }
  if (first && typeof first === 'object') {
    const protocol = first.protocol || 'http:';
    const rawHost = first.hostname || first.host || 'localhost';
    const host = String(rawHost).split(':')[0];
    const port = first.port ? Number(first.port) : protocol === 'https:' ? 443 : 80;
    return { protocol, host, port };
  }
  return { protocol: 'http:', host: undefined, port: undefined };
}

const blockNetwork = (api) => () => {
  throw sandboxError(
    'ERR_SANDBOX_NETWORK_BLOCKED',
    'Outbound network access (' + api + ') is blocked by sandbox profile.',
  );
};

// Always block HTTPS, HTTP2, TLS, UDP/Dgram, WebSocket
https.request = blockNetwork('https.request');
https.get = blockNetwork('https.get');
http2.connect = blockNetwork('http2.connect');
tls.connect = blockNetwork('tls.connect');
tls.createServer = blockNetwork('tls.createServer');
dgram.createSocket = blockNetwork('dgram.createSocket');

const origFetch = globalThis.fetch;

if (NETWORK_MODE === 'none') {
  http.request = blockNetwork('http.request');
  http.get = blockNetwork('http.get');
  http.createServer = blockNetwork('http.createServer');
  net.connect = blockNetwork('net.connect');
  net.createConnection = blockNetwork('net.createConnection');
  net.Socket.prototype.connect = blockNetwork('net.Socket.connect');
  net.Server.prototype.listen = blockNetwork('net.Server.listen');
  dns.lookup = blockNetwork('dns.lookup');
  dns.resolve = blockNetwork('dns.resolve');
  dns.resolve4 = blockNetwork('dns.resolve4');
  dns.resolve6 = blockNetwork('dns.resolve6');
  dnsPromises.lookup = blockNetwork('dns/promises.lookup');
  dnsPromises.resolve = blockNetwork('dns/promises.resolve');

  Object.defineProperty(globalThis, 'fetch', {
    value: async () => blockNetwork('fetch')(),
    writable: false,
    configurable: false,
  });
} else {
  // loopback-only mode (http-sandbox / express-sandbox / local-lab)
  const origListen = net.Server.prototype.listen;
  const origSocketConnect = net.Socket.prototype.connect;
  const origNetConnect = net.connect;
  const origNetCreateConnection = net.createConnection;
  const origHttpRequest = http.request;
  const origHttpGet = http.get;
  const origDnsLookup = dns.lookup;
  const origDnsPromisesLookup = dnsPromises.lookup;

  net.Server.prototype.listen = function sandboxListen(...args) {
    const first = args[0];
    if (args.length === 0 || typeof first === 'function') {
      const cb = typeof first === 'function' ? first : undefined;
      args = cb ? [{ port: 0, host: '127.0.0.1' }, cb] : [{ port: 0, host: '127.0.0.1' }];
    } else if (first && typeof first === 'object' && !Array.isArray(first)) {
      if (first.path) {
        throw sandboxError('ERR_SANDBOX_NETWORK_BLOCKED', 'UNIX domain sockets are blocked in sandbox.');
      }
      if (first.host && !isLoopbackHost(first.host)) {
        throw sandboxError('ERR_SANDBOX_NETWORK_BLOCKED', 'Non-loopback bind host "' + first.host + '" is blocked.');
      }
      args[0] = { ...first, host: '127.0.0.1' };
    } else if (typeof first === 'number') {
      if (typeof args[1] === 'string') {
        if (!isLoopbackHost(args[1])) {
          throw sandboxError('ERR_SANDBOX_NETWORK_BLOCKED', 'Non-loopback bind host "' + args[1] + '" is blocked.');
        }
        args[1] = '127.0.0.1';
      } else {
        args.splice(1, 0, '127.0.0.1');
      }
    }

    this.once('listening', () => {
      const addr = this.address();
      if (addr && typeof addr === 'object' && typeof addr.port === 'number') {
        allowedLoopbackPorts.add(addr.port);
        this.once('close', () => {
          allowedLoopbackPorts.delete(addr.port);
        });
      }
    });

    return origListen.apply(this, args);
  };

  function assertAllowedLoopbackTarget(api, host, port) {
    if (!isLoopbackHost(host)) {
      throw sandboxError(
        'ERR_SANDBOX_NETWORK_BLOCKED',
        'Outbound network to "' + host + '" via ' + api + ' is blocked in sandbox.',
      );
    }
    if (!port || !allowedLoopbackPorts.has(Number(port))) {
      throw sandboxError(
        'ERR_SANDBOX_NETWORK_BLOCKED',
        'Connection to port ' + String(port) + ' via ' + api + ' is blocked (only sandbox-owned loopback servers allowed).',
      );
    }
  }

  net.Socket.prototype.connect = function sandboxSocketConnect(...args) {
    const target = parseNetConnectTarget(args);
    if (target.path) {
      throw sandboxError('ERR_SANDBOX_NETWORK_BLOCKED', 'UNIX domain socket connect is blocked.');
    }
    assertAllowedLoopbackTarget('net.Socket.connect', target.host, target.port);
    return origSocketConnect.apply(this, args);
  };

  net.connect = function sandboxNetConnect(...args) {
    const target = parseNetConnectTarget(args);
    assertAllowedLoopbackTarget('net.connect', target.host, target.port);
    return origNetConnect.apply(this, args);
  };

  net.createConnection = function sandboxCreateConnection(...args) {
    const target = parseNetConnectTarget(args);
    assertAllowedLoopbackTarget('net.createConnection', target.host, target.port);
    return origNetCreateConnection.apply(this, args);
  };

  http.request = function sandboxHttpRequest(...args) {
    const target = parseHttpTarget(args);
    if (target.protocol !== 'http:') {
      throw sandboxError('ERR_SANDBOX_NETWORK_BLOCKED', 'Non-HTTP protocol blocked in sandbox.');
    }
    assertAllowedLoopbackTarget('http.request', target.host, target.port);
    return origHttpRequest.apply(this, args);
  };

  http.get = function sandboxHttpGet(...args) {
    const target = parseHttpTarget(args);
    if (target.protocol !== 'http:') {
      throw sandboxError('ERR_SANDBOX_NETWORK_BLOCKED', 'Non-HTTP protocol blocked in sandbox.');
    }
    assertAllowedLoopbackTarget('http.get', target.host, target.port);
    return origHttpGet.apply(this, args);
  };

  dns.lookup = function sandboxDnsLookup(hostname, options, cb) {
    const callback = typeof options === 'function' ? options : cb;
    if (!isLoopbackHost(hostname)) {
      const err = sandboxError('ERR_SANDBOX_NETWORK_BLOCKED', 'DNS lookup for "' + hostname + '" is blocked.');
      if (typeof callback === 'function') {
        queueMicrotask(() => callback(err));
        return;
      }
      throw err;
    }
    return origDnsLookup.apply(this, arguments);
  };

  dnsPromises.lookup = async function sandboxDnsPromisesLookup(hostname, options) {
    if (!isLoopbackHost(hostname)) {
      throw sandboxError('ERR_SANDBOX_NETWORK_BLOCKED', 'DNS lookup for "' + hostname + '" is blocked.');
    }
    return origDnsPromisesLookup.apply(this, arguments);
  };

  dns.resolve = blockNetwork('dns.resolve');
  dns.resolve4 = blockNetwork('dns.resolve4');
  dns.resolve6 = blockNetwork('dns.resolve6');
  dnsPromises.resolve = blockNetwork('dns/promises.resolve');

  Object.defineProperty(globalThis, 'fetch', {
    value: async function sandboxFetch(input, init) {
      const rawUrl = typeof input === 'string' || input instanceof URL ? String(input) : input?.url;
      if (!rawUrl) {
        throw sandboxError('ERR_SANDBOX_NETWORK_BLOCKED', 'Invalid URL passed to fetch');
      }
      const parsed = new URL(rawUrl);
      if (parsed.protocol !== 'http:') {
        throw sandboxError('ERR_SANDBOX_NETWORK_BLOCKED', 'External protocol "' + parsed.protocol + '" is blocked in sandbox fetch.');
      }
      const port = parsed.port ? Number(parsed.port) : 80;
      assertAllowedLoopbackTarget('fetch', parsed.hostname, port);
      return origFetch(input, init);
    },
    writable: false,
    configurable: false,
  });
}

if ('WebSocket' in globalThis) {
  Object.defineProperty(globalThis, 'WebSocket', {
    value: class BlockedWebSocket {
      constructor() {
        throw sandboxError('ERR_SANDBOX_NETWORK_BLOCKED', 'WebSocket is blocked in sandbox.');
      }
    },
    writable: false,
    configurable: false,
  });
}

syncBuiltinESMExports();

// 4. Block raw C++ binding escape hatches
const BLOCKED_BINDINGS = new Set([
  'tcp_wrap',
  'udp_wrap',
  'cares_wrap',
  'tls_wrap',
  'spawn_sync',
  'process_wrap',
  'pipe_wrap',
  'tty_wrap',
  'fs',
]);

if (typeof process.binding === 'function') {
  const origBinding = process.binding.bind(process);
  Object.defineProperty(process, 'binding', {
    value: function guardedBinding(name) {
      if (BLOCKED_BINDINGS.has(name)) {
        throw sandboxError('ERR_SANDBOX_FORBIDDEN', 'process.binding("' + name + '") is blocked in sandbox.');
      }
      return origBinding(name);
    },
    writable: false,
    configurable: false,
  });
}

if (typeof process._linkedBinding === 'function') {
  Object.defineProperty(process, '_linkedBinding', {
    value: () => {
      throw sandboxError('ERR_SANDBOX_FORBIDDEN', 'process._linkedBinding is blocked in sandbox.');
    },
    writable: false,
    configurable: false,
  });
}
`;
}
