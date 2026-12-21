
"use strict";

// ============================================================
// EMT 5203 - EXPERIMENTAL STRESS ANALYSIS
// COMPLETE ENGINEERING VISUALIZATION MODULE
// ============================================================


// ============================================================
// 1. CANVAS INITIALIZATION
// ============================================================

function prepareCanvas(canvasId) {
    const canvas = document.getElementById(canvasId);

    if (!canvas) {
        console.warn("Canvas not found:", canvasId);
        return null;
    }

    const rect = canvas.getBoundingClientRect();

    const width = rect.width || 600;
    const height = rect.height || 400;

    const dpr = window.devicePixelRatio || 1;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    const ctx = canvas.getContext("2d");

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    return {
        canvas,
        ctx,
        width,
        height
    };
}


// ============================================================
// 2. GENERAL DRAWING FUNCTIONS
// ============================================================

function drawText(
    ctx,
    text,
    x,
    y,
    size = 14,
    color = "#243247",
    align = "center",
    weight = "normal"
) {
    ctx.save();

    ctx.font = `${weight} ${size}px Arial`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";

    ctx.fillText(text, x, y);

    ctx.restore();
}


function drawLine(
    ctx,
    x1,
    y1,
    x2,
    y2,
    color = "#243247",
    lineWidth = 2
) {
    ctx.save();

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);

    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.stroke();

    ctx.restore();
}


function drawArrow(
    ctx,
    x1,
    y1,
    x2,
    y2,
    color = "#2563eb",
    lineWidth = 2
) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const headLength = 11;

    ctx.save();

    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lineWidth;

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);

    ctx.lineTo(
        x2 - headLength * Math.cos(angle - Math.PI / 6),
        y2 - headLength * Math.sin(angle - Math.PI / 6)
    );

    ctx.lineTo(
        x2 - headLength * Math.cos(angle + Math.PI / 6),
        y2 - headLength * Math.sin(angle + Math.PI / 6)
    );

    ctx.closePath();
    ctx.fill();

    ctx.restore();
}


function drawCanvasTitle(ctx, title, width) {
    drawText(
        ctx,
        title,
        width / 2,
        17,
        16,
        "#243247",
        "center",
        "bold"
    );
}


// ============================================================
// 3. ENLARGED MOHR'S CIRCLE
// ============================================================

function updateMohrCircle(results) {
    const setup = prepareCanvas("mohrChart");
    if (!setup) return;

    const { ctx, width, height } = setup;

    const sigmaX = Number(
        document.getElementById("sigmaX")?.value
    );

    const sigmaY = Number(
        document.getElementById("sigmaY")?.value
    );

    const tauXY = Number(
        document.getElementById("tauXY")?.value
    );

    if (![sigmaX, sigmaY, tauXY].every(Number.isFinite)) {
        return;
    }

    // Mohr's circle parameters
    const centre = (sigmaX + sigmaY) / 2;

    const radius = Math.hypot(
        (sigmaX - sigmaY) / 2,
        tauXY
    );

    const sigma1 = results.principalStresses.sigma1;
    const sigma2 = results.principalStresses.sigma2;

    // Drawing margins
    const marginX = 55;
    const marginY = 55;

    const availableWidth = width - 2 * marginX;
    const availableHeight = height - 2 * marginY;

    // Use the available space while leaving room for labels.
    const paddingFactor = 1.12;

    const scale = radius > 0
        ? Math.min(
            availableWidth / (2 * radius * paddingFactor),
            availableHeight / (2 * radius * paddingFactor)
        )
        : 1;

    // Coordinate transformations
    const originX = width / 2 - centre * scale;
    const originY = height / 2;

    const px = value => originX + value * scale;
    const py = value => originY - value * scale;

    const circleX = px(centre);
    const circleY = py(0);
    const circleRadius = radius * scale;

    // Title
    drawCanvasTitle(ctx, "Mohr's Circle", width);

    // Horizontal axis
    drawLine(
        ctx,
        marginX,
        originY,
        width - marginX,
        originY,
        "#64748b",
        1.8
    );

    // Vertical axis
    const zeroAxisX = px(0);

    if (
        zeroAxisX >= marginX &&
        zeroAxisX <= width - marginX
    ) {
        drawLine(
            ctx,
            zeroAxisX,
            marginY,
            zeroAxisX,
            height - marginY,
            "#64748b",
            1.8
        );
    }

    // Axis labels
    drawText(
        ctx,
        "Normal stress σ (MPa)",
        width / 2,
        height - 18,
        13,
        "#243247",
        "center",
        "bold"
    );

    drawText(
        ctx,
        "Shear stress τ (MPa)",
        marginX + 5,
        36,
        12,
        "#243247",
        "left",
        "bold"
    );

    // Draw circle
    ctx.save();

    ctx.beginPath();

    ctx.arc(
        circleX,
        circleY,
        circleRadius,
        0,
        2 * Math.PI
    );

    ctx.fillStyle = "rgba(37, 99, 235, 0.08)";
    ctx.fill();

    ctx.strokeStyle = "#2563eb";
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.restore();

    // Circle centre
    ctx.fillStyle = "#0f172a";

    ctx.beginPath();
    ctx.arc(circleX, circleY, 5, 0, 2 * Math.PI);
    ctx.fill();

    drawText(
        ctx,
        `C = ${centre.toFixed(2)} MPa`,
        circleX,
        circleY + 22,
        12,
        "#0f172a",
        "center",
        "bold"
    );

    // Original stress points X and Y
    const stressPoints = [
        {
            x: sigmaX,
            y: tauXY,
            label: "X",
            color: "#dc2626"
        },
        {
            x: sigmaY,
            y: -tauXY,
            label: "Y",
            color: "#16a34a"
        }
    ];

    stressPoints.forEach(point => {
        const x = px(point.x);
        const y = py(point.y);

        ctx.fillStyle = point.color;

        ctx.beginPath();
        ctx.arc(x, y, 6, 0, 2 * Math.PI);
        ctx.fill();

        drawText(
            ctx,
            `${point.label} (${point.x.toFixed(1)}, ${point.y.toFixed(1)})`,
            x,
            y - 17,
            12,
            point.color,
            "center",
            "bold"
        );
    });

    // Principal stress points
    [
        {
            value: sigma1,
            label: "σ1",
            color: "#7c3aed"
        },
        {
            value: sigma2,
            label: "σ2",
            color: "#7c3aed"
        }
    ].forEach(point => {
        const x = px(point.value);
        const y = py(0);

        ctx.fillStyle = point.color;

        ctx.beginPath();
        ctx.arc(x, y, 6, 0, 2 * Math.PI);
        ctx.fill();

        drawText(
            ctx,
            `${point.label} = ${point.value.toFixed(2)}`,
            x,
            y - 20,
            12,
            point.color,
            "center",
            "bold"
        );
    });

    // Maximum shear stress points
    [radius, -radius].forEach(value => {
        const x = px(centre);
        const y = py(value);

        ctx.fillStyle = "#ea580c";

        ctx.beginPath();
        ctx.arc(x, y, 6, 0, 2 * Math.PI);
        ctx.fill();
    });

    // Radius information
    drawText(
        ctx,
        `Radius R = ${radius.toFixed(2)} MPa`,
        width - marginX,
        36,
        12,
        "#2563eb",
        "right",
        "bold"
    );
}


// ============================================================
// 4. ROTATED STRESS ELEMENT
// ============================================================

function drawRotatedStressElement(results) {
    const setup = prepareCanvas("stressElementChart");
    if (!setup) return;

    const { ctx, width, height } = setup;

    const angle = Number(
        document.getElementById("angle")?.value
    );

    if (!Number.isFinite(angle)) return;

    const transformed = results.transformedStress;

    const sigmaXPrime = transformed.sigmaXPrime;
    const sigmaYPrime = transformed.sigmaYPrime;
    const tauPrime = transformed.tauXPrimeYPrime;

    drawCanvasTitle(
        ctx,
        "Rotated Stress Element",
        width
    );

    const centreX = width / 2;
    const centreY = height / 2 - 5;

    const size = Math.min(width * 0.30, height * 0.52);

    const radians = angle * Math.PI / 180;

    ctx.save();

    ctx.translate(centreX, centreY);
    ctx.rotate(-radians);

    // Element body
    ctx.fillStyle = "#eff6ff";
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.rect(
        -size / 2,
        -size / 2,
        size,
        size
    );

    ctx.fill();
    ctx.stroke();

    const half = size / 2;

    // Normal stress arrows
    drawArrow(
        ctx,
        0,
        -half - 35,
        0,
        -half + 5,
        "#dc2626",
        2
    );

    drawArrow(
        ctx,
        0,
        half + 35,
        0,
        half - 5,
        "#dc2626",
        2
    );

    drawArrow(
        ctx,
        -half - 35,
        0,
        -half + 5,
        0,
        "#2563eb",
        2
    );

    drawArrow(
        ctx,
        half + 35,
        0,
        half - 5,
        0,
        "#2563eb",
        2
    );

    // Shear stress arrows
    drawArrow(
        ctx,
        -half + 8,
        -half - 8,
        -half - 8,
        -half + 8,
        "#16a34a",
        2
    );

    drawArrow(
        ctx,
        half - 8,
        half + 8,
        half + 8,
        half - 8,
        "#16a34a",
        2
    );

    drawArrow(
        ctx,
        half + 8,
        -half + 8,
        half - 8,
        -half - 8,
        "#16a34a",
        2
    );

    drawArrow(
        ctx,
        -half - 8,
        half - 8,
        -half + 8,
        half + 8,
        "#16a34a",
        2
    );

    ctx.restore();

    // Angle information
    drawText(
        ctx,
        `θ = ${angle.toFixed(1)}°`,
        width - 15,
        40,
        13,
        "#243247",
        "right",
        "bold"
    );

    // Results beneath the element
    const resultY = height - 30;

    drawText(
        ctx,
        `σx' = ${sigmaXPrime.toFixed(2)} MPa`,
        width / 2 - 105,
        resultY,
        12,
        "#2563eb",
        "left",
        "bold"
    );

    drawText(
        ctx,
        `σy' = ${sigmaYPrime.toFixed(2)} MPa`,
        width / 2,
        resultY,
        12,
        "#16a34a",
        "left",
        "bold"
    );

    drawText(
        ctx,
        `τx'y' = ${tauPrime.toFixed(2)} MPa`,
        width / 2 + 105,
        resultY,
        12,
        "#dc2626",
        "left",
        "bold"
    );
}


// ============================================================
// 5. RECTANGULAR AND DELTA ROSETTE DIAGRAMS
// ============================================================

function drawRosetteDiagram(type, results) {
    const canvasId = type === "rectangular"
        ? "rectangularChart"
        : "deltaChart";

    const setup = prepareCanvas(canvasId);
    if (!setup) return;

    const { ctx, width, height } = setup;

    const measured = results.measuredStrains;

    if (!measured) {
        console.warn("Measured strain data unavailable.");
        return;
    }

    const epsilon0 = measured.epsilon0;
    const epsilonSecond = measured.epsilonSecond;
    const epsilonThird = measured.epsilonThird;

    const angles = type === "rectangular"
        ? [0, 45, 90]
        : [0, 60, 120];

    const values = [
        epsilon0,
        epsilonSecond,
        epsilonThird
    ];

    const title = type === "rectangular"
        ? "Rectangular Strain Rosette (0°, 45°, 90°)"
        : "Delta Strain Rosette (0°, 60°, 120°)";

    drawCanvasTitle(ctx, title, width);

    const centreX = width / 2;
    const centreY = height / 2 + 5;

    const radius = Math.min(
        width * 0.19,
        height * 0.30
    );

    // Draw coordinate axes
    drawLine(
        ctx,
        centreX - radius - 35,
        centreY,
        centreX + radius + 35,
        centreY,
        "#94a3b8",
        1.5
    );

    drawLine(
        ctx,
        centreX,
        centreY - radius - 35,
        centreX,
        centreY + radius + 35,
        "#94a3b8",
        1.5
    );

    // Draw central rosette element
    ctx.save();

    ctx.translate(centreX, centreY);

    ctx.fillStyle = "#eff6ff";
    ctx.strokeStyle = "#2563eb";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.75, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();

    ctx.restore();

    // Gauge directions
    const gaugeColors = [
        "#dc2626",
        "#16a34a",
        "#7c3aed"
    ];

    angles.forEach((angle, index) => {
        const radians = angle * Math.PI / 180;

        const dx = Math.cos(radians);
        const dy = -Math.sin(radians);

        const inner = radius * 0.18;
        const outer = radius * 0.95;

        const x1 = centreX - dx * outer;
        const y1 = centreY - dy * outer;

        const x2 = centreX + dx * outer;
        const y2 = centreY + dy * outer;

        // Gauge direction line
        drawLine(
            ctx,
            x1,
            y1,
            x2,
            y2,
            gaugeColors[index],
            3
        );

        // Gauge centre marker
        ctx.fillStyle = gaugeColors[index];

        ctx.beginPath();
        ctx.arc(
            centreX,
            centreY,
            5,
            0,
            2 * Math.PI
        );
        ctx.fill();

        // Direction labels
        drawText(
            ctx,
            `${angles[index]}°`,
            centreX + dx * (outer + 22),
            centreY + dy * (outer + 22),
            13,
            gaugeColors[index],
            "center",
            "bold"
        );

        // Strain measurement labels
        const labelX = centreX + dx * (outer + 55);
        const labelY = centreY + dy * (outer + 55);

        drawText(
            ctx,
            `${values[index].toFixed(2)} με`,
            labelX,
            labelY,
            12,
            gaugeColors[index],
            "center",
            "bold"
        );
    });

    // Centre label
    drawText(
        ctx,
        "ROSETTE",
        centreX,
        centreY + radius + 45,
        12,
        "#243247",
        "center",
        "bold"
    );
}


// ============================================================
// 6. MAIN STRESS VISUALIZATION UPDATE
// ============================================================

function updateStressVisualizations(results) {
    if (!results) return;

    window.lastStressAnalysis = results;

    updateMohrCircle(results);
    drawRotatedStressElement(results);
}


// ============================================================
// 7. WINDOW RESIZE HANDLING
// ============================================================

let visualizationResizeTimer = null;

window.addEventListener("resize", function () {
    clearTimeout(visualizationResizeTimer);

    visualizationResizeTimer = setTimeout(function () {
        if (window.lastStressAnalysis) {
            updateStressVisualizations(
                window.lastStressAnalysis
            );
        }

        if (window.lastRectangularAnalysis) {
            drawRosetteDiagram(
                "rectangular",
                window.lastRectangularAnalysis
            );
        }

        if (window.lastDeltaAnalysis) {
            drawRosetteDiagram(
                "delta",
                window.lastDeltaAnalysis
            );
        }
    }, 150);
});


// ============================================================
// 8. EXPORT VISUALIZATION FUNCTIONS
// ============================================================

window.updateStressVisualizations = updateStressVisualizations;
window.updateMohrCircle = updateMohrCircle;
window.drawRotatedStressElement = drawRotatedStressElement;
window.drawRosetteDiagram = drawRosetteDiagram;
