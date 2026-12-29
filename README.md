# minetest-wasm-proxy

WebSocket to UDP proxy that connects Plextoria's in-browser Minetest client to its game servers.

Browsers can't open UDP sockets, and Minetest servers only speak UDP. The WebAssembly client opens a WebSocket to this proxy instead, and the proxy relays packets to the right server.

> **Status:** Plextoria's servers are offline. This code is published for reference and is not actively maintained.

This is a modified version of [paradust7's minetest-wasm-sample-proxy](https://github.com/paradust7/minetest-wasm-sample-proxy). The main change is that routes can be added and removed while the proxy is running, so worlds can start and stop without restarting it.

## How it works

1. The client asks to connect to a virtual IP, such as `192.168.0.2`.
2. The proxy looks that IP up in its route table to find the real address and port.
3. If a route exists, packets are relayed in both directions. If not, the connection is refused.

Only Minetest packets are forwarded. Clients can reach only the servers in the route table, so this is not an open proxy. The upstream project's VPN mode, which lets browser clients connect to each other, is also still included.

## Running it

Requires Node.js and npm.

```bash
npm install
node main.js
```

| Port | Bound to | Purpose |
|------|----------|---------|
| 8888 | `127.0.0.1` | WebSocket connections from players |
| 8889 | `127.0.0.1` | Route management API |

Both ports listen on localhost only. To accept players, put a web server in front of port 8888. An example for Nginx:

```nginx
location /proxy {
    proxy_pass http://127.0.0.1:8888;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_read_timeout 1h;
}
```

**Do not expose port 8889.** The management API has no authentication.

## Managing routes

Static routes, loaded at startup, live in `settings.js`:

```js
export const DIRECT_PROXY = [
    // [virtual_ip, real_ip, real_port]
    ['192.168.0.1', '127.0.0.1', 30000],
];
```

Routes can also be changed at runtime:

| Request | What it does |
|---------|--------------|
| `POST /add?vip=192.168.0.2&ip=127.0.0.1&port=30001` | Add or replace a route |
| `POST /remove?vip=192.168.0.2` | Remove a route |
| `GET /routes` | List all routes as JSON |

```bash
curl -X POST "http://127.0.0.1:8889/add?vip=192.168.0.2&ip=127.0.0.1&port=30001"
```

Runtime routes are kept in memory and are lost when the proxy restarts. On Plextoria, [minetest-orchestrator](https://github.com/Gameclusters/minetest-orchestrator) registers and removes them.

## Related repos

- [plextoria](https://github.com/Gameclusters/plextoria): website and API
- [minetest-orchestrator](https://github.com/Gameclusters/minetest-orchestrator): starts and stops game servers
- [minetest-wasm-build](https://github.com/Gameclusters/minetest-wasm-build): browser launcher
- [plextoria-core](https://github.com/Gameclusters/plextoria-core): Lua mod loaded in every world

## License

MIT. See [LICENSE](LICENSE). Original work copyright (c) 2023 paradust7.
