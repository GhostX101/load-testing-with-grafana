import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

// Grafana's public demo shop, built to be load tested. Point BASE_URL at your own
// app only with its owner's agreement - 20 users for 4 minutes is real traffic.
const BASE_URL = __ENV.BASE_URL || 'https://quickpizza.grafana.com';

const errorRate = new Rate('error_rate');

export const options = {
    stages: [
        { duration: '30s', target: 5 },   // warm up
        { duration: '1m', target: 10 },
        { duration: '1m30s', target: 20 }, // steady peak
        { duration: '30s', target: 0 },   // ramp down
    ],
    thresholds: {
        http_req_duration: ['p(95)<1500'], // GitHub runners sit far from most servers
        http_req_failed: ['rate<0.01'],
        error_rate: ['rate<0.01'],
        checks: ['rate>0.99'],
    },
};

export default function () {
    const res = http.get(`${BASE_URL}/`);

    const ok = check(res, {
        'home page returns 200': (r) => r.status === 200,
        'home page has content': (r) => r.body && r.body.length > 0,
    });

    errorRate.add(!ok);
    sleep(1);
}
