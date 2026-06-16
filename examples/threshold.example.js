import { buildOptions } from '../config/options.js';
import { abortOnFailThreshold, strictThresholds } from '../config/thresholds.js';

export const options = buildOptions(
    'stress',
    { targetRate: 800, holdDuration: '10m' },
    abortOnFailThreshold,    // ترشهلد توقف خودکار
    strictThresholds,        // ترشهلدهای سخت‌گیرانه
    { 'http_req_waiting': ['p(95)<300'] } // ترشهلد شخصی
);