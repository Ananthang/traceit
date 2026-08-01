import {createReadStream} from 'node:fs';
import {realpath, stat} from 'node:fs/promises';
import {createServer} from 'node:http';
import {extname, resolve, sep} from 'node:path';

const distRoot = resolve('dist');
const port = Number(process.env.TRACET_PREVIEW_PORT ?? 4173);
const contentTypes = new Map([
  ['.css', 'text/css; charset=utf-8'],
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.map', 'application/json; charset=utf-8'],
  ['.png', 'image/png'],
  ['.woff2', 'font/woff2'],
]);

const server = createServer((request, response) => {
  void handle(request, response).catch(() => {
    if (!response.headersSent) response.writeHead(500);
    response.end();
  });
});

async function handle(request, response) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, {allow: 'GET, HEAD'});
    response.end();
    return;
  }

  const requestUrl = new URL(request.url ?? '/', 'http://127.0.0.1');
  if (requestUrl.pathname === '/health') {
    response.writeHead(200, {'content-type': 'text/plain'});
    response.end(request.method === 'HEAD' ? undefined : 'ok');
    return;
  }

  // Malformed percent-encoding ("/%", "/%zz") must be a 400, not an unhandled
  // URIError that takes the whole server down mid-suite.
  let relativePath;
  try {
    relativePath = decodeURIComponent(requestUrl.pathname).replace(/^\/+/u, '');
  } catch {
    response.writeHead(400, {'content-type': 'text/plain'});
    response.end('bad request');
    return;
  }

  let path = resolve(distRoot, relativePath);
  if (path !== distRoot && !path.startsWith(`${distRoot}${sep}`)) {
    response.writeHead(403);
    response.end();
    return;
  }

  try {
    if ((await stat(path)).isDirectory()) path = resolve(path, 'index.html');
    // Resolve symlinks before trusting the prefix check: a link inside dist/
    // would otherwise escape the root.
    const realPath = await realpath(path);
    if (realPath !== distRoot && !realPath.startsWith(`${distRoot}${sep}`)) {
      response.writeHead(403);
      response.end();
      return;
    }
    const fileStat = await stat(realPath);
    const headers = {
      'content-length': fileStat.size,
      'content-type':
        contentTypes.get(extname(realPath)) ?? 'application/octet-stream',
    };
    if (request.method === 'HEAD') {
      response.writeHead(200, headers);
      response.end();
      return;
    }
    const stream = createReadStream(realPath);
    // The 200 and content-length are already committed at this point, so a
    // read failure can only be handled by destroying the response.
    stream.on('error', () => {
      response.destroy();
    });
    response.writeHead(200, headers);
    stream.pipe(response);
  } catch (error) {
    response.writeHead(404, {'content-type': 'text/plain'});
    response.end(error instanceof Error ? 'not found' : 'invalid request');
  }
}

server.on('error', (error) => {
  process.stderr.write(
    error.code === 'EADDRINUSE'
      ? `PREVIEW_PORT_IN_USE: ${port} is already bound; stop the other server or set TRACET_PREVIEW_PORT\n`
      : `PREVIEW_SERVER_ERROR: ${error.message}\n`,
  );
  process.exit(1);
});

server.listen(port, '127.0.0.1');
