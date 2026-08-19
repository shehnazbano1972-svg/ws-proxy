const http = require('http');
const WebSocket = require('ws');

// Your bot's WebSocket address (internal, no SSL)
const BOT_WS_URL = 'ws://free-us1.nexiohost.in:9143';

const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('WebSocket Proxy is running!');
});

const wss = new WebSocket.Server({ server });

wss.on('connection', (clientWs) => {
    console.log('Client connected to proxy');

    // Connect to your bot
    const botWs = new WebSocket(BOT_WS_URL);

    botWs.on('open', () => {
        console.log('Connected to bot');
        // Forward messages from client to bot
        clientWs.on('message', (msg) => {
            if (botWs.readyState === WebSocket.OPEN) {
                botWs.send(msg);
            }
        });

        // Forward messages from bot to client
        botWs.on('message', (msg) => {
            if (clientWs.readyState === WebSocket.OPEN) {
                clientWs.send(msg);
            }
        });

        // Handle disconnections
        clientWs.on('close', () => {
            if (botWs.readyState === WebSocket.OPEN) botWs.close();
        });
        botWs.on('close', () => {
            if (clientWs.readyState === WebSocket.OPEN) clientWs.close();
        });
    });

    botWs.on('error', (err) => {
        console.error('Bot WebSocket error:', err.message);
        clientWs.close();
    });

    clientWs.on('error', (err) => {
        console.error('Client WebSocket error:', err.message);
        botWs.close();
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
    console.log(`Proxy running on port ${PORT}`);
});
