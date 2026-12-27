// Loaded into `next dev` before anything else (NODE_OPTIONS in package.json, `dev`). The dev
// server answers this machine and addresses, not names of other sites: a request or a websocket
// that came by another name is answered 403 before Next hears of it.
import { Server } from 'node:http';
import { isIPv4, isIPv6 } from 'node:net';

// The rule, all of it. `localhost` and the names under it are this machine in every browser. An
// address is served too, because `yarn dev` is opened from a phone by the machine's address. A
// Mac's own name (`my-mac.local`) is a name like any other and is not served: to open the site by
// it, compare `name` with it here, in full. A missing Host is not served either.
const isServed = (host = '') => {
  const name = host.toLowerCase().replace(/:\d+$/, '');
  return (
    name === 'localhost' ||
    name.endsWith('.localhost') ||
    isIPv4(name) ||
    (/^\[.+\]$/.test(name) && isIPv6(name.slice(1, -1)))
  );
};

const REFUSED_UPGRADE = 'HTTP/1.1 403 Forbidden\r\nConnection: close\r\nContent-Length: 0\r\n\r\n';

const refuse = {
  request: (response) => {
    response.writeHead(403, { 'Content-Type': 'text/plain' }).end('Forbidden');
  },
  upgrade: (socket) => {
    // Node takes its own handler off a socket it hands over, and an error nobody hears of would
    // end the server.
    socket.on('error', () => {});
    socket.end(REFUSED_UPGRADE, () => socket.destroy());
  },
};

// On the class and not on one server: Next makes its server itself. This also runs in Next's
// other processes, which have no server or one that this machine asks.
const emit = Server.prototype.emit;
Server.prototype.emit = function emitToServedHosts(event, ...args) {
  if (event === 'request' || event === 'upgrade') {
    const [request, answer] = args;
    if (!isServed(request.headers.host)) {
      refuse[event](answer);
      return true;
    }
  }
  return emit.call(this, event, ...args);
};
