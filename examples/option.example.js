// scenarios/auth.test.js
import { buildOptions } from '../config/options.js';
import { abortOnFailThreshold, strictThresholds } from '../config/thresholds.js';
// import { login } from '../modules/auth.js'; 

// 1. خواندن تنظیمات از Environment Variables
const scenarioType = __ENV.SCENARIO_TYPE || 'step_load';
const vus = parseInt(__ENV.VUS) || 5;
const targetRate = parseInt(__ENV.TARGET_RATE) || 400;
const totalSteps = parseInt(__ENV.TOTAL_STEPS) || 4;

// 2. ساخت options با استفاده از ماژول config
export const options = buildOptions(
    scenarioType,
    {
        vus: vus,
        targetRate: targetRate,
        totalSteps: totalSteps,
        duration: __ENV.DURATION || '5m',
        holdDuration: __ENV.HOLD_DURATION || '5m'
    },
    
    // 🎯 اینجا جادوی ترکیب ترشهلدها رخ می‌دهد!
    // شما می‌توانید هر تعداد آبجکت ترشهلد که از قبل تعریف کرده‌اید را به عنوان آرگومان پاس دهید:
    abortOnFailThreshold, // ترشهلد توقف خودکار در صورت خطا
    
    {
        // یا حتی همان‌جا یک ترشهلد کاملاً اختصاصی برای همین تست تعریف کنید:
        'http_req_duration': ['p(95)<1000'] 
    }
);

// 3. تابع Setup
export function setup() {
    return { token: 'dummy_token' };
}

// 4. تابع اصلی تست
export default function (data) {
    // login(data.token);
    console.log('Test is running smoothly with combined thresholds!');
}