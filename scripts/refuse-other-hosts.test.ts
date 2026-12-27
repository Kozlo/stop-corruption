import { spawn, type ChildProcess } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { connect } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Every script of package.json that starts `next dev` is run as it is written, in a copy of the
// folder with a space in its name, where `next` is a plain server that answers everyone: what it
// does not answer, the preload refused. That server starts in another folder, so the preload is
// found from anywhere.
const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { scripts } = JSON.parse(readFileSync(path.join(APP, 'package.json'), 'utf8')) as {
  scripts: Record<string, string>;
};
const DEV_SCRIPTS = Object.entries(scripts).filter(([, command]) => command.includes('next dev'));

const SERVER = `
const server = require('node:http').createServer((request, response) => response.end('served'));
server.on('upgrade', (request, socket) => socket.end('HTTP/1.1 101 Switching Protocols\\r\\n\\r\\n'));
server.listen(0, '127.0.0.1', () => {
  console.log(JSON.stringify({ port: server.address().port, title: process.title }));
});
process.stdin.on('end', () => process.exit()).resume();
`;

const folder = mkdtempSync(path.join(tmpdir(), 'refuse-other-hosts-'));
const app = path.join(folder, 'my site');
const bin = path.join(folder, 'bin');

beforeAll(() => {
  const preload = 'scripts/refuse-other-hosts.mjs';
  cpSync(path.join(APP, preload), path.join(app, preload));
  writeFileSync(path.join(app, 'package.json'), '{ "type": "module" }');
  mkdirSync(bin);
  writeFileSync(path.join(bin, 'server.cjs'), SERVER);
  writeFileSync(path.join(bin, 'next'), `#!/bin/sh\ncd /\nexec node "${bin}/server.cjs"\n`, {
    mode: 0o755,
  });
});

afterAll(() => {
  rmSync(folder, { recursive: true, force: true });
});

/** The first line of the answer. It resolves only once the server has closed the connection. */
const ask = ({ port, head }: { port: number; head: string[] }): Promise<string> =>
  new Promise((resolve, reject) => {
    let answer = '';
    const socket = connect({ port, host: '127.0.0.1' });
    socket.setEncoding('utf8');
    socket.on('data', (chunk: string) => (answer += chunk));
    socket.on('error', reject);
    socket.on('close', () => {
      resolve(answer.split('\r\n')[0] ?? '');
    });
    socket.write(`${head.join('\r\n')}\r\n\r\n`);
  });

const request = (host: string) => ['GET /en HTTP/1.1', `Host: ${host}`, 'Connection: close'];

const upgrade = (host: string) => [
  'GET /_next/hmr HTTP/1.1',
  `Host: ${host}`,
  'Connection: Upgrade',
  'Upgrade: websocket',
];

it('finds the scripts that start the dev server', () => {
  expect(DEV_SCRIPTS.map(([name]) => name)).toContain('dev');
});

describe.each(DEV_SCRIPTS)('yarn %s', (_name, command) => {
  let server: ChildProcess;
  let port = 0;
  let title = '';

  beforeAll(async () => {
    server = spawn('sh', ['-c', command], {
      cwd: app,
      env: {
        ...process.env,
        PATH: [bin, path.dirname(process.execPath), process.env.PATH].join(path.delimiter),
        NODE_OPTIONS: '--title=mine',
      },
      stdio: ['pipe', 'pipe', 'inherit'],
    });
    const line = await new Promise<string>((resolve, reject) => {
      server.stdout?.once('data', (chunk: Buffer) => {
        resolve(chunk.toString());
      });
      server.once('exit', () => {
        reject(new Error('the server did not start'));
      });
    });
    ({ port, title } = JSON.parse(line) as { port: number; title: string });
  });

  afterAll(() => {
    server.stdin?.end();
  });

  it.each([
    'example.com',
    'example.com:3000',
    'localhost.example.com',
    'mylocalhost',
    '192.168.1.20.example.com:3000',
    'my-mac.local:3000',
    '',
  ])('refuses a request and a websocket for "%s"', async (host) => {
    expect(await ask({ port, head: request(host) })).toBe('HTTP/1.1 403 Forbidden');
    expect(await ask({ port, head: upgrade(host) })).toBe('HTTP/1.1 403 Forbidden');
  });

  it.each([
    'localhost',
    'Localhost:3000',
    'site.localhost:3000',
    '127.0.0.1:3000',
    '192.168.1.20:3000',
    '[::1]:3000',
    '[fe80::1c2a:3bff:fe4d:5e6f]',
  ])('serves a request and a websocket for "%s"', async (host) => {
    expect(await ask({ port, head: request(host) })).toBe('HTTP/1.1 200 OK');
    expect(await ask({ port, head: upgrade(host) })).toBe('HTTP/1.1 101 Switching Protocols');
  });

  it('refuses a request with no Host at all', async () => {
    expect(await ask({ port, head: ['GET / HTTP/1.0'] })).toBe('HTTP/1.1 403 Forbidden');
  });

  it('keeps the NODE_OPTIONS of the shell', () => {
    expect(title).toBe('mine');
  });
});
