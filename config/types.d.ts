// config/types.d.ts

// ============================================
// common and basic types
// ============================================
export type Stage = {
  duration: string;
  target: number;
};

export type ThresholdCondition = {
  threshold: string;
  abortOnFail?: boolean;
  delayAbortEval?: string;
};

export type ThresholdSet = Record<string, Array<string | ThresholdCondition>>;

export type ScenarioResult = Record<string, any>;

export type K6Options = {
  scenarios: ScenarioResult;
  thresholds: ThresholdSet;
};

// ============================================
// types for every scenario parameters with specific descriptions for Tooltip
// ============================================
export type SingleFlowParams = {
  /** هر جریان چند دفعه تکرار شود */
  iterations?: number;

  /**
   * حداکثر زمان مجاز اجرای کل تست
   *
   * مثال نوع ورودی:
   * - `30s`
   * - `5m`
   * - `1h`
   */
  maxDuration?: string;
};

export type MultipleFlowParams = {
  /** تعداد کاربران مجازی */
  vus?: number;
  /** هر کاربر چند دفعه جریان را تکرار کند */
  iterations?: number;
  /**
   * حداکثر زمان مجاز اجرای کل تست
   *
   * مثال نوع ورودی:
   * - `30s`
   * - `5m`
   * - `1h`
   */
  maxDuration?: string;
};

export type SmokeParams = {
  /** تعداد کاربران مجازی */
  vus?: number;
  /**
   * مدت زمان تست
   *
   * مثال نوع ورودی:
   * - `30s`
   * - `5m`
   * - `1h`
   */
  duration?: string;
};

export type StressParams = {
  /**
   * نرخ هدف نهایی
   *
   * نرخ ها برحسب دقیقه هستن
   *
   *مثال ورودی: 400
   *
   * یعنی 400 درخواست در دقیقه
   **/
  targetRate?: number;
  /** مدت زمان نگه‌داری بار
   *
   * مثال نوع ورودی:
   * - `30s`
   * - `5m`
   * - `1h`
   */
  holdDuration?: string;
  /** تعداد اولیه کاربران مجازی */
  preAllocatedVUs?: number;
};

export type StepLoadParams = {
  /** تعداد پله‌های افزایش بار */
  totalSteps?: number;
  /**
   * نرخ هدف نهایی
   *
   * نرخ ها برحسب دقیقه هستن
   *
   *مثال ورودی: 400
   *
   * یعنی 400 درخواست در دقیقه
   **/
  targetRate?: number;
  /** تعداد اولیه کاربران مجازی */
  preAllocatedVUs?: number;
};

// ============================================
// types for buildOptions function with specific descriptions for each scenario and Tooltip
// ============================================

export interface BuildOptionsFunction {
  /**
   * **جریان توسط یک کاربر چندین بار طی شود**
   *
   * **هدف:** بررسی صحت عملکرد اسکریپت در مرحله توسعه
   */
  (
    scenarioName: "single_flow",
    params?: SingleFlowParams,
    ...customThresholds: ThresholdSet[]
  ): K6Options;

  /**
   * **تعدادی مشخص از کاربران مجازی، هرکدام به تعدادی مشخص جریان را تکرار کنند**
   *
   * **هدف1:** بررسی صحت عملکرد اسکریپت در مرحله توسعه (عدم تعارض و تداخل کاربران مجازی)
   *
   * **هدف2:** شمارش و آمار گیری دقیق تعداد خطاها
   */
  (
    scenarioName: "multiple_flow",
    params?: MultipleFlowParams,
    ...customThresholds: ThresholdSet[]
  ): K6Options;

  /**
   * **تعداد مشخصی کاربر مجازی به مدت مشخص به صورت مستمر به سرور درخواست دهند**
   *
   * **هدف:** بررسی عملکرد و پایداری سرور تحت فشار حداقلی
   */
  (
    scenarioName: "smoke",
    params?: SmokeParams,
    ...customThresholds: ThresholdSet[]
  ): K6Options;

  /**
   * **تست استرس استاندارد با فشار تدریجی**
   *
   * **هدف:** اعمال فشار زیاد و کنترل شده به صورت تدریجی و بررسی پایداری سرور تحت این فشار
   *
   * 1. در عرض 2 دقیقه فشار از 0 به نرخ هدف میرسد (سرور به تدریج گرم میشود)
   *
   * 2. به مدت مشخصی سرور تحت فشار هدف قرار میگیرد و پایداری آن بررسی میشود
   *
   * 3. در عرض 2 دقیقه فشار از نرخ هدف به 0 میرسد (سرور به تدریج سرد میشود)
   *
   * نکته: اگر زمان مرحله 2 را طولانی کنید تمرکز بر روی پایداری سرور خواهد بود و نام این سناریو میشود
   *
   * **soake test**
   */
  (
    scenarioName: "stress",
    params?: StressParams,
    ...customThresholds: ThresholdSet[]
  ): K6Options;

  /**
   * **اجرای تست پله‌ای برای کشف ظرفیت سیستم.**
   * بار سیستم در چند مرحله افزایش می‌یابد و در هر مرحله برای مدتی ثابت می‌ماند.
   * مناسب برای شناسایی نقطه افت کارایی و تخمین ظرفیت پایدار سرویس.
   */
  (
    scenarioName: "step_load",
    params?: StepLoadParams,
    ...customThresholds: ThresholdSet[]
  ): K6Options;
}
