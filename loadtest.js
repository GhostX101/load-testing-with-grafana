import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '1m', target: 20 },  // ramp-up to 20 VUs
    { duration: '3m', target: 20 },  // steady state
    { duration: '1m', target: 0 },   // ramp-down
  ],
  thresholds: {
    http_req_failed:                      ['rate<0.01'],   // <1% errors
    'http_req_duration{name:ceven_home}': ['p(95)<2000', 'p(99)<4000'],
    'http_req_duration{name:swayosoo_home}': ['p(95)<2000', 'p(99)<4000'],
    checks:                               ['rate>0.99'],   // >99% checks must pass
  },
};


const CEVEN_URL    = __ENV.CEVEN_BASE_URL    || 'https://ceven.com';
const SWAYOSOO_URL = __ENV.SWAYOSOO_BASE_URL || 'https://swayosoo.com';

export default function () {
  // --- ceven.com Homepage ---
  const cevenRes = http.get(`${CEVEN_URL}/`, {
    tags: { name: 'ceven_home' },
  });
  check(cevenRes, {
    'ceven homepage status 200':         (r) => r.status === 200,
    'ceven homepage body not empty':     (r) => r.body && r.body.length > 0,
    'ceven homepage response time < 2s': (r) => r.timings.duration < 2000,
  });

  sleep(1);

  // --- swayosoo.com Homepage ---
  const swayosooRes = http.get(`${SWAYOSOO_URL}/`, {
    tags: { name: 'swayosoo_home' },
  });
  check(swayosooRes, {
    'swayosoo homepage status 200':         (r) => r.status === 200,
    'swayosoo homepage body not empty':     (r) => r.body && r.body.length > 0,
    'swayosoo homepage response time < 2s': (r) => r.timings.duration < 2000,
  });

  sleep(1);
}