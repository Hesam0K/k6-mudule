import { buildOptions } from '../config/options.js';
import { abortOnFailThreshold, strictThresholds } from '../config/thresholds.js';
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = buildOptions(
    'step_load', { preAllocatedVUs: 200, targetRate: 300, totalSteps: 4 },
    abortOnFailThreshold,    // ترشهلد توقف خودکار
    strictThresholds,        // ترشهلدهای سخت‌گیرانه
    { 'http_req_waiting': ['p(95)<300'] } // ترشهلد شخصی
);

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