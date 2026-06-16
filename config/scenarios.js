// config/scenarios.js

/**
 * @typedef {import('./types.js').Stage} Stage
 * @typedef {import('./types.js').ScenarioResult} ScenarioResult
 */

//---------------------------------------------------------
// ****** Utility functions ******

/**
 * تولید پله‌های سناریوی تست فشار پله‌ای.
 * بار سیستم را در چند پله افزایش داده و در هر پله مدتی ثابت نگه می‌دارد.
 * در انتها نیز یک مرحله کاهش بار تا صفر اضافه می‌شود.
 * 
 * @param {number} [totalSteps=4] - تعداد پله‌های افزایش بار
 * @param {number} [finalTargetRate=400] - نرخ هدف نهایی
 * @param {string} [rampUpDuration='1m'] - مدت زمان افزایش بار در هر پله
 * @param {string} [holdDuration='2m'] - مدت زمان نگه‌داری بار در هر پله
 * @returns {Stage[]} آرایه مراحل قابل استفاده در k6
 */
function generateStepStages(totalSteps = 4, finalTargetRate = 400, rampUpDuration = '1m', holdDuration = '2m') {
    /** @type {Stage[]} */
    const stages = [];
    const rateIncrement = finalTargetRate / totalSteps;

    for (let i = 1; i <= totalSteps; i++) {
        const currentTarget = Math.round(i * rateIncrement);
        stages.push({ duration: rampUpDuration, target: currentTarget });
        stages.push({ duration: holdDuration, target: currentTarget });
    }
    
    stages.push({ duration: '1m', target: 0 });
    return stages;
}

/**
 * تعداد تقریبی کاربران مجازی موردنیاز را محاسبه می‌کند.
 * این مقدار بر اساس نرخ درخواست، زمان انتظار هر کاربر و ضریب اطمینان محاسبه می‌شود.
 * 
 * @param {number} targetRatePerMin - نرخ هدف در هر دقیقه
 * @param {number} [thinkTimeSec=2] - زمان مورد انتظار برای تکمیل هر جریان
 * @param {number} [safetyFactor=1.5] - ضریب اطمینان برای جلوگیری از کمبود کاربر
 * @returns {number} تعداد کاربران مجازی پیشنهادی
 */
export function calculateVUs(targetRatePerMin, thinkTimeSec = 2, safetyFactor = 1.5) {
    const baseVUs = (targetRatePerMin / 60) * thinkTimeSec;
    return Math.ceil(baseVUs * safetyFactor);
}

//---------------------------------------------------------
// ****** scenario injectors ******

/**
 * اجرای یک مسیر به صورت تک‌کاربره.
 * مناسب برای توسعه، دیباگ و بررسی صحت عملکرد اسکریپت.
 * 
 * @param {number} [iterations=1] - تعداد دفعات اجرا
 * @param {string} [maxDuration='1m'] - حداکثر زمان مجاز اجرا
 * @returns {ScenarioResult} تنظیمات سناریو
 */
export function singleFlow(iterations = 1, maxDuration = '1m') {
    return {
        single_flow: {
            executor: 'per-vu-iterations',
            vus: 1,
            iterations: iterations,
            maxDuration: maxDuration,
        },
    };
}

/**
 * اجرای تعداد مشخصی کاربر مجازی با تعداد اجرای ثابت برای هر کاربر.
 * مناسب برای بررسی تداخل کاربران و تولید آماری قابل پیش‌بینی.
 * 
 * @param {number} [vus=5] - تعداد کاربران مجازی
 * @param {number} [iterations=3] - تعداد اجرای هر کاربر
 * @param {string} [maxDuration='2m'] - حداکثر زمان مجاز اجرا
 * @returns {ScenarioResult} تنظیمات سناریو
 */
export function constant_VUs_perVUIterations(vus = 5, iterations = 3, maxDuration = '2m') {
    return {
        constant_vus_iters: {
            executor: 'per-vu-iterations',
            vus: vus,
            iterations: iterations,
            maxDuration: maxDuration,
        },
    };
}

/**
 * اجرای تست سبک با تعداد ثابت کاربر.
 * مناسب برای اطمینان از سلامت سرویس قبل از اجرای تست‌های سنگین‌تر.
 * 
 * @param {number} [vus=5] - تعداد کاربران مجازی
 * @param {string} [duration='5m'] - مدت زمان تست
 * @returns {ScenarioResult} تنظیمات سناریو
 */
export function smokeTest_constantVUs(vus = 5, duration = '5m') {
    return {
        smoke_test: {
            executor: 'constant-vus',
            vus: vus,
            duration: duration,
            gracefulStop: '30s',
        },
    };
}

/**
 * اجرای تست فشار تدریجی.
 * بار سیستم به آرامی افزایش یافته، برای مدتی ثابت نگه داشته می‌شود و در پایان کاهش می‌یابد.
 * مناسب برای بررسی پایداری سیستم در بار هدف.
 * 
 * @param {number} [maxTargetRate=400] - نرخ هدف نهایی
 * @param {string} [holdDuration='5m'] - مدت زمان نگه‌داری بار
 * @param {number} [preAllocatedVUs=200] - تعداد اولیه کاربران مجازی
 * @returns {ScenarioResult} تنظیمات سناریو
 */
export function stressTest(maxTargetRate = 400, holdDuration = '5m', preAllocatedVUs = 200) {
    const dynamicMaxVUs = Math.max(preAllocatedVUs + 50, Math.ceil(preAllocatedVUs * 1.5));
    
    return {
        stress_test: {
            executor: 'ramping-arrival-rate',
            startRate: 0,
            timeUnit: '1m',
            preAllocatedVUs: preAllocatedVUs,
            maxVUs: dynamicMaxVUs,
            stages: [
                { duration: '2m', target: maxTargetRate },
                { duration: holdDuration, target: maxTargetRate },
                { duration: '1m', target: 0 },
            ],
            gracefulStop: '60s',
        },
    };
}

/**
 * اجرای تست پله‌ای برای کشف ظرفیت سیستم.
 * بار سیستم در چند مرحله افزایش می‌یابد و در هر مرحله برای مدتی ثابت می‌ماند.
 * مناسب برای شناسایی نقطه افت کارایی و تخمین ظرفیت پایدار سرویس.
 * 
 * @param {number} [totalSteps=4] - تعداد پله‌های افزایش بار
 * @param {number} [finalTargetRate=400] - نرخ هدف نهایی
 * @param {number} [preAllocatedVUs=200] - تعداد اولیه کاربران مجازی
 * @returns {ScenarioResult} تنظیمات سناریو
 */
export function step_load_capacity_test(totalSteps = 4, finalTargetRate = 400, preAllocatedVUs = 200) {
    const dynamicStages = generateStepStages(totalSteps, finalTargetRate);
    const dynamicMaxVUs = Math.max(preAllocatedVUs + 50, Math.ceil(preAllocatedVUs * 1.5));
    
    return {
        step_load_test: {
            executor: 'ramping-arrival-rate',
            startRate: 0,
            timeUnit: '1m',
            preAllocatedVUs: preAllocatedVUs,
            maxVUs: dynamicMaxVUs,
            stages: dynamicStages,
            gracefulStop: '60s',
        },
    };
}