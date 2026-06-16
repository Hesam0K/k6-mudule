// config/thresholds.js

export const defaultThresholds = {
    'http_req_duration': ['p(95)<2000'],
    'http_req_failed': ['rate<0.01'],
    'dropped_iterations': ['count==0'],
    'checks': ['rate>0.9']
};

export const strictThresholds = {
    'http_req_duration': ['p(95)<300', 'p(99)<500'],
    'http_req_failed': ['rate==0'],
};

export const abortOnFailThreshold = {
    'http_req_failed': [{
        threshold: 'rate < 0.01',
        abortOnFail: true,
        delayAbortEval: '60s'
    }],
};

/**
 * تابع هوشمند ترکیب ترشهلدها
 *
 * می‌تواند هر تعداد آبجکت ترشهلد را دریافت کرده و با defaultThresholds ادغام کند.
 * 
 * اگر برای یک متریک در چند آبجکت شرط تعریف شده باشد، آن‌ها را در یک آرایه تجمیع می‌کند.
 */
export function buildThresholds(...thresholdSets) {
    const merged = {};
    
    // 1. کپی کردن ترشهلدهای پیش‌فرض
    for (const [metric, conditions] of Object.entries(defaultThresholds)) {
        merged[metric] = Array.isArray(conditions) ? [...conditions] : [conditions];
    }
    
    // 2. ادغام ترشهلدهای سفارشی
    for (const customSet of thresholdSets) {
        if (!customSet) continue;
        for (const [metric, conditions] of Object.entries(customSet)) {
            const newConditions = Array.isArray(conditions) ? conditions : [conditions];
            
            if (merged[metric]) {
                // اگر از قبل شرطی برای این متریک بود، جدیدها را اضافه کن
                merged[metric].push(...newConditions);
            } else {
                // اگر اولین بار است این متریک را می‌بینیم
                merged[metric] = [...newConditions];
            }
        }
    }
    
    return merged;
}