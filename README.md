# k6 Modular Test Framework

یک سیستم ماژولار برای تسریع و ساختارمند کردن تست‌های فشار با **k6**.

## 📁 ساختار پروژه

```
/workspace/
├── config/              # ماژول‌های پیکربندی
│   ├── types.js         # تعاریف نوع (JSDoc typedefs)
│   ├── scenarios.js     # تمپلیت‌های سناریوهای تست
│   ├── thresholds.js    # ترشهلدهای پیش‌فرض و سفارشی
│   └── options.js       # تابع سازنده نهایی options
├── examples/            # مثال‌های کاربردی
│   ├── option.example.js
│   ├── singleflow.example.js
│   └── threshold.example.js
├── modules/             # منطق قابل استفاده مجدد (auth, upload, setup, ...)
├── scenarios/           # سناریوهای تست فشار نهایی
├── data/                # داده‌های تستی (users.json, files.json, ...)
└── jsconfig.json        # تنظیمات TypeScript/JSDoc
```

## 🎯 راهنمای سریع

### ۱. انتخاب سناریو

پنج سناریوی اصلی پشتیبانی می‌شود:

| نام سناریو | توضیح | کاربرد |
|------------|-------|--------|
| `single_flow` | یک کاربر، یک بار اجرا | دیباگ و توسعه |
| `constant_vus` | تعداد ثابت کاربر با تکرار مشخص | بررسی تداخل کاربران |
| `smoke` | تعداد ثابت کاربر برای مدت معین | تست سلامت سرویس |
| `stress` | افزایش تدریجی بار تا رسیدن به نرخ هدف | تست پایداری تحت فشار |
| `step_load` | افزایش پله‌ای بار برای کشف ظرفیت | شناسایی نقطه شکست سرور |

### ۲. استفاده از `buildOptions`

```js
import { buildOptions } from './config/options.js';
import { abortOnFailThreshold } from './config/thresholds.js';

export const options = buildOptions(
    'stress',                              // نام سناریو
    { targetRate: 400, holdDuration: '5m' }, // پارامترهای سناریو
    abortOnFailThreshold                   // ترشهلدهای سفارشی (اختیاری)
);
```

### ۳. پارامترهای هر سناریو

#### `single_flow`
```js
{
    iterations: 1,        // تعداد دفعات اجرا
    maxDuration: '1m'     // حداکثر زمان مجاز
}
```

#### `constant_vus`
```js
{
    vus: 5,               // تعداد کاربران مجازی
    iterations: 3,        // تعداد تکرار برای هر VU
    maxDuration: '2m'     // حداکثر زمان مجاز
}
```

#### `smoke`
```js
{
    vus: 5,               // تعداد کاربران مجازی
    duration: '5m'        // مدت زمان کل تست
}
```

#### `stress`
```js
{
    targetRate: 400,      // نرخ هدف درخواست در دقیقه (RPM)
    holdDuration: '5m',   // مدت زمان نگه‌داشتن فشار در اوج
    preAllocatedVUs: 200  // تعداد VUهای اولیه (اختیاری - خودکار محاسبه می‌شود)
}
```

#### `step_load`
```js
{
    totalSteps: 4,        // تعداد پله‌های افزایش بار
    finalTargetRate: 400, // نرخ نهایی درخواست در دقیقه (RPM)
    preAllocatedVUs: 200  // تعداد VUهای اولیه (اختیاری - خودکار محاسبه می‌شود)
}
```

### ۴. ترکیب ترشهلدها

ماژول `thresholds.js` چندین ترشهلد آماده دارد:

```js
import { 
    defaultThresholds,      // ترشهلدهای پایه
    strictThresholds,       // ترشهلدهای سخت‌گیرانه
    abortOnFailThreshold    // توقف خودکار در صورت خطا
} from './config/thresholds.js';
```

تابع `buildThresholds` امکان ترکیب چندین مجموعه ترشهلد را می‌دهد:

```js
import { buildOptions } from './config/options.js';
import { abortOnFailThreshold, strictThresholds } from './config/thresholds.js';

export const options = buildOptions(
    'stress',
    { targetRate: 800 },
    abortOnFailThreshold,           // ترشهلد توقف خودکار
    strictThresholds,               // ترشهلدهای سخت‌گیرانه
    { 'http_req_waiting': ['p(95)<300'] } // ترشهلد شخصی
);
```

## 📋 مثال‌های کامل

### مثال ۱: تست تک‌کاربره برای دیباگ

```js
// examples/singleflow.example.js
import http from 'k6/http';
import { check, sleep } from 'k6';
import { buildOptions } from '../config/options.js';

export const options = buildOptions('single_flow', { 
    iterations: 1, 
    maxDuration: '1m' 
});

export default function () {
    const response = http.get('https://httpbin.org/get');
    
    check(response, {
        'status is 200': (r) => r.status === 200,
        'response time < 2000ms': (r) => r.timings.duration < 2000,
    });
    
    sleep(1);
}
```

اجرا:
```bash
k6 run examples/singleflow.example.js
```

### مثال ۲: تست stress با ترشهلدهای سفارشی

```js
// examples/threshold.example.js
import { buildOptions } from '../config/options.js';
import { abortOnFailThreshold, strictThresholds } from '../config/thresholds.js';

export const options = buildOptions(
    'stress',
    { targetRate: 800, holdDuration: '10m' },
    abortOnFailThreshold,
    strictThresholds,
    { 'http_req_waiting': ['p(95)<300'] }
);

export default function () {
    // منطق تست شما
}
```

### مثال ۳: استفاده از متغیرهای محیطی

```js
// scenarios/auth.test.js
import { buildOptions } from '../config/options.js';

const scenarioType = __ENV.SCENARIO_TYPE || 'step_load';
const targetRate = parseInt(__ENV.TARGET_RATE) || 400;
const totalSteps = parseInt(__ENV.TOTAL_STEPS) || 4;

export const options = buildOptions(
    scenarioType,
    {
        targetRate: targetRate,
        totalSteps: totalSteps,
        holdDuration: __ENV.HOLD_DURATION || '5m'
    }
);

export default function () {
    // منطق تست
}
```

اجرا با پارامترهای سفارشی:
```bash
k6 run --env SCENARIO_TYPE=stress --env TARGET_RATE=600 scenarios/auth.test.js
```

## 🔧 توابع کمکی

### `calculateVUs(targetRatePerMin, thinkTimeSec, safetyFactor)`

محاسبه خودکار تعداد کاربران مجازی مورد نیاز:

```js
import { calculateVUs } from './config/scenarios.js';

const vus = calculateVUs(400, 2, 1.5); // حدود 20 VU
```

### `generateStepStages(totalSteps, finalTargetRate, rampUpDuration, holdDuration)`

تولید پله‌های سناریوی step_load:

```js
import { generateStepStages } from './config/scenarios.js';

const stages = generateStepStages(5, 500, '1m', '2m');
```

## 📚 منابع بیشتر

- [مستندات رسمی k6](https://k6.io/docs/)
- [انواع Scenario Executorها](https://k6.io/docs/using-k6/scenarios/executors/)
- [راهنمای Thresholds](https://k6.io/docs/using-k6/thresholds/)
