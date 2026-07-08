// config/options.js
import * as scenarios from './scenarios.js';
import { calculateVUs } from './scenarios.js';
import { buildThresholds } from './thresholds.js';

/**
 * WHAT DOES IT DO: the buildOptions function constructs the k6 options object based on the provided scenario name and parameters
 * 
 * @type {import('./types').BuildOptionsFunction}
 */
export const buildOptions = (scenarioName, params = {}, ...customThresholds) => {
    let selectedScenario = {};
    
    const targetRate = params.targetRate || params.finalTargetRate || 400;

    switch (scenarioName) {
        case 'single_flow':
            selectedScenario = scenarios.singleFlow(params.iterations, params.maxDuration);
            break;
            
        case 'multiple_flow':
            selectedScenario = scenarios.multiple_flow(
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
};