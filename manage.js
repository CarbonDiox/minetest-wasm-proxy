'use strict';

import http from 'http';
import { PROXY_MAP } from './routes.js';

const MANAGE_PORT = 8889;
const MANAGE_HOST = '127.0.0.1';

const server = http.createServer((req, res) => {
    const url = new URL(req.url, `http://${MANAGE_HOST}`);

    // POST /add?vip=192.168.0.2&ip=127.0.0.1&port=30001
    if (req.method === 'POST' && url.pathname === '/add') {
        const vip = url.searchParams.get('vip');
        const ip = url.searchParams.get('ip');
        const port = parseInt(url.searchParams.get('port'));
        if (!vip || !ip || !port) {
            res.writeHead(400);
            res.end('Missing vip, ip, or port');
            return;
        }
        PROXY_MAP.set(vip, [ip, port]);
        console.log(`[manage] Added route ${vip} -> ${ip}:${port}`);
        res.writeHead(200);
        res.end('OK');

    // POST /remove?vip=192.168.0.2
    } else if (req.method === 'POST' && url.pathname === '/remove') {
        const vip = url.searchParams.get('vip');
        if (!vip) {
            res.writeHead(400);
            res.end('Missing vip');
            return;
        }
        PROXY_MAP.delete(vip);
        console.log(`[manage] Removed route ${vip}`);
        res.writeHead(200);
        res.end('OK');

    // GET /routes
    } else if (req.method === 'GET' && url.pathname === '/routes') {
        const routes = [];
        for (const [vip, [ip, port]] of PROXY_MAP) {
            routes.push({ vip, ip, port });
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(routes));

    } else {
        res.writeHead(404);
        res.end('Not found');
    }
});

server.listen(MANAGE_PORT, MANAGE_HOST, () => {
    console.log(`[manage] Listening on ${MANAGE_HOST}:${MANAGE_PORT}`);
});
