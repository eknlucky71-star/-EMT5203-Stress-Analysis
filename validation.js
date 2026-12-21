
/* ============================================================
   EMT 5203 - EXPERIMENTAL STRESS ANALYSIS
   MODULE 4: ENGINEERING VALIDATION

   Validation cases:
   1. Combined 2D stress state
   2. Second 2D stress state
   3. Rectangular strain rosette
   4. Delta strain rosette

   Strain measurements and calculated strain components
   are expressed in microstrain.

   Tolerances:
   Stress: 0.01 MPa
   Strain: 0.01 microstrain
   Angle: 0.01 degrees
============================================================ */

"use strict";

// ============================================================
// 1. VALIDATION TOLERANCES
// ============================================================

const VALIDATION_TOLERANCES = {
    stress: 0.01,
    strain: 0.01,
    angle: 0.01
};

// ============================================================
// 2. VALIDATION COMPARISON FUNCTION
// ============================================================

function compareValidationValue(
    parameter,
    expected,
    actual,
    tolerance,
    unit
) {
    const error = Math.abs(expected - actual);

    return {
        parameter,
        expected,
        actual,
        error,
        tolerance,
        unit,
        passed: Number.isFinite(actual) && error <= tolerance
    };
}

// ============================================================
// 3. VALIDATE 2D STRESS ANALYSIS
// ============================================================

function validateStressCase(testCase) {

    const result = calculateStressState(
        testCase.inputs.sigmaX,
        testCase.inputs.sigmaY,
        testCase.inputs.tauXY,
        testCase.inputs.angle
    );

    const comparisons = [

        compareValidationValue(
            "Maximum principal stress",
            testCase.expected.sigma1,
            result.principalStresses.sigma1,
            VALIDATION_TOLERANCES.stress,
            "MPa"
        ),

        compareValidationValue(
            "Minimum principal stress",
            testCase.expected.sigma2,
            result.principalStresses.sigma2,
            VALIDATION_TOLERANCES.stress,
            "MPa"
        ),

        compareValidationValue(
            "Principal direction",
            testCase.expected.theta1,
            result.principalDirections.theta1,
            VALIDATION_TOLERANCES.angle,
            "degrees"
        ),

        compareValidationValue(
            "Maximum in-plane shear stress",
            testCase.expected.maximumShear,
            result.maximumShear,
            VALIDATION_TOLERANCES.stress,
            "MPa"
        ),

        compareValidationValue(
            "Transformed normal stress",
            testCase.expected.sigmaPrime,
            result.transformedStress.sigmaXPrime,
            VALIDATION_TOLERANCES.stress,
            "MPa"
        ),

        compareValidationValue(
            "Transformed shear stress",
            testCase.expected.tauPrime,
            result.transformedStress.tauXPrimeYPrime,
            VALIDATION_TOLERANCES.stress,
            "MPa"
        )

    ];

    return {
        name: testCase.name,
        category: "2D Stress Analysis",
        inputs: testCase.inputs,
        comparisons,
        passed: comparisons.every(item => item.passed)
    };
}

// ============================================================
// 4. VALIDATE STRAIN ROSETTE ANALYSIS
// ============================================================

function validateRosetteCase(testCase) {

    const result = calculateRosetteAnalysis(
        testCase.type,
        testCase.inputs.measurements,
        testCase.inputs.E,
        testCase.inputs.nu
    );

    const strain = result.strainComponents;
    const principal = result.principalStrains;
    const stress = result.stresses;

    /*
       IMPORTANT:
       The rosette calculation returns strain in microstrain.
       Do not multiply these values by 1e6 again.
    */

    const comparisons = [

        compareValidationValue(
            "Normal strain epsilon x",
            testCase.expected.epsilonX,
            strain.epsilonX,
            VALIDATION_TOLERANCES.strain,
            "microstrain"
        ),

        compareValidationValue(
            "Normal strain epsilon y",
            testCase.expected.epsilonY,
            strain.epsilonY,
            VALIDATION_TOLERANCES.strain,
            "microstrain"
        ),

        compareValidationValue(
            "Engineering shear strain",
            testCase.expected.gammaXY,
            strain.gammaXY,
            VALIDATION_TOLERANCES.strain,
            "microstrain"
        ),

        compareValidationValue(
            "Maximum principal strain",
            testCase.expected.epsilon1,
            principal.epsilon1,
            VALIDATION_TOLERANCES.strain,
            "microstrain"
        ),

        compareValidationValue(
            "Minimum principal strain",
            testCase.expected.epsilon2,
            principal.epsilon2,
            VALIDATION_TOLERANCES.strain,
            "microstrain"
        ),

        compareValidationValue(
            "Maximum principal stress",
            testCase.expected.sigma1,
            stress.sigma1,
            VALIDATION_TOLERANCES.stress,
            "MPa"
        ),

        compareValidationValue(
            "Minimum principal stress",
            testCase.expected.sigma2,
            stress.sigma2,
            VALIDATION_TOLERANCES.stress,
            "MPa"
        )

    ];

    return {
        name: testCase.name,
        category: "Strain Rosette Analysis",
        inputs: testCase.inputs,
        comparisons,
        passed: comparisons.every(item => item.passed)
    };
}

// ============================================================
// 5. INDEPENDENT VALIDATION REFERENCE CASES
// ============================================================

const VALIDATION_CASES = [

    // --------------------------------------------------------
    // CASE 1: COMBINED TWO-DIMENSIONAL STRESS
    // --------------------------------------------------------

    {
        name: "Stress Case 1 - Combined Loading",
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
            sigmaPrime: 110.980762,
            tauPrime: -10.980762
        }
    },

    // --------------------------------------------------------
    // CASE 2: SECOND TWO-DIMENSIONAL STRESS STATE
    // --------------------------------------------------------

    {
        name: "Stress Case 2 - Positive and Negative Shear",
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
            sigmaPrime: 10,
            tauPrime: -30
        }
    },

    // --------------------------------------------------------
    // CASE 3: RECTANGULAR ROSETTE
    // 0, 45, 90 DEGREES
    // --------------------------------------------------------

    {
        name: "Rectangular Rosette - 0, 45, 90 Degrees",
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

            // Correct plane-stress principal values
            sigma1: 116.483516,
            sigma2: 54.945055
        }
    },

    // --------------------------------------------------------
    // CASE 4: DELTA ROSETTE
    // 0, 60, 120 DEGREES
    // --------------------------------------------------------

    {
        name: "Delta Rosette - 0, 60, 120 Degrees",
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
            epsilon1: 536.092,
            epsilon2: 130.575,
            sigma1: 126.431749,
            sigma2: 64.044441
        }
    }

];

// ============================================================
// 6. RUN ALL VALIDATION CASES
// ============================================================

function runValidationSuite() {

    const results = [];

    for (const testCase of VALIDATION_CASES) {

        try {

            let result;

            if (testCase.category === "stress") {
                result = validateStressCase(testCase);
            } else {
                result = validateRosetteCase(testCase);
            }

            results.push(result);

        } catch (error) {

            results.push({
                name: testCase.name,
                category: testCase.category,
                passed: false,
                error: error.message,
                comparisons: []
            });

        }
    }

    return results;
}

// ============================================================
// 7. DISPLAY VALIDATION RESULTS
// ============================================================

function displayValidationResults(results) {

    const output = document.getElementById("validationResults");

    if (!output) {
        throw new Error(
            "Validation results display area was not found."
        );
    }

    const totalCases = results.length;

    const passedCases = results.filter(
        item => item.passed
    ).length;

    const failedCases = totalCases - passedCases;

    let html = `
        <h3>Engineering Validation Report</h3>

        <p>
            Total test cases: ${totalCases}
            |
            Passed: ${passedCases}
            |
            Failed: ${failedCases}
        </p>

        <h4>Detailed Comparison</h4>
    `;

    for (const test of results) {

        html += `
            <h4>${test.name}</h4>

            <p>
                Status:
                <strong>
                    ${test.passed ? "PASS" : "FAIL"}
                </strong>
            </p>
        `;

        if (test.error) {
            html += `<p>${test.error}</p>`;
            continue;
        }

        html += `
            <table>
                <tr>
                    <th>Parameter</th>
                    <th>Expected</th>
                    <th>Computed</th>
                    <th>Absolute Error</th>
                    <th>Status</th>
                </tr>
        `;

        for (const item of test.comparisons) {

            html += `
                <tr>
                    <td>${item.parameter}</td>

                    <td>
                        ${item.expected.toFixed(4)}
                        ${item.unit}
                    </td>

                    <td>
                        ${item.actual.toFixed(4)}
                        ${item.unit}
                    </td>

                    <td>
                        ${item.error.toFixed(6)}
                    </td>

                    <td>
                        ${item.passed ? "PASS" : "FAIL"}
                    </td>
                </tr>
            `;

        }

        html += `</table>`;
    }

    html += `
        <h3>
            Overall Result:
            ${
                failedCases === 0
                    ? "ALL TESTS PASSED"
                    : "VALIDATION FAILURES DETECTED"
            }
        </h3>

        <p>
            Acceptance criteria: Absolute error must not exceed
            the specified numerical tolerance.
        </p>

        <p>
            EMT 5203 | Experimental Stress Analysis
        </p>

        <p>
            Department of Mechatronic Engineering
        </p>

        <p>
            Dedan Kimathi University of Technology
        </p>
    `;

    output.innerHTML = html;

    return {
        totalCases,
        passedCases,
        failedCases,
        allPassed: failedCases === 0
    };
}

// ============================================================
// 8. VALIDATION BUTTON
// ============================================================

document.addEventListener("DOMContentLoaded", function () {

    const button = document.getElementById("runValidation");

    if (!button) return;

    button.addEventListener("click", function () {

        try {

            const results = runValidationSuite();

            const summary = displayValidationResults(results);

            window.lastValidationReport = {
                results,
                summary,
                generatedAt: new Date().toISOString()
            };

            console.log(
                "EMT 5203 Validation Report:",
                window.lastValidationReport
            );

        } catch (error) {

            const output = document.getElementById(
                "validationResults"
            );

            if (output) {
                output.textContent = error.message;
            }

            console.error(error);
        }

    });

});

// ============================================================
// 9. EXPORT VALIDATION FUNCTIONS
// ============================================================

window.runValidationSuite = runValidationSuite;
