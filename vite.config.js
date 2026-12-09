import { defineConfig } from 'vite';
import { WebSocketServer } from 'ws';

const DEV_RELAY_PATH = '/ws-dev';

function devRelay() {
  let nextClientId = 1;
  return {
    name: 'lanza-orbes-dev-relay',
    configureServer(server) {
      const wss = new WebSocketServer({ noServer: true });

      server.httpServer?.on('upgrade', (req, socket, head) => {
        const pathname = new URL(req.url, 'http://localhost').pathname;
        if (pathname !== DEV_RELAY_PATH) return;
        wss.handleUpgrade(req, socket, head, (ws) => {
          wss.emit('connection', ws, req);
        });
      });

      wss.on('connection', (ws) => {
        ws.relayId = `dev-${nextClientId++}`;
        ws.isAlive = true;
        ws.on('pong', () => { ws.isAlive = true; });

        ws.on('message', (raw) => {
          let packet;
          try {
            packet = JSON.parse(raw.toString());
          } catch {
            return;
          }
          if (!packet || typeof packet !== 'object') return;
          if (!packet.type) return;
          if (!packet.id) packet.id = ws.relayId;
          const data = JSON.stringify(packet);
          for (const client of wss.clients) {
            if (client !== ws && client.readyState === ws.OPEN) {
              client.send(data);
            }
          }
        });

        ws.on('close', () => {
          const data = JSON.stringify({ type: 'leave', id: ws.relayId });
          for (const client of wss.clients) {
            if (client !== ws && client.readyState === ws.OPEN) {
              client.send(data);
            }
          }
        });
      });

      const interval = setInterval(() => {
        for (const client of wss.clients) {
          if (client.isAlive === false) {
            client.terminate();
            continue;
          }
          client.isAlive = false;
          try { client.ping(); } catch {}
        }
      }, 30000);

      server.httpServer?.once('close', () => clearInterval(interval));
    },
  };
}

export default defineConfig({
  plugins: [devRelay()],
});
