// config/types.js

// ============================================
// 🏷️ Type های پایه و مشترک
// ============================================

/**
 * @typedef {'single_flow' | 'constant_vus' | 'smoke' | 'stress' | 'step_load'} ScenarioName
 */

/**
 * @typedef {Object} Stage
 * @property {string} duration - مدت زمان این مرحله (مثلاً '2m')
 * @property {number} target - نرخ هدف در این مرحله (درخواست بر دقیقه)
 */

/**
 * @typedef {Object} ThresholdCondition
 * @property {string} threshold - شرط ترشهلد (مثلاً 'rate < 0.01')
 * @property {boolean} [abortOnFail=false] - آیا در صورت fail شدن تست متوقف شود؟
 * @property {string} [delayAbortEval] - تاخیر قبل از ارزیابی abort (مثلاً '60s')
 */

/**
 * @typedef {Object.<string, Array<string|ThresholdCondition>>} ThresholdSet
 * @description آبجکت ترشهلدها که کلید آن نام متریک و مقدار آن آرایه‌ای از شرط‌هاست
 */

/**
 * @typedef {Object.<string, Object>} ScenarioResult
 * @description خروجی هر تابع سناریو که شامل یک آبجکت با نام سناریو به عنوان کلید است
 */

/**
 * @typedef {Object} K6Options
 * @property {ScenarioResult} scenarios - تنظیمات سناریوها
 * @property {ThresholdSet} thresholds - آستانه‌های موفقیت
 */

// ============================================
// 📝 Type های پارامترهای هر سناریو
// ============================================

/**
 * پارامترهای سناریو single_flow
 * @typedef {Object} SingleFlowParams
 * @property {number} [iterations=1] - تعداد دفعات اجرای کامل سناریو (برای دیباگ)
 * @property {string} [maxDuration='1m'] - حداکثر زمان مجاز اجرا (مثل '5m', '30s')
 */

/**
 * پارامترهای سناریو constant_vus
 * @typedef {Object} ConstantVUsParams
 * @property {number} [vus=5] - تعداد کاربران مجازی همزمان
 * @property {number} [iterations=3] - تعداد تکرار برای هر VU
 * @property {string} [maxDuration='2m'] - حداکثر زمان مجاز اجرا
 */

/**
 * پارامترهای سناریو smoke
 * @typedef {Object} SmokeParams
 * @property {number} [vus=5] - تعداد کاربران مجازی
 * @property {string} [duration='5m'] - مدت زمان کل تست
 */

/**
 * پارامترهای سناریو stress
 * @typedef {Object} StressParams
 * @property {number} [targetRate=400] - نرخ هدف درخواست در دقیقه (RPM)
 * @property {string} [holdDuration='5m'] - مدت زمان نگه‌داشتن فشار در اوج
 * @property {number} [preAllocatedVUs] - تعداد VUهای اولیه (اختیاری - خودکار محاسبه می‌شود)
 */

/**
 * پارامترهای سناریو step_load
 * @typedef {Object} StepLoadParams
 * @property {number} [totalSteps=4] - تعداد پله‌های افزایش بار
 * @property {number} [targetRate=400] - نرخ نهایی درخواست در دقیقه (RPM)
 * @property {number} [preAllocatedVUs] - تعداد VUهای اولیه (اختیاری - خودکار محاسبه می‌شود)
 */

// ============================================
// 🗺️ Type Map: نگاشت هوشمند نام سناریو به پارامترهای آن
// ============================================

/**
 * 🎯 نگاشت شرطی: بر اساس نام سناریو، نوع پارامترهای مورد نیاز را تعیین می‌کند
 * @template {ScenarioName} T
 * @typedef {
*   T extends 'single_flow' ? SingleFlowParams :
*   T extends 'constant_vus' ? ConstantVUsParams :
*   T extends 'smoke' ? SmokeParams :
*   T extends 'stress' ? StressParams :
*   T extends 'step_load' ? StepLoadParams :
*   never
* } ScenarioParamsMap
*/

// ============================================
// 🚀 این خط جادویی فایل را به ماژول تبدیل می‌کند!
// ============================================
export {};