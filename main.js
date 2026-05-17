'use strict';

import './manage.js';
import { PROXY_PORT } from './settings.js';
import { WebSocketServer } from 'ws';
import { Client } from './client.js';

const options = {};
options.port = PROXY_PORT;
options.host = '127.0.0.1';
const wss = new WebSocketServer(options);

let connId = 1;
wss.on('connection', (socket, request) => {
    new Client(connId++, socket, request);
});

console.log(`Proxy listening on port ${PROXY_PORT}`);

wss.on('error', (err) => {
    console.error('WebSocketServer error:', err);
});
