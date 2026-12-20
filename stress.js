
/* =========================================================
   EMT 5203 - EXPERIMENTAL STRESS ANALYSIS
   MODULE 1: TWO-DIMENSIONAL STRESS ANALYSIS

   Functions:
   1. Stress transformation
   2. Principal stresses
   3. Principal directions
   4. Maximum in-plane shear stress
   5. Mohr's circle data
========================================================= */

"use strict";


// =========================================================
// 1. ANGLE CONVERSION
// =========================================================

function degreesToRadians(angle) {
    return angle * Math.PI / 180;
}

function radiansToDegrees(angle) {
    return angle * 180 / Math.PI;
}


// =========================================================
// 2. MAIN STRESS CALCULATION FUNCTION
// =========================================================

function calculateStressState(sigmaX, sigmaY, tauXY, angle) {

    // Check that all inputs are finite numbers
    const inputs = [sigmaX, sigmaY, tauXY, angle];

    if (!inputs.every(Number.isFinite)) {
        throw new Error("All stress inputs and the angle must be valid numbers.");
    }

    const theta = degreesToRadians(angle);
    const twoTheta = 2 * theta;

    // -----------------------------------------------------
    // A. AVERAGE NORMAL STRESS
    // -----------------------------------------------------

    const averageStress = (sigmaX + sigmaY) / 2;


    // -----------------------------------------------------
    // B. MOHR'S CIRCLE RADIUS
    // -----------------------------------------------------

    const radius = Math.hypot(
        (sigmaX - sigmaY) / 2,
        tauXY
    );


    // -----------------------------------------------------
    // C. PRINCIPAL STRESSES
    // -----------------------------------------------------

    const sigma1 = averageStress + radius;
    const sigma2 = averageStress - radius;


    // -----------------------------------------------------
    // D. PRINCIPAL DIRECTIONS
    // -----------------------------------------------------

    // atan2 provides the correct quadrant.
    // The first direction is expressed between -90 and 90 degrees.

    const principalAngle = radiansToDegrees(
        0.5 * Math.atan2(
            2 * tauXY,
            sigmaX - sigmaY
        )
    );

    const secondPrincipalAngle = principalAngle + 90;


    // -----------------------------------------------------
    // E. MAXIMUM IN-PLANE SHEAR STRESS
    // -----------------------------------------------------

    const maximumShear = radius;

    const minimumShear = -radius;

    const shearPlaneAngle = principalAngle + 45;

    const averageNormalOnShearPlane = averageStress;


    // -----------------------------------------------------
    // F. STRESS TRANSFORMATION
    // -----------------------------------------------------

    const sigmaXPrime =
        averageStress +
        ((sigmaX - sigmaY) / 2) * Math.cos(twoTheta) +
        tauXY * Math.sin(twoTheta);

    const sigmaYPrime =
        averageStress -
        ((sigmaX - sigmaY) / 2) * Math.cos(twoTheta) -
        tauXY * Math.sin(twoTheta);

    const tauXPrimeYPrime =
        -((sigmaX - sigmaY) / 2) * Math.sin(twoTheta) +
        tauXY * Math.cos(twoTheta);


    // -----------------------------------------------------
    // G. STRESS INVARIANTS
    // -----------------------------------------------------

    const firstInvariant = sigmaX + sigmaY;

    const determinant =
        sigmaX * sigmaY - tauXY * tauXY;


    // -----------------------------------------------------
    // H. RETURN ALL RESULTS
    // -----------------------------------------------------

    return {

        input: {
            sigmaX,
            sigmaY,
            tauXY,
            angle
        },

        averageStress,

        mohrRadius: radius,

        principalStresses: {
            sigma1,
            sigma2
        },

        principalDirections: {
            theta1: principalAngle,
            theta2: secondPrincipalAngle
        },

        maximumShear,
        minimumShear,
        shearPlaneAngle,
        averageNormalOnShearPlane,

        transformedStress: {
            sigmaXPrime,
            sigmaYPrime,
            tauXPrimeYPrime
        },

        invariants: {
            firstInvariant,
            determinant
        }

    };

}


// =========================================================
// 3. NUMBER FORMATTING
// =========================================================

function formatStress(value) {

    if (Math.abs(value) < 1e-10) {
        value = 0;
    }

    return value.toFixed(3);
}

function formatAngle(value) {

    return value.toFixed(2) + "°";

}


// =========================================================
// 4. DISPLAY RESULTS IN THE WEB APPLICATION
// =========================================================

function displayStressResults(results) {

    const output = document.getElementById("stressResults");

    if (!output) {
        throw new Error("Stress results display area was not found.");
    }

    const transformed = results.transformedStress;

    output.innerHTML = `

        <h3>Calculated Stress Analysis Results</h3>

        <h4>Principal Stresses</h4>

        <table>
            <tr>
                <th>Parameter</th>
                <th>Calculated Value</th>
            </tr>

            <tr>
                <td>Maximum Principal Stress (σ1)</td>
                <td>${formatStress(results.principalStresses.sigma1)} MPa</td>
            </tr>

            <tr>
                <td>Minimum Principal Stress (σ2)</td>
                <td>${formatStress(results.principalStresses.sigma2)} MPa</td>
            </tr>

            <tr>
                <td>Average Normal Stress</td>
                <td>${formatStress(results.averageStress)} MPa</td>
            </tr>
        </table>


        <h4>Principal Directions</h4>

        <table>
            <tr>
                <th>Parameter</th>
                <th>Calculated Value</th>
            </tr>

            <tr>
                <td>First Principal Direction</td>
                <td>${formatAngle(results.principalDirections.theta1)}</td>
            </tr>

            <tr>
                <td>Second Principal Direction</td>
                <td>${formatAngle(results.principalDirections.theta2)}</td>
            </tr>
        </table>


        <h4>Maximum In-Plane Shear Stress</h4>

        <table>
            <tr>
                <th>Parameter</th>
                <th>Calculated Value</th>
            </tr>

            <tr>
                <td>Maximum Shear Stress</td>
                <td>${formatStress(results.maximumShear)} MPa</td>
            </tr>

            <tr>
                <td>Minimum Shear Stress</td>
                <td>${formatStress(results.minimumShear)} MPa</td>
            </tr>

            <tr>
                <td>Maximum Shear Plane Angle</td>
                <td>${formatAngle(results.shearPlaneAngle)}</td>
            </tr>

            <tr>
                <td>Normal Stress on Maximum Shear Plane</td>
                <td>${formatStress(results.averageNormalOnShearPlane)} MPa</td>
            </tr>
        </table>


        <h4>Stress Transformation at ${results.input.angle}°</h4>

        <table>
            <tr>
                <th>Parameter</th>
                <th>Calculated Value</th>
            </tr>

            <tr>
                <td>Normal Stress σx'</td>
                <td>${formatStress(transformed.sigmaXPrime)} MPa</td>
            </tr>

            <tr>
                <td>Normal Stress σy'</td>
                <td>${formatStress(transformed.sigmaYPrime)} MPa</td>
            </tr>

            <tr>
                <td>Shear Stress τx'y'</td>
                <td>${formatStress(transformed.tauXPrimeYPrime)} MPa</td>
            </tr>
        </table>


        <h4>Stress Invariants</h4>

        <table>
            <tr>
                <td>First Stress Invariant</td>
                <td>${formatStress(results.invariants.firstInvariant)} MPa</td>
            </tr>

            <tr>
                <td>Stress Tensor Determinant</td>
                <td>${formatStress(results.invariants.determinant)} MPa²</td>
            </tr>
        </table>

    `;

}


// =========================================================
// 5. USER INPUT AND CALCULATION BUTTON
// =========================================================

document.addEventListener("DOMContentLoaded", function () {

    const calculateButton =
        document.getElementById("calculateStress");

    if (!calculateButton) {
        console.error("Stress calculation button was not found.");
        return;
    }

    calculateButton.addEventListener("click", function () {

        try {

            const sigmaX = Number(
                document.getElementById("sigmaX").value
            );

            const sigmaY = Number(
                document.getElementById("sigmaY").value
            );

            const tauXY = Number(
                document.getElementById("tauXY").value
            );

            const angle = Number(
                document.getElementById("angle").value
            );

            // Check for empty inputs
            const ids = ["sigmaX", "sigmaY", "tauXY", "angle"];

            for (const id of ids) {

                const field = document.getElementById(id);

                if (field.value.trim() === "") {
                    throw new Error("Please complete all input fields.");
                }

            }

            if (![sigmaX, sigmaY, tauXY, angle].every(Number.isFinite)) {
                throw new Error("Please enter valid numerical values.");
            }

            // Perform calculations
            const results = calculateStressState(
                sigmaX,
                sigmaY,
                tauXY,
                angle
            );

            // Save results for the visualization module
            window.lastStressAnalysis = results;

            // Display calculated values
            displayStressResults(results);

            // Update graphs when visualization module is available
            if (typeof updateStressVisualizations === "function") {
                updateStressVisualizations(results);
            }

        } catch (error) {

            const output = document.getElementById("stressResults");

            output.innerHTML = `
                <h3>Calculation Error</h3>
                <p>${error.message}</p>
            `;

        }

    });

});
