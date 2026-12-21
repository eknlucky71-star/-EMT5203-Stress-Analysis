
/* ============================================================
   EMT 5203 - EXPERIMENTAL STRESS ANALYSIS
   MODULE 5: ENGINEERING VISUALIZATIONS

   1. Mohr's Circle
   2. Rotated Stress Element
   3. Rectangular Strain Rosette
   4. Delta Strain Rosette
============================================================ */

"use strict";


// ============================================================
// 1. CANVAS INITIALISATION
// ============================================================

function prepareCanvas(canvasId) {
    const canvas = document.getElementById(canvasId);

    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    const width = Math.max(rect.width, 320);
    const height = Math.max(rect.height, 280);
    const ratio = window.devicePixelRatio || 1;

    canvas.width = width * ratio;
    canvas.height = height * ratio;

    const ctx = canvas.getContext("2d");
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    ctx.clearRect(0, 0, width, height);

    return { canvas, ctx, width, height };
}


// ============================================================
// 2. COMMON DRAWING HELPERS
// ============================================================

function drawText(ctx, text, x, y, size = 12, color = "#243247",
                  align = "center", weight = "normal") {
    ctx.save();
    ctx.font = `${weight} ${size}px Arial`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y);
    ctx.restore();
}

function drawArrow(ctx, x1, y1, x2, y2, color = "#2563eb", width = 2) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const head = 9;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width;

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(
        x2 - head * Math.cos(angle - Math.PI / 6),
        y2 - head * Math.sin(angle - Math.PI / 6)
    );
    ctx.lineTo(
        x2 - head * Math.cos(angle + Math.PI / 6),
        y2 - head * Math.sin(angle + Math.PI / 6)
    );
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

function drawLine(ctx, x1, y1, x2, y2, color = "#64748b",
                  width = 1, dash = []) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.restore();
}

function drawCanvasTitle(ctx, title, width) {
    drawText(ctx, title, width / 2, 20, 15, "#172554", "center", "bold");
}


// ============================================================
// 3. MOHR'S CIRCLE
// ============================================================

function updateMohrCircle(results) {
    const setup = prepareCanvas("mohrChart");
    if (!setup) return;

    const { ctx, width, height } = setup;

    const sigmaX = Number(document.getElementById("sigmaX")?.value);
    const sigmaY = Number(document.getElementById("sigmaY")?.value);
    const tauXY = Number(document.getElementById("tauXY")?.value);

    if (![sigmaX, sigmaY, tauXY].every(Number.isFinite)) return;

    const centre = (sigmaX + sigmaY) / 2;
    const radius = Math.hypot((sigmaX - sigmaY) / 2, tauXY);

    const principal = results.principalStresses;
    const sigma1 = principal.sigma1;
    const sigma2 = principal.sigma2;

    const margin = 55;
    const plotWidth = width - 2 * margin;
    const plotHeight = height - 2 * margin;

    const limit = Math.max(
        Math.abs(centre) + radius,
        Math.abs(sigma1),
        Math.abs(sigma2),
        10
    ) * 1.25;

    const scale = Math.min(
        plotWidth / (2 * limit),
        plotHeight / (2 * limit)
    );

    const originX = width / 2;
    const originY = height / 2 + 12;

    const px = value => originX + value * scale;
    const py = value => originY - value * scale;

    drawCanvasTitle(ctx, "Mohr's Circle", width);

    // Coordinate axes.
    drawLine(ctx, margin, originY, width - margin, originY, "#64748b", 1.2);
    drawLine(ctx, originX, margin + 10, originX, height - margin, "#64748b", 1.2);

    drawText(ctx, "Normal stress σ (MPa)", width / 2, height - 13, 11);
    drawText(ctx, "Shear stress τ (MPa)", 65, 42, 11);

    // Circle.
    ctx.save();
    ctx.strokeStyle = "#2563eb";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(px(centre), py(0), radius * scale, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.restore();

    // Centre.
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(px(centre), py(0), 4, 0, 2 * Math.PI);
    ctx.fill();

    drawText(
        ctx,
        `C = ${centre.toFixed(2)}`,
        px(centre),
        py(0) + 18,
        10
    );

    // Original stress points.
    const points = [
        { x: sigmaX, y: tauXY, label: "X", color: "#dc2626" },
        { x: sigmaY, y: -tauXY, label: "Y", color: "#16a34a" }
    ];

    points.forEach(point => {
        ctx.fillStyle = point.color;
        ctx.beginPath();
        ctx.arc(px(point.x), py(point.y), 5, 0, 2 * Math.PI);
        ctx.fill();

        drawText(
            ctx,
            point.label,
            px(point.x) + 12,
            py(point.y) - 12,
            11,
            point.color,
            "left",
            "bold"
        );
    });

    // Principal stress points.
    [
        { value: sigma1, label: "σ1", color: "#7c3aed" },
        { value: sigma2, label: "σ2", color: "#7c3aed" }
    ].forEach(point => {
        ctx.fillStyle = point.color;
        ctx.beginPath();
        ctx.arc(px(point.value), py(0), 5, 0, 2 * Math.PI);
        ctx.fill();

        drawText(
            ctx,
            `${point.label} ${point.value.toFixed(1)}`,
            px(point.value),
            py(0) - 15,
            10,
            point.color
        );
    });

    // Maximum shear points.
    [radius, -radius].forEach(value => {
        ctx.fillStyle = "#ea580c";
        ctx.beginPath();
        ctx.arc(px(centre), py(value), 4, 0, 2 * Math.PI);
        ctx.fill();
    });

    drawText(ctx, `R = ${radius.toFixed(2)} MPa`,
        width - 12, 42, 10, "#2563eb", "right", "bold");
}


// ============================================================
// 4. ROTATED STRESS ELEMENT
// ============================================================

function drawRotatedStressElement(results) {
    const setup = prepareCanvas("stressElementChart");
    if (!setup) return;

    const { ctx, width, height } = setup;

    const sigmaX = Number(document.getElementById("sigmaX")?.value);
    const sigmaY = Number(document.getElementById("sigmaY")?.value);
    const tauXY = Number(document.getElementById("tauXY")?.value);
    const angle = Number(document.getElementById("angle")?.value);

    if (![sigmaX, sigmaY, tauXY, angle].every(Number.isFinite)) return;

    const transformed = results.transformedStress;
    const sigmaXP = transformed.sigmaXPrime;
    const sigmaYP = transformed.sigmaYPrime;
    const tauP = transformed.tauXPrimeYPrime;

    drawCanvasTitle(ctx, "Rotated Stress Element", width);

    const cx = width / 2;
    const cy = height / 2 + 10;
    const half = Math.min(width, height) * 0.22;

    // Rotated square.
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-angle * Math.PI / 180);

    ctx.fillStyle = "#eff6ff";
    ctx.strokeStyle = "#1e3a8a";
    ctx.lineWidth = 2;

    ctx.fillRect(-half, -half, half * 2, half * 2);
    ctx.strokeRect(-half, -half, half * 2, half * 2);

    // Normal stress arrows.
    const normalColor = "#2563eb";

    if (sigmaXP >= 0) {
        drawArrow(ctx, half, 0, half + 48, 0, normalColor, 2);
        drawArrow(ctx, -half, 0, -half - 48, 0, normalColor, 2);
    } else {
        drawArrow(ctx, half + 48, 0, half, 0, normalColor, 2);
        drawArrow(ctx, -half - 48, 0, -half, 0, normalColor, 2);
    }

    if (sigmaYP >= 0) {
        drawArrow(ctx, 0, -half, 0, -half - 48, "#16a34a", 2);
        drawArrow(ctx, 0, half, 0, half + 48, "#16a34a", 2);
    } else {
        drawArrow(ctx, 0, -half - 48, 0, -half, "#16a34a", 2);
        drawArrow(ctx, 0, half + 48, 0, half, "#16a34a", 2);
    }

    // Shear arrows: consistent positive/negative direction on faces.
    const shearDirection = tauP >= 0 ? 1 : -1;
    const shearColor = "#dc2626";
    const offset = half * 0.55;

    drawArrow(
        ctx,
        -offset,
        -half,
        -offset + shearDirection * 35,
        -half,
        shearColor
    );

    drawArrow(
        ctx,
        offset,
        half,
        offset - shearDirection * 35,
        half,
        shearColor
    );

    drawArrow(
        ctx,
        half,
        -offset,
        half,
        -offset + shearDirection * 35,
        shearColor
    );

    drawArrow(
        ctx,
        -half,
        offset,
        -half,
        offset - shearDirection * 35,
        shearColor
    );

    ctx.restore();

    // Labels and values.
    drawText(ctx, `σx' = ${sigmaXP.toFixed(2)} MPa`,
        width / 2, height - 48, 11, "#2563eb", "center", "bold");

    drawText(ctx, `σy' = ${sigmaYP.toFixed(2)} MPa`,
        width / 2, height - 31, 11, "#16a34a", "center", "bold");

    drawText(ctx, `τx'y' = ${tauP.toFixed(2)} MPa`,
        width / 2, height - 14, 11, "#dc2626", "center", "bold");

    drawText(ctx, `θ = ${angle.toFixed(1)}°`,
        width - 12, 42, 11, "#334155", "right");
}


// ============================================================
// 5. ROSETTE GAUGE DIAGRAMS
// ============================================================

function drawRosetteDiagram(type, results) {
    const canvasId = type === "rectangular"
        ? "rectangularChart"
        : "deltaChart";

    const setup = prepareCanvas(canvasId);
    if (!setup) return;

    const { ctx, width, height } = setup;

    const isRectangular = type === "rectangular";

    const angles = isRectangular
        ? [0, 45, 90]
        : [0, 60, 120];

    const labels = isRectangular
        ? ["ε0 = 0°", "ε45 = 45°", "ε90 = 90°"]
        : ["ε0 = 0°", "ε60 = 60°", "ε120 = 120°"];

    const measured = [
        results.measuredStrains.epsilon0,
        results.measuredStrains.epsilonSecond,
        results.measuredStrains.epsilonThird
    ];

    drawCanvasTitle(
        ctx,
        isRectangular
            ? "Rectangular Strain Rosette"
            : "Delta Strain Rosette",
        width
    );

    const cx = width / 2;
    const cy = height * 0.47;
    const radius = Math.min(width, height) * 0.27;

    // Circular reference.
    ctx.save();
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.restore();

    // X and Y axes.
    drawLine(ctx, cx - radius - 25, cy, cx + radius + 25, cy, "#94a3b8");
    drawLine(ctx, cx, cy - radius - 25, cx, cy + radius + 25, "#94a3b8");

    drawText(ctx, "X", cx + radius + 31, cy, 11, "#334155", "left", "bold");
    drawText(ctx, "Y", cx, cy - radius - 32, 11, "#334155", "center", "bold");

    // Gauge directions.
    angles.forEach((angle, index) => {
        const rad = angle * Math.PI / 180;

        const dx = Math.cos(rad) * radius;
        const dy = -Math.sin(rad) * radius;

        // Opposite ends of gauge line.
        drawLine(
            ctx,
            cx - dx,
            cy - dy,
            cx + dx,
            cy + dy,
            "#2563eb",
            3
        );

        // Gauge centre marker.
        ctx.fillStyle = "#dc2626";
        ctx.beginPath();
        ctx.arc(cx + dx * 0.72, cy + dy * 0.72, 4, 0, 2 * Math.PI);
        ctx.fill();

        const labelRadius = radius + 28;
        const labelX = cx + Math.cos(rad) * labelRadius;
        const labelY = cy - Math.sin(rad) * labelRadius;

        drawText(
            ctx,
            labels[index],
            labelX,
            labelY,
            10,
            "#1e3a8a",
            "center",
            "bold"
        );
    });

    // Centre point.
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, 2 * Math.PI);
    ctx.fill();

    // Measurement legend.
    const legendY = height - 65;

    drawText(
        ctx,
        `Gauge 1: ${measured[0].toFixed(2)} με`,
        width / 2,
        legendY,
        11
    );

    drawText(
        ctx,
        `Gauge 2: ${measured[1].toFixed(2)} με`,
        width / 2,
        legendY + 17,
        11
    );

    drawText(
        ctx,
        `Gauge 3: ${measured[2].toFixed(2)} με`,
        width / 2,
        legendY + 34,
        11
    );
}


// ============================================================
// 6. MAIN STRESS VISUALIZATION UPDATE
// ============================================================

function updateStressVisualizations(results) {
    updateMohrCircle(results);
    drawRotatedStressElement(results);
}


// ============================================================
// 7. RESPONSIVE REDRAW
// ============================================================

window.addEventListener("resize", function () {
    if (window.lastStressAnalysis) {
        updateStressVisualizations(window.lastStressAnalysis);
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
});


// ============================================================
// 8. EXPORT VISUALIZATION FUNCTIONS
// ============================================================

window.updateStressVisualizations = updateStressVisualizations;
window.drawRosetteDiagram = drawRosetteDiagram;
