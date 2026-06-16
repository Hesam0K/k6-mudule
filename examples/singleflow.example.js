// examples/single_flow_example.js
import http from 'k6/http';
import { check, sleep } from 'k6';
import { buildOptions } from '../config/options.js';
import { singleFlow } from '../config/scenarios.js';

// استفاده از سناریو singleFlow بدون env variables
export const options = buildOptions('singleFlow',);

export default function () {
    // ارسال درخواست به API عمومی و مطمئن
    const response = http.get('https://httpbin.org/get');
    
    // بررسی صحت پاسخ
    check(response, {
        '✅ status is 200': (r) => r.status === 200,
        '✅ response time < 2000ms': (r) => r.timings.duration < 2000,
        '✅ response is JSON': (r) => {
            try {
                JSON.parse(r.body);
                return true;
            } catch (e) {
                return false;
            }
        },
    });
    
    sleep(1);
}