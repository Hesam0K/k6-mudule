// config/scenarios.js

//---------------------------------------------------------
// ****** Utility functions ******

function generateStepStages(totalSteps = 4, finalTargetRate = 400, rampUpDuration = '1m', holdDuration = '2m') {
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

export function calculateVUs(targetRatePerMin, thinkTimeSec = 2, safetyFactor = 1.5) {
    const baseVUs = (targetRatePerMin / 60) * thinkTimeSec;
    return Math.ceil(baseVUs * safetyFactor);
}

//---------------------------------------------------------
// ****** scenario injectors ******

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

export function multiple_flow(vus = 5, iterations = 3, maxDuration = '2m') {
    return {
        multiple_flow: {
            executor: 'per-vu-iterations',
            vus: vus,
            iterations: iterations,
            maxDuration: maxDuration,
        },
    };
}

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