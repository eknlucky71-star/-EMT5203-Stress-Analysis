
/* ============================================================
   EMT 5203 - EXPERIMENTAL STRESS ANALYSIS

   MODULE 4: ENGINEERING CALCULATION VALIDATION

   VALIDATION TESTS:
   1. Two-Dimensional Stress Analysis - Test 1
   2. Two-Dimensional Stress Analysis - Test 2
   3. Rectangular Strain Rosette
   4. Delta Strain Rosette

   Compares computed engineering results against
   independently calculated expected values.

   Dependencies:
   - stress.js
   - rosette.js

   HTML Elements:
   - runValidation
   - validationResults
============================================================ */

"use strict";


// ============================================================
// 1. VALIDATION TOLERANCES
// ============================================================

const VALIDATION_TOLERANCES = {

    stress: 0.01,       // MPa
    strain: 0.01,       // microstrain
    angle: 0.01         // degrees

};


// ============================================================
// 2. VALIDATION TEST CASES
// ============================================================

const VALIDATION_CASES = [

    // --------------------------------------------------------
    // TEST 1: TWO-DIMENSIONAL STRESS ANALYSIS
    // --------------------------------------------------------

    {
        id: 1,

        name: "2D Stress Analysis - Test 1",

        category: "stress",

        inputs: {

            sigmaX: 100,
            sigmaY: 40,
            tauXY: 30,
            angle: 30

        },

        expected: {

            sigma1: 112.426407,
            sigma2: 27.573593,
            theta1: 22.5,
            maximumShear: 42.426407,

            sigmaXPrime: 110.980762,
            tauXPrimeYPrime: -10.980762

        }

    },


    // --------------------------------------------------------
    // TEST 2: TWO-DIMENSIONAL STRESS ANALYSIS
    // --------------------------------------------------------

    {
        id: 2,

        name: "2D Stress Analysis - Test 2",

        category: "stress",

        inputs: {

            sigmaX: 80,
            sigmaY: 20,
            tauXY: -40,
            angle: 45

        },

        expected: {

            sigma1: 100,
            sigma2: 0,
            theta1: -26.565051,
            maximumShear: 50,

            sigmaXPrime: 10,
            tauXPrimeYPrime: -30

        }

    },


    // --------------------------------------------------------
    // TEST 3: RECTANGULAR STRAIN ROSETTE
    // --------------------------------------------------------

    {
        id: 3,

        name: "Rectangular Strain Rosette",

        category: "rosette",

        type: "rectangular",

        inputs: {

            measurements: [500, 300, 100],

            E: 200,

            nu: 0.3

        },

        expected: {

            epsilonX: 500,
            epsilonY: 100,
            gammaXY: 0,

            epsilon1: 500,
            epsilon2: 100,

            // CORRECTED EXPECTED PRINCIPAL STRESSES

            sigma1: 116.483516,
            sigma2: 54.945055

        }

    },


    // --------------------------------------------------------
    // TEST 4: DELTA STRAIN ROSETTE
    // --------------------------------------------------------

    {
        id: 4,

        name: "Delta Strain Rosette",

        category: "rosette",

        type: "delta",

        inputs: {

            measurements: [500, 350, 150],

            E: 200,

            nu: 0.3

        },

        expected: {

            epsilonX: 500,
            epsilonY: 166.666667,
            gammaXY: 230.940108,

            epsilon1: 536.092084,
            epsilon2: 130.574582,

            sigma1: 126.431749,
            sigma2: 64.044441

        }

    }

];


// ============================================================
// 3. NUMBER COMPARISON FUNCTION
// ============================================================

function compareValidationValue(expected, computed, tolerance) {

    const error = Math.abs(expected - computed);

    return {

        expected: expected,

        computed: computed,

        error: error,

        passed: error <= tolerance

    };

}


// ============================================================
// 4. VALIDATE STRESS ANALYSIS
// ============================================================

function validateStressCase(testCase) {

    const input = testCase.inputs;

    const result = calculateStressState(

        input.sigmaX,
        input.sigmaY,
        input.tauXY,
        input.angle

    );

    if (!result) {

        throw new Error(
            "Stress calculation returned no results."
        );

    }

    const comparisons = [

        {

            parameter: "Maximum principal stress",

            unit: "MPa",

            comparison: compareValidationValue(

                testCase.expected.sigma1,

                result.principalStresses.sigma1,

                VALIDATION_TOLERANCES.stress

            )

        },

        {

            parameter: "Minimum principal stress",

            unit: "MPa",

            comparison: compareValidationValue(

                testCase.expected.sigma2,

                result.principalStresses.sigma2,

                VALIDATION_TOLERANCES.stress

            )

        },

        {

            parameter: "Principal direction",

            unit: "degrees",

            comparison: compareValidationValue(

                testCase.expected.theta1,

                result.principalDirections.theta1,

                VALIDATION_TOLERANCES.angle

            )

        },

        {

            parameter: "Maximum shear stress",

            unit: "MPa",

            comparison: compareValidationValue(

                testCase.expected.maximumShear,

                result.maximumShear,

                VALIDATION_TOLERANCES.stress

            )

        },

        {

            parameter: "Transformed normal stress",

            unit: "MPa",

            comparison: compareValidationValue(

                testCase.expected.sigmaXPrime,

                result.transformedStress.sigmaXPrime,

                VALIDATION_TOLERANCES.stress

            )

        },

        {

            parameter: "Transformed shear stress",

            unit: "MPa",

            comparison: compareValidationValue(

                testCase.expected.tauXPrimeYPrime,

                result.transformedStress.tauXPrimeYPrime,

                VALIDATION_TOLERANCES.stress

            )

        }

    ];

    return {

        id: testCase.id,

        name: testCase.name,

        comparisons: comparisons,

        passed: comparisons.every(

            item => item.comparison.passed

        )

    };

}


// ============================================================
// 5. VALIDATE STRAIN ROSETTE ANALYSIS
// ============================================================

function validateRosetteCase(testCase) {

    const input = testCase.inputs;

    const result = calculateRosetteAnalysis(

        testCase.type,

        input.measurements,

        input.E,

        input.nu

    );

    if (!result) {

        throw new Error(
            "Rosette calculation returned no results."
        );

    }

    const comparisons = [

        {

            parameter: "Normal strain epsilon x",

            unit: "microstrain",

            comparison: compareValidationValue(

                testCase.expected.epsilonX,

                result.strainComponents.epsilonX,

                VALIDATION_TOLERANCES.strain

            )

        },

        {

            parameter: "Normal strain epsilon y",

            unit: "microstrain",

            comparison: compareValidationValue(

                testCase.expected.epsilonY,

                result.strainComponents.epsilonY,

                VALIDATION_TOLERANCES.strain

            )

        },

        {

            parameter: "Engineering shear strain",

            unit: "microstrain",

            comparison: compareValidationValue(

                testCase.expected.gammaXY,

                result.strainComponents.gammaXY,

                VALIDATION_TOLERANCES.strain

            )

        },

        {

            parameter: "Maximum principal strain",

            unit: "microstrain",

            comparison: compareValidationValue(

                testCase.expected.epsilon1,

                result.principalStrains.epsilon1,

                VALIDATION_TOLERANCES.strain

            )

        },

        {

            parameter: "Minimum principal strain",

            unit: "microstrain",

            comparison: compareValidationValue(

                testCase.expected.epsilon2,

                result.principalStrains.epsilon2,

                VALIDATION_TOLERANCES.strain

            )

        },

        {

            parameter: "Maximum principal stress",

            unit: "MPa",

            comparison: compareValidationValue(

                testCase.expected.sigma1,

                result.stresses.sigma1,

                VALIDATION_TOLERANCES.stress

            )

        },

        {

            parameter: "Minimum principal stress",

            unit: "MPa",

            comparison: compareValidationValue(

                testCase.expected.sigma2,

                result.stresses.sigma2,

                VALIDATION_TOLERANCES.stress

            )

        }

    ];

    return {

        id: testCase.id,

        name: testCase.name,

        comparisons: comparisons,

        passed: comparisons.every(

            item => item.comparison.passed

        )

    };

}


// ============================================================
// 6. FORMAT VALIDATION VALUES
// ============================================================

function formatValidationNumber(value) {

    // Prevent display of negative zero.

    if (Math.abs(value) < 0.0000005) {

        value = 0;

    }

    return Number(value).toFixed(4);

}


// ============================================================
// 7. DISPLAY INDIVIDUAL VALIDATION RESULTS
// ============================================================

function displayValidationCase(testResult) {

    let html = "";

    const status = testResult.passed ? "PASS" : "FAIL";

    const statusClass = testResult.passed
        ? "validation-pass"
        : "validation-fail";

    html += `
        <div class="validation-test-card">

            <h3>${testResult.name}</h3>

            <p>
                Test status:
                <strong class="${statusClass}">
                    ${status}
                </strong>
            </p>

            <div class="table-responsive">

                <table class="validation-table">

                    <thead>
                        <tr>
                            <th>Parameter</th>
                            <th>Expected</th>
                            <th>Computed</th>
                            <th>Absolute Error</th>
                            <th>Status</th>
                        </tr>
                    </thead>

                    <tbody>
    `;

    testResult.comparisons.forEach(function(item) {

        const comparison = item.comparison;

        const passed = comparison.passed;

        const rowClass = passed
            ? "validation-pass"
            : "validation-fail";

        html += `
            <tr>

                <td>${item.parameter}</td>

                <td>
                    ${formatValidationNumber(
                        comparison.expected
                    )}
                    ${item.unit}
                </td>

                <td>
                    ${formatValidationNumber(
                        comparison.computed
                    )}
                    ${item.unit}
                </td>

                <td>
                    ${comparison.error.toFixed(6)}
                </td>

                <td class="${rowClass}">
                    ${passed ? "PASS" : "FAIL"}
                </td>

            </tr>
        `;

    });

    html += `
                    </tbody>

                </table>

            </div>

        </div>
    `;

    return html;

}


// ============================================================
// 8. DISPLAY OVERALL VALIDATION RESULTS
// ============================================================

function displayValidationResults(testResults) {

    const output = document.getElementById(
        "validationResults"
    );

    if (!output) {

        console.error(
            "Validation results container not found."
        );

        return;

    }

    const totalTests = testResults.length;

    const passedTests = testResults.filter(
        test => test.passed
    ).length;

    const failedTests = totalTests - passedTests;

    const allPassed = failedTests === 0;

    let html = "";

    html += `
        <div class="validation-summary">

            <h2>Validation Summary</h2>

            <p>
                Total test cases:
                <strong>${totalTests}</strong>
            </p>

            <p class="validation-pass">
                Passed test cases:
                <strong>${passedTests}</strong>
            </p>

            <p class="validation-fail">
                Failed test cases:
                <strong>${failedTests}</strong>
            </p>

            <h3 class="${
                allPassed
                    ? "validation-pass"
                    : "validation-fail"
            }">

                ${
                    allPassed
                        ? "ALL VALIDATION TESTS PASSED"
                        : "SOME VALIDATION TESTS FAILED"
                }

            </h3>

        </div>
    `;

    testResults.forEach(function(testResult) {

        html += displayValidationCase(testResult);

    });

    output.innerHTML = html;

}


// ============================================================
// 9. RUN COMPLETE VALIDATION SUITE
// ============================================================

function runValidationSuite() {

    const output = document.getElementById(
        "validationResults"
    );

    if (output) {

        output.innerHTML = `
            <p>Running engineering validation tests...</p>
        `;

    }

    const testResults = [];

    VALIDATION_CASES.forEach(function(testCase) {

        try {

            let result;

            if (testCase.category === "stress") {

                result = validateStressCase(testCase);

            }

            else if (testCase.category === "rosette") {

                result = validateRosetteCase(testCase);

            }

            else {

                throw new Error(
                    "Unknown validation test category."
                );

            }

            testResults.push(result);

        }

        catch (error) {

            console.error(
                "Validation error in " + testCase.name,
                error
            );

            testResults.push({

                id: testCase.id,

                name: testCase.name,

                passed: false,

                comparisons: [],

                error: error.message

            });

        }

    });

    displayValidationResults(testResults);

    // Store results for external inspection.

    window.lastValidationResults = testResults;

    console.log(
        "EMT 5203 Validation Results:",
        testResults
    );

    return testResults;

}


// ============================================================
// 10. INITIALIZE VALIDATION MODULE
// ============================================================

document.addEventListener("DOMContentLoaded", function() {

    const validationButton = document.getElementById(
        "runValidation"
    );

    if (validationButton) {

        validationButton.addEventListener(
            "click",
            runValidationSuite
        );

    }

    console.log(
        "EMT 5203 Validation Module Loaded Successfully."
    );

});


// ============================================================
// 11. EXPOSE VALIDATION FUNCTION
// ============================================================

window.runValidationSuite = runValidationSuite;

