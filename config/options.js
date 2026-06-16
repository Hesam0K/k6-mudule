// config/options.js
import * as scenarios from './scenarios.js';
import { calculateVUs } from './scenarios.js';
import { buildThresholds } from './thresholds.js';

/**
 * @typedef {import('./types.js').ScenarioName} ScenarioName
 * @typedef {import('./types.js').ScenarioParamsMap} ScenarioParamsMap
 * @typedef {import('./types.js').K6Options} K6Options
 * @typedef {import('./types.js').ThresholdSet} ThresholdSet
 */

/**
 * 🏗️ تابع سازنده نهایی options
 * 
 * @template {ScenarioName} T
 * @param {T} scenarioName - نام سناریو (یکی از: 'single_flow', 'constant_vus', 'smoke', 'stress', 'step_load')
 * @param {ScenarioParamsMap<T>} params - پارامترهای مخصوص سناریوی انتخاب‌شده
 * @param {...ThresholdSet} customThresholds - افزودن آبجکت‌های ترشولد یا تعریف ترشولد شخصی
 * @returns {K6Options} آبجکت options نهایی قابل استفاده در k6
 */
export function buildOptions(scenarioName, params = {}, ...customThresholds) {
    /** @type {import('./types.js').ScenarioResult} */
    let selectedScenario = {};
    
    const targetRate = params.targetRate || params.finalTargetRate || 400;

    switch (scenarioName) {
        case 'single_flow':
            selectedScenario = scenarios.singleFlow(params.iterations, params.maxDuration);
            break;
            
        case 'constant_vus':
            selectedScenario = scenarios.constant_VUs_perVUIterations(
                params.vus, 
                params.iterations, 
                params.maxDuration
            );
            break;
            
        case 'smoke':
            selectedScenario = scenarios.smokeTest_constantVUs(params.vus, params.duration);
            break;
            
        case 'stress': {
            const preAllocVUs = params.preAllocatedVUs || calculateVUs(targetRate);
            selectedScenario = scenarios.stressTest(targetRate, params.holdDuration, preAllocVUs);
            break;
        }
            
        case 'step_load': {
            const preAllocVUs = params.preAllocatedVUs || calculateVUs(targetRate);
            selectedScenario = scenarios.step_load_capacity_test(
                params.totalSteps, 
                targetRate, 
                preAllocVUs
            );
            break;
        }
            
        default:
            throw new Error(`Unknown scenario profile: ${scenarioName}`);
    }

    return {
        scenarios: selectedScenario,
        thresholds: buildThresholds(...customThresholds), 
    };
}