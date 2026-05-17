'use strict';

import { DIRECT_PROXY } from './settings.js';

// Mutable route table seeded from static config.
// [virtual_ip, real_ip, real_port] -> same format as DIRECT_PROXY
export const PROXY_MAP = new Map(DIRECT_PROXY.map(([vip, ip, port]) => [vip, [ip, port]]));
