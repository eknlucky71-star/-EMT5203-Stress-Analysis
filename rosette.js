
/* ============================================================
   EMT 5203 - EXPERIMENTAL STRESS ANALYSIS

   MODULE 3: STRAIN ROSETTE ANALYSIS

   A. Rectangular Rosette (0, 45, 90 degrees)
   B. Delta Rosette (0, 60, 120 degrees)

   Calculates:
   - Normal strain components
   - Engineering shear strain
   - Principal strains
   - Principal strain directions
   - Normal stresses
   - Shear stress
   - Principal stresses

   Material model: Isotropic linear elasticity, plane stress

   Strain output unit: Microstrain (με)
   Stress output unit: MPa
============================================================ */

"use strict";


// ============================================================
// 1. UNIT CONVERSION AND FORMATTING
// ============================================================

// Microstrain to dimensionless strain
function microstrainToStrain(value) {
    return value * 1e-6;
}

// Dimensionless strain to microstrain
function strainToMicrostrain(value) {
    return value * 1e6;
}

// Convert degrees to radians
function rosetteDegreesToRadians(angle) {
    return angle * Math.PI / 180;
}

// Format numerical results
function formatRosetteNumber(value, decimals = 3) {
    if (Math.abs(value) < 1e-10) {
        value = 0;
    }

    return value.toFixed(decimals);
}


// ============================================================
// 2. MATERIAL PROPERTY VALIDATION
// ============================================================

function validateMaterialProperties(E, nu) {

    if (!Number.isFinite(E) || E <= 0) {
        throw new Error("Young's modulus must be greater than zero.");
    }

    if (!Number.isFinite(nu) || nu <= -1 || nu >= 0.5) {
        throw new Error(
            "Poisson's ratio must be between -1 and 0.5."
        );
    }
}


// ============================================================
// 3. CALCULATE STRAIN COMPONENTS FROM ROSETTE MEASUREMENTS
// ============================================================

function calculateRosetteComponents(type, measurements) {

    const [e0, eSecond, eThird] = measurements.map(
        microstrainToStrain
    );

    let epsilonX;
    let epsilonY;
    let gammaXY;

    // --------------------------------------------------------
    // A. RECTANGULAR ROSETTE: 0, 45, 90 DEGREES
    // --------------------------------------------------------

    if (type === "rectangular") {

        epsilonX = e0;
        epsilonY = eThird;
        gammaXY = 2 * eSecond - e0 - eThird;

    }

    // --------------------------------------------------------
    // B. DELTA ROSETTE: 0, 60, 120 DEGREES
    // --------------------------------------------------------

    else if (type === "delta") {

        epsilonX = e0;

        epsilonY = (
            2 * (eSecond + eThird) - e0
        ) / 3;

        gammaXY = (
            2 / Math.sqrt(3)
        ) * (eSecond - eThird);

    }

    else {
        throw new Error("Unknown strain rosette configuration.");
    }

    return {
        epsilonX,
        epsilonY,
        gammaXY,

        measuredStrains: {
            epsilon0: measurements[0],
            epsilonSecond: measurements[1],
            epsilonThird: measurements[2]
        }
    };
}


// ============================================================
// 4. CALCULATE PRINCIPAL STRAINS
// ============================================================

function calculatePrincipalStrains(epsilonX, epsilonY, gammaXY) {

    const averageStrain = (epsilonX + epsilonY) / 2;

    const radius = Math.hypot(
        (epsilonX - epsilonY) / 2,
        gammaXY / 2
    );

    const epsilon1 = averageStrain + radius;
    const epsilon2 = averageStrain - radius;

    // Principal strain direction
    const theta1 = (
        0.5 * Math.atan2(
            gammaXY,
            epsilonX - epsilonY
        )
    ) * 180 / Math.PI;

    const theta2 = theta1 + 90;

    // Maximum engineering shear strain
    const maximumEngineeringShearStrain = 2 * radius;

    return {
        averageStrain,
        radius,
        epsilon1,
        epsilon2,
        theta1,
        theta2,
        maximumEngineeringShearStrain
    };
}


// ============================================================
// 5. CALCULATE STRESSES UNDER PLANE STRESS
// ============================================================

function calculateRosetteStresses(
    epsilonX,
    epsilonY,
    gammaXY,
    E,
    nu
) {

    // Convert GPa to MPa
    const E_MPa = E * 1000;

    // Shear modulus
    const G_MPa = E_MPa / (2 * (1 + nu));

    // Normal stresses
    const sigmaX = (
        E_MPa / (1 - nu * nu)
    ) * (epsilonX + nu * epsilonY);

    const sigmaY = (
        E_MPa / (1 - nu * nu)
    ) * (epsilonY + nu * epsilonX);

    // Engineering shear strain to shear stress
    const tauXY = G_MPa * gammaXY;

    // Principal stresses
    const averageStress = (sigmaX + sigmaY) / 2;

    const radius = Math.hypot(
        (sigmaX - sigmaY) / 2,
        tauXY
    );

    const sigma1 = averageStress + radius;
    const sigma2 = averageStress - radius;

    // Principal stress directions
    const theta1 = (
        0.5 * Math.atan2(
            2 * tauXY,
            sigmaX - sigmaY
        )
    ) * 180 / Math.PI;

    const theta2 = theta1 + 90;

    return {
        shearModulus: G_MPa,
        sigmaX,
        sigmaY,
        tauXY,
        averageStress,
        sigma1,
        sigma2,
        theta1,
        theta2,
        maximumShearStress: radius
    };
}


// ============================================================
// 6. MAIN ROSETTE ANALYSIS FUNCTION
// ============================================================

function calculateRosetteAnalysis(
    type,
    measurements,
    E,
    nu
) {

    if (!Array.isArray(measurements) || measurements.length !== 3) {
        throw new Error(
            "Exactly three strain measurements are required."
        );
    }

    if (!measurements.every(Number.isFinite)) {
        throw new Error(
            "All three strain measurements must be valid numbers."
        );
    }

    validateMaterialProperties(E, nu);

    // Calculate strain components in dimensionless form
    const components = calculateRosetteComponents(
        type,
        measurements
    );

    // Calculate principal strains in dimensionless form
    const principalStrains = calculatePrincipalStrains(
        components.epsilonX,
        components.epsilonY,
        components.gammaXY
    );

    // Calculate stresses using dimensionless strain
    const stresses = calculateRosetteStresses(
        components.epsilonX,
        components.epsilonY,
        components.gammaXY,
        E,
        nu
    );

    return {

        type,

        material: {
            youngModulusGPa: E,
            poissonRatio: nu
        },

        measuredStrains: components.measuredStrains,

        // Return strain components in microstrain
        strainComponents: {

            epsilonX: strainToMicrostrain(
                components.epsilonX
            ),

            epsilonY: strainToMicrostrain(
                components.epsilonY
            ),

            gammaXY: strainToMicrostrain(
                components.gammaXY
            )
        },

        // Return principal strains in microstrain
        principalStrains: {

            averageStrain: strainToMicrostrain(
                principalStrains.averageStrain
            ),

            radius: strainToMicrostrain(
                principalStrains.radius
            ),

            epsilon1: strainToMicrostrain(
                principalStrains.epsilon1
            ),

            epsilon2: strainToMicrostrain(
                principalStrains.epsilon2
            ),

            theta1: principalStrains.theta1,
            theta2: principalStrains.theta2,

            maximumEngineeringShearStrain: strainToMicrostrain(
                principalStrains.maximumEngineeringShearStrain
            )
        },

        // Retain dimensionless values for further calculations
        strainComponentsDimensionless: {

            epsilonX: components.epsilonX,
            epsilonY: components.epsilonY,
            gammaXY: components.gammaXY

        },

        stresses

    };
}


// ============================================================
// 7. DISPLAY ROSETTE RESULTS
// ============================================================

function displayRosetteResults(results, outputId) {

    const output = document.getElementById(outputId);

    if (!output) {
        throw new Error(
            "Rosette results display area was not found."
        );
    }

    const strain = results.strainComponents;
    const principal = results.principalStrains;
    const stress = results.stresses;

    const rosetteName =
        results.type === "rectangular"
            ? "Rectangular Rosette"
            : "Delta Rosette";

    output.innerHTML = `

        <h3>${rosetteName} - Calculated Results</h3>

        <h4>1. Normal and Engineering Shear Strains</h4>

        <table>
            <tr>
                <th>Parameter</th>
                <th>Value</th>
            </tr>

            <tr>
                <td>Normal Strain εx</td>
                <td>${formatRosetteNumber(strain.epsilonX)} με</td>
            </tr>

            <tr>
                <td>Normal Strain εy</td>
                <td>${formatRosetteNumber(strain.epsilonY)} με</td>
            </tr>

            <tr>
                <td>Engineering Shear Strain γxy</td>
                <td>${formatRosetteNumber(strain.gammaXY)} με</td>
            </tr>
        </table>

        <h4>2. Principal Strains</h4>

        <table>
            <tr>
                <th>Parameter</th>
                <th>Value</th>
            </tr>

            <tr>
                <td>Maximum Principal Strain ε1</td>
                <td>${formatRosetteNumber(principal.epsilon1)} με</td>
            </tr>

            <tr>
                <td>Minimum Principal Strain ε2</td>
                <td>${formatRosetteNumber(principal.epsilon2)} με</td>
            </tr>

            <tr>
                <td>First Principal Direction</td>
                <td>${principal.theta1.toFixed(2)}°</td>
            </tr>

            <tr>
                <td>Second Principal Direction</td>
                <td>${principal.theta2.toFixed(2)}°</td>
            </tr>

            <tr>
                <td>Maximum Engineering Shear Strain</td>
                <td>
                    ${formatRosetteNumber(
                        principal.maximumEngineeringShearStrain
                    )} με
                </td>
            </tr>
        </table>

        <h4>3. Material Properties</h4>

        <table>
            <tr>
                <td>Young's Modulus E</td>
                <td>${results.material.youngModulusGPa} GPa</td>
            </tr>

            <tr>
                <td>Poisson's Ratio ν</td>
                <td>${results.material.poissonRatio}</td>
            </tr>

            <tr>
                <td>Shear Modulus G</td>
                <td>
                    ${formatRosetteNumber(stress.shearModulus)} MPa
                </td>
            </tr>
        </table>

        <h4>4. Calculated Stress Components</h4>

        <table>
            <tr>
                <th>Parameter</th>
                <th>Value</th>
            </tr>

            <tr>
                <td>Normal Stress σx</td>
                <td>${formatRosetteNumber(stress.sigmaX)} MPa</td>
            </tr>

            <tr>
                <td>Normal Stress σy</td>
                <td>${formatRosetteNumber(stress.sigmaY)} MPa</td>
            </tr>

            <tr>
                <td>Shear Stress τxy</td>
                <td>${formatRosetteNumber(stress.tauXY)} MPa</td>
            </tr>
        </table>

        <h4>5. Principal Stresses</h4>

        <table>
            <tr>
                <th>Parameter</th>
                <th>Value</th>
            </tr>

            <tr>
                <td>Maximum Principal Stress σ1</td>
                <td>${formatRosetteNumber(stress.sigma1)} MPa</td>
            </tr>

            <tr>
                <td>Minimum Principal Stress σ2</td>
                <td>${formatRosetteNumber(stress.sigma2)} MPa</td>
            </tr>

            <tr>
                <td>First Principal Stress Direction</td>
                <td>${stress.theta1.toFixed(2)}°</td>
            </tr>

            <tr>
                <td>Second Principal Stress Direction</td>
                <td>${stress.theta2.toFixed(2)}°</td>
            </tr>

            <tr>
                <td>Maximum In-Plane Shear Stress</td>
                <td>
                    ${formatRosetteNumber(
                        stress.maximumShearStress
                    )} MPa
                </td>
            </tr>
        </table>

    `;
}


// ============================================================
// 8. RECTANGULAR ROSETTE BUTTON
// ============================================================

document.addEventListener("DOMContentLoaded", function () {

    const button = document.getElementById(
        "calculateRectangular"
    );

    if (!button) return;

    button.addEventListener("click", function () {

        const output = document.getElementById(
            "rectangularResults"
        );

        try {

            const fields = [
                "rectE0",
                "rectE45",
                "rectE90",
                "rectYoung",
                "rectPoisson"
            ];

            for (const id of fields) {

                const element = document.getElementById(id);

                if (!element || element.value.trim() === "") {
                    throw new Error(
                        "Please complete all rectangular rosette inputs."
                    );
                }
            }

            const measurements = [

                Number(document.getElementById("rectE0").value),

                Number(document.getElementById("rectE45").value),

                Number(document.getElementById("rectE90").value)

            ];

            const E = Number(
                document.getElementById("rectYoung").value
            );

            const nu = Number(
                document.getElementById("rectPoisson").value
            );

            const results = calculateRosetteAnalysis(
                "rectangular",
                measurements,
                E,
                nu
            );

            window.lastRectangularAnalysis = results;

            displayRosetteResults(
                results,
                "rectangularResults"
            );

        } catch (error) {

            output.innerHTML = `
                <h3>Calculation Error</h3>
                <p>${error.message}</p>
            `;

        }

    });

});


// ============================================================
// 9. DELTA ROSETTE BUTTON
// ============================================================

document.addEventListener("DOMContentLoaded", function () {

    const button = document.getElementById(
        "calculateDelta"
    );

    if (!button) return;

    button.addEventListener("click", function () {

        const output = document.getElementById(
            "deltaResults"
        );

        try {

            const fields = [
                "deltaE0",
                "deltaE60",
                "deltaE120",
                "deltaYoung",
                "deltaPoisson"
            ];

            for (const id of fields) {

                const element = document.getElementById(id);

                if (!element || element.value.trim() === "") {
                    throw new Error(
                        "Please complete all delta rosette inputs."
                    );
                }
            }

            const measurements = [

                Number(document.getElementById("deltaE0").value),

                Number(document.getElementById("deltaE60").value),

                Number(document.getElementById("deltaE120").value)

            ];

            const E = Number(
                document.getElementById("deltaYoung").value
            );

            const nu = Number(
                document.getElementById("deltaPoisson").value
            );

            const results = calculateRosetteAnalysis(
                "delta",
                measurements,
                E,
                nu
            );

            window.lastDeltaAnalysis = results;

            displayRosetteResults(
                results,
                "deltaResults"
            );

        } catch (error) {

            output.innerHTML = `
                <h3>Calculation Error</h3>
                <p>${error.message}</p>
            `;

        }

    });

});
