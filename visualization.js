/* ============================================================
   EMT 5203 - EXPERIMENTAL STRESS ANALYSIS

   MODULE 2: INTERACTIVE GRAPHICAL REPRESENTATIONS

   A. Mohr's Circle
   B. Rotated Stress Element
   C. Rectangular Strain Rosette (0°, 45°, 90°) — Ray + Normal
   D. Delta Strain Rosette (0°, 60°, 120°) — Ray + Normal

   Uses Chart.js for Mohr's Circle.
   Uses HTML Canvas for engineering diagrams.
============================================================ */

"use strict";


// ============================================================
// 1. GLOBAL CHART REFERENCES
// ============================================================

let mohrChartInstance = null;


// ============================================================
// 2. NUMBER FORMATTING
// ============================================================

function visualizationNumber(value) {
    return Number(value).toFixed(2);
}


// ============================================================
// 3. UPDATE ALL STRESS VISUALIZATIONS
// ============================================================

function updateStressVisualizations(results) {

    if (!results) {
        console.error("No stress results supplied to visualization module.");
        return;
    }

    try {

        updateMohrCircle(results);
        drawRotatedStressElement(results);

    } catch (error) {

        console.error("Visualization error:", error);

    }

}


// ============================================================
// 4. GENERATE MOHR'S CIRCLE DATA & EQUAL-SCALE BOUNDS
// ============================================================

function generateMohrCircleData(results) {

    const sx = results.input.sigmaX;
    const sy = results.input.sigmaY;
    const tau = results.input.tauXY;

    const center = results.averageStress;
    const radius = results.mohrRadius;

    const circlePoints = [];

    for (let i = 0; i <= 360; i++) {

        const angle = i * Math.PI / 180;

        circlePoints.push({
            x: center + radius * Math.cos(angle),
            y: radius * Math.sin(angle)
        });

    }

    return {

        circlePoints,

        centerPoint: {
            x: center,
            y: 0
        },

        originalX: {
            x: sx,
            y: tau
        },

        originalY: {
            x: sy,
            y: -tau
        },

        transformedPoint: {
            x: results.transformedStress.sigmaXPrime,
            y: results.transformedStress.tauXPrimeYPrime
        },

        principal1: {
            x: results.principalStresses.sigma1,
            y: 0
        },

        principal2: {
            x: results.principalStresses.sigma2,
            y: 0
        },

        maximumShearPositive: {
            x: center,
            y: radius
        },

        maximumShearNegative: {
            x: center,
            y: -radius
        }

    };

}

function getMohrBounds(results, paddingRatio = 0.22) {

    const center = Number(results.averageStress) || 0;
    const radius = Math.max(Number(results.mohrRadius) || 0, 1);

    const sigma1 = Number(results.principalStresses.sigma1);
    const sigma2 = Number(results.principalStresses.sigma2);
    const sx = Number(results.input.sigmaX);
    const sy = Number(results.input.sigmaY);
    const tau = Number(results.input.tauXY);

    const minX = Math.min(center - radius, sigma2, sx, sy);
    const maxX = Math.max(center + radius, sigma1, sx, sy);
    const maxY = Math.max(radius, Math.abs(tau));

    const halfSpan = Math.max(
        center - minX,
        maxX - center,
        maxY,
        radius
    ) * (1 + paddingRatio);

    return {
        min: center - halfSpan,
        max: center + halfSpan,
        yMin: -halfSpan,
        yMax: halfSpan
    };

}


// ============================================================
// 5. DRAW INTERACTIVE MOHR'S CIRCLE
// ============================================================

function updateMohrCircle(results) {

    const canvas = document.getElementById("mohrChart");

    if (!canvas) {
        throw new Error("Mohr's circle canvas not found.");
    }

    if (typeof Chart === "undefined") {
        throw new Error("Chart.js has not loaded.");
    }

    const data = generateMohrCircleData(results);
    const bounds = getMohrBounds(results);

    if (canvas.parentElement) {
        canvas.parentElement.style.aspectRatio = "1 / 1";
        canvas.parentElement.style.maxWidth = "640px";
        canvas.parentElement.style.margin = "0 auto";
    }

    if (mohrChartInstance) {

        mohrChartInstance.destroy();
        mohrChartInstance = null;

    }

    const datasets = [

        {
            label: "Mohr's Circle",
            data: data.circlePoints,
            type: "line",
            borderColor: "#2563eb",
            borderWidth: 2.5,
            pointRadius: 0,
            fill: false,
            tension: 0
        },

        {
            label: "Original X Face",
            data: [data.originalX],
            backgroundColor: "#dc2626",
            borderColor: "#dc2626",
            pointRadius: 6,
            pointHoverRadius: 9,
            showLine: false
        },

        {
            label: "Original Y Face",
            data: [data.originalY],
            backgroundColor: "#ea580c",
            borderColor: "#ea580c",
            pointRadius: 6,
            pointHoverRadius: 9,
            showLine: false
        },

        {
            label: "Transformed Stress Point",
            data: [data.transformedPoint],
            backgroundColor: "#9333ea",
            borderColor: "#9333ea",
            pointRadius: 7,
            pointHoverRadius: 10,
            showLine: false
        },

        {
            label: "Maximum Principal Stress",
            data: [data.principal1],
            backgroundColor: "#16a34a",
            pointRadius: 7,
            pointHoverRadius: 10,
            showLine: false
        },

        {
            label: "Minimum Principal Stress",
            data: [data.principal2],
            backgroundColor: "#16a34a",
            pointRadius: 7,
            pointHoverRadius: 10,
            showLine: false
        },

        {
            label: "Maximum In-Plane Shear (+)",
            data: [data.maximumShearPositive],
            backgroundColor: "#0891b2",
            pointRadius: 6,
            showLine: false
        },

        {
            label: "Maximum In-Plane Shear (-)",
            data: [data.maximumShearNegative],
            backgroundColor: "#0891b2",
            pointRadius: 6,
            showLine: false
        },

        {
            label: "Circle Centre",
            data: [data.centerPoint],
            backgroundColor: "#111827",
            pointRadius: 5,
            showLine: false
        }

    ];

    mohrChartInstance = new Chart(canvas, {

        type: "scatter",

        data: {
            datasets: datasets
        },

        options: {

            responsive: true,
            maintainAspectRatio: false,

            interaction: {
                mode: "nearest",
                intersect: true
            },

            plugins: {

                title: {
                    display: true,
                    text: "Mohr's Circle - Two Dimensional Stress Analysis",
                    font: {
                        size: 15,
                        weight: "bold"
                    },
                    padding: {
                        bottom: 14
                    }
                },

                legend: {
                    display: true,
                    position: "bottom",
                    labels: {
                        usePointStyle: true,
                        padding: 12
                    }
                },

                tooltip: {

                    callbacks: {

                        label: function(context) {

                            const point = context.raw;

                            return context.dataset.label +
                                ": (σ = " +
                                visualizationNumber(point.x) +
                                ", τ = " +
                                visualizationNumber(point.y) +
                                ") MPa";

                        }

                    }

                }

            },

            scales: {

                x: {

                    type: "linear",
                    position: "bottom",
                    min: bounds.min,
                    max: bounds.max,

                    title: {
                        display: true,
                        text: "Normal Stress σ (MPa)",
                        font: {
                            weight: "bold"
                        },
                        padding: {
                            top: 8
                        }
                    },

                    grid: {
                        color: function(context) {
                            return context.tick && context.tick.value === 0 ? "#475569" : "#e2e8f0";
                        },
                        lineWidth: function(context) {
                            return context.tick && context.tick.value === 0 ? 1.5 : 1;
                        }
                    }

                },

                y: {

                    type: "linear",
                    position: "left",
                    min: bounds.yMin,
                    max: bounds.yMax,

                    title: {
                        display: true,
                        text: "Shear Stress τ (MPa)",
                        font: {
                            weight: "bold"
                        },
                        padding: {
                            bottom: 8
                        }
                    },

                    grid: {
                        color: function(context) {
                            return context.tick && context.tick.value === 0 ? "#475569" : "#e2e8f0";
                        },
                        lineWidth: function(context) {
                            return context.tick && context.tick.value === 0 ? 1.5 : 1;
                        }
                    }

                }

            }

        }

    });

}


// ============================================================
// 6. DRAW ARROWS ON HTML CANVAS
// ============================================================

function drawArrow(ctx, x1, y1, x2, y2, color, label) {

    const headLength = 9;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const angle = Math.atan2(dy, dx);

    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.5;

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

    if (label) {

        const offset = 10;
        const lx = x2 + Math.cos(angle) * offset;
        const ly = y2 + Math.sin(angle) * offset;

        ctx.save();
        ctx.font = "bold 12px Arial";
        ctx.textAlign = Math.cos(angle) < -0.25 ? "right" : (Math.cos(angle) > 0.25 ? "left" : "center");
        ctx.textBaseline = Math.sin(angle) < -0.25 ? "bottom" : (Math.sin(angle) > 0.25 ? "top" : "middle");
        ctx.fillText(label, lx, ly);
        ctx.restore();

    }

}


// ============================================================
// 7. DRAW ROTATED STRESS ELEMENT
// ============================================================

function drawRotatedStressElement(results) {

    const canvas = document.getElementById("stressElementChart");

    if (!canvas) {
        throw new Error("Stress element canvas not found.");
    }

    const rect = canvas.getBoundingClientRect();

    const width = Math.max(rect.width, 320);
    const height = 420;

    const pixelRatio = window.devicePixelRatio || 1;

    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;
    canvas.style.height = height + "px";

    const ctx = canvas.getContext("2d");

    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = height / 2 + 12;

    const size = Math.min(width * 0.24, 86);
    const theta = results.input.angle * Math.PI / 180;

    const sx = results.transformedStress.sigmaXPrime;
    const sy = results.transformedStress.sigmaYPrime;
    const tau = results.transformedStress.tauXPrimeYPrime;

    function rotatePoint(x, y) {

        return {
            x: centerX + x * Math.cos(theta) - y * Math.sin(theta),
            y: centerY - (x * Math.sin(theta) + y * Math.cos(theta))
        };

    }

    // Reference axes
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);

    ctx.beginPath();
    ctx.moveTo(24, centerY);
    ctx.lineTo(width - 24, centerY);
    ctx.moveTo(centerX, 64);
    ctx.lineTo(centerX, height - 30);
    ctx.stroke();
    ctx.setLineDash([]);

    // Rotated square element
    const corners = [
        rotatePoint(-size, -size),
        rotatePoint(size, -size),
        rotatePoint(size, size),
        rotatePoint(-size, size)
    ];

    ctx.beginPath();
    ctx.moveTo(corners[0].x, corners[0].y);
    for (let i = 1; i < corners.length; i++) {
        ctx.lineTo(corners[i].x, corners[i].y);
    }
    ctx.closePath();

    ctx.fillStyle = "rgba(37, 99, 235, 0.08)";
    ctx.fill();
    ctx.strokeStyle = "#1e3a8a";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(centerX, centerY, 3, 0, 2 * Math.PI);
    ctx.fillStyle = "#1e3a8a";
    ctx.fill();

    const normalXDirection = sx >= 0 ? 1 : -1;
    const normalYDirection = sy >= 0 ? 1 : -1;
    const normalColor = "#dc2626";
    const shearColor = "#0891b2";

    const rightFace = rotatePoint(size, 0);
    const rightEnd = rotatePoint(size + 58 * normalXDirection, 0);
    drawArrow(ctx, rightFace.x, rightFace.y, rightEnd.x, rightEnd.y, normalColor, "σx' = " + visualizationNumber(sx));

    const leftFace = rotatePoint(-size, 0);
    const leftEnd = rotatePoint(-size - 58 * normalXDirection, 0);
    drawArrow(ctx, leftFace.x, leftFace.y, leftEnd.x, leftEnd.y, normalColor, "");

    const topFace = rotatePoint(0, -size);
    const topEnd = rotatePoint(0, -size - 58 * normalYDirection);
    drawArrow(ctx, topFace.x, topFace.y, topEnd.x, topEnd.y, normalColor, "σy' = " + visualizationNumber(sy));

    const bottomFace = rotatePoint(0, size);
    const bottomEnd = rotatePoint(0, size + 58 * normalYDirection);
    drawArrow(ctx, bottomFace.x, bottomFace.y, bottomEnd.x, bottomEnd.y, normalColor, "");

    const shearDirection = tau >= 0 ? 1 : -1;

    const shearRightStart = rotatePoint(size, 0);
    const shearRightEnd = rotatePoint(size, -48 * shearDirection);
    drawArrow(ctx, shearRightStart.x, shearRightStart.y, shearRightEnd.x, shearRightEnd.y, shearColor, "τx'y' = " + visualizationNumber(tau));

    const shearLeftStart = rotatePoint(-size, 0);
    const shearLeftEnd = rotatePoint(-size, 48 * shearDirection);
    drawArrow(ctx, shearLeftStart.x, shearLeftStart.y, shearLeftEnd.x, shearLeftEnd.y, shearColor, "");

    const shearTopStart = rotatePoint(0, -size);
    const shearTopEnd = rotatePoint(48 * shearDirection, -size);
    drawArrow(ctx, shearTopStart.x, shearTopStart.y, shearTopEnd.x, shearTopEnd.y, shearColor, "");

    const shearBottomStart = rotatePoint(0, size);
    const shearBottomEnd = rotatePoint(-48 * shearDirection, size);
    drawArrow(ctx, shearBottomStart.x, shearBottomStart.y, shearBottomEnd.x, shearBottomEnd.y, shearColor, "");

    // Rotation angle arc
    ctx.strokeStyle = "#16a34a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 34, -theta, 0, false);
    ctx.stroke();

    // Title and footer
    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";
    ctx.fillText("ROTATED STRESS ELEMENT", centerX, 22);

    ctx.font = "12px Arial";
    ctx.fillStyle = "#64748b";
    ctx.fillText("Rotation angle θ = " + results.input.angle + "°", centerX, height - 12);

    // Legend
    ctx.textAlign = "left";
    ctx.font = "12px Arial";
    ctx.fillStyle = normalColor;
    ctx.fillRect(15, 38, 12, 12);
    ctx.fillStyle = "#334155";
    ctx.fillText("Normal stress", 33, 49);

    ctx.fillStyle = shearColor;
    ctx.fillRect(140, 38, 12, 12);
    ctx.fillStyle = "#334155";
    ctx.fillText("Shear stress", 158, 49);

}


// ============================================================
// 8. RAY-STYLE STRAIN ROSETTE DIAGRAM (TRUE 3 RAYS)
// ============================================================

function drawRosetteDiagram(canvasId, angles, title, gaugeNames) {

    const canvas = document.getElementById(canvasId);

    if (!canvas) {
        console.error("Rosette canvas not found:", canvasId);
        return;
    }

    const rect = canvas.getBoundingClientRect();

    const width = Math.max(rect.width, 320);
    const height = 380;

    const pixelRatio = window.devicePixelRatio || 1;

    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;
    canvas.style.width = "100%";
    canvas.style.height = height + "px";

    const ctx = canvas.getContext("2d");

    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = 195;
    const radius = Math.min(width * 0.25, 102);

    // Diagram title
    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";
    ctx.fillText(title, centerX, 24);

    // Reference coordinate axes
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);

    ctx.beginPath();
    ctx.moveTo(centerX - radius - 30, centerY);
    ctx.lineTo(centerX + radius + 30, centerY);
    ctx.moveTo(centerX, centerY - radius - 30);
    ctx.lineTo(centerX, centerY + radius + 30);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "#475569";
    ctx.font = "bold 12px Arial";
    ctx.fillText("X", centerX + radius + 40, centerY + 4);
    ctx.fillText("Y", centerX, centerY - radius - 38);

    // Circular reference
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Strain gauges (rays from origin + faint symmetry dashed line)
    angles.forEach(function(angle, index) {

        const radians = angle * Math.PI / 180;

        const xBack = centerX - radius * 0.65 * Math.cos(radians);
        const yBack = centerY + radius * 0.65 * Math.sin(radians);
        const x2 = centerX + radius * Math.cos(radians);
        const y2 = centerY - radius * Math.sin(radians);

        // Faint symmetry extension
        ctx.beginPath();
        ctx.moveTo(xBack, yBack);
        ctx.lineTo(centerX, centerY);
        ctx.strokeStyle = "#bfdbfe";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Primary gauge ray
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = "#2563eb";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.stroke();

        // End marker
        ctx.beginPath();
        ctx.arc(x2, y2, 5, 0, 2 * Math.PI);
        ctx.fillStyle = "#1d4ed8";
        ctx.fill();

        // Label (offset to clear Y-axis marker at 90°)
        const labelRadius = angle === 90 ? radius + 54 : radius + 34;
        const labelX = centerX + labelRadius * Math.cos(radians);
        const labelY = centerY - labelRadius * Math.sin(radians);

        ctx.fillStyle = "#1e40af";
        ctx.font = "bold 12px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(gaugeNames[index] + " (" + angle + "°)", labelX, labelY);

    });

    // Center point
    ctx.beginPath();
    ctx.arc(centerX, centerY, 5, 0, 2 * Math.PI);
    ctx.fillStyle = "#dc2626";
    ctx.fill();

    // Centered legend
    const legendText = "Strain gauge direction";
    ctx.font = "12px Arial";
    ctx.textBaseline = "alphabetic";
    const textWidth = ctx.measureText(legendText).width;
    const swatchWidth = 16;
    const gap = 8;
    const totalLegendWidth = swatchWidth + gap + textWidth;
    const legendStartX = centerX - totalLegendWidth / 2;
    const legendY = height - 42;

    ctx.textAlign = "left";
    ctx.fillStyle = "#2563eb";
    ctx.fillRect(legendStartX, legendY - 7, swatchWidth, 8);
    ctx.fillStyle = "#334155";
    ctx.fillText(legendText, legendStartX + swatchWidth + gap, legendY);

    // Orientation note
    ctx.fillStyle = "#64748b";
    ctx.textAlign = "center";
    ctx.fillText("Gauge orientation measured anticlockwise from +X", centerX, height - 16);

}


// ============================================================
// 9. NORMAL FOIL-STYLE ROSETTE SCHEMATIC
// ============================================================

function drawNormalRosetteSchematic(canvasId, type) {

    const canvas = document.getElementById(canvasId);

    if (!canvas) {
        return;
    }

    const rect = canvas.getBoundingClientRect();
    const width = Math.max(rect.width, 320);
    const height = 380;
    const dpr = window.devicePixelRatio || 1;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = "100%";
    canvas.style.height = height + "px";

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = 195;
    const isDelta = type === "delta";
    const angles = isDelta ? [0, 60, 120] : [0, 45, 90];
    const len = Math.min(width * 0.24, 92);

    ctx.textAlign = "center";
    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 14px Arial";
    ctx.fillText(
        isDelta ? "NORMAL DELTA ROSETTE (0°, 60°, 120°)" : "NORMAL RECTANGULAR ROSETTE (0°, 45°, 90°)",
        cx,
        24
    );

    // Backing disc
    ctx.beginPath();
    ctx.arc(cx, cy, len + 20, 0, Math.PI * 2);
    ctx.fillStyle = "#f8fafc";
    ctx.fill();
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Equilateral triangle guide for Delta rosette
    if (isDelta) {
        const pts = angles.map(function(deg) {
            const rad = deg * Math.PI / 180;
            return { x: cx + len * Math.cos(rad), y: cy - len * Math.sin(rad) };
        });

        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        ctx.lineTo(pts[1].x, pts[1].y);
        ctx.lineTo(pts[2].x, pts[2].y);
        ctx.closePath();
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
    }

    // Foil-style gauge strips
    angles.forEach(function(deg, idx) {

        const rad = deg * Math.PI / 180;
        const ux = Math.cos(rad);
        const uy = -Math.sin(rad);
        const px = -uy;
        const py = ux;

        const start = 16;
        const end = len;
        const halfW = 8;

        ctx.beginPath();
        ctx.moveTo(cx + ux * start + px * halfW, cy + uy * start + py * halfW);
        ctx.lineTo(cx + ux * end + px * halfW, cy + uy * end + py * halfW);
        ctx.lineTo(cx + ux * end - px * halfW, cy + uy * end - py * halfW);
        ctx.lineTo(cx + ux * start - px * halfW, cy + uy * start - py * halfW);
        ctx.closePath();
        ctx.fillStyle = "#dbeafe";
        ctx.fill();
        ctx.strokeStyle = "#1d4ed8";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Centerline grid inside foil strip
        ctx.beginPath();
        ctx.moveTo(cx + ux * start, cy + uy * start);
        ctx.lineTo(cx + ux * end, cy + uy * end);
        ctx.strokeStyle = "#2563eb";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Label
        const lx = cx + ux * (len + 36);
        const ly = cy + uy * (len + 36);
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 12px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String.fromCharCode(65 + idx) + " (" + deg + "°)", lx, ly);

    });

    // Common hub
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#dc2626";
    ctx.fill();

    // Footer caption
    ctx.fillStyle = "#64748b";
    ctx.font = "12px Arial";
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "center";
    ctx.fillText("Physical 3-gauge foil layout sharing common origin", cx, height - 16);

}


// ============================================================
// 10. RECTANGULAR STRAIN ROSETTE DIAGRAMS (BOTH)
// ============================================================

function drawRectangularRosette() {

    drawRosetteDiagram(
        "rectangularChart",
        [0, 45, 90],
        "RECTANGULAR ROSETTE AXES (0°, 45°, 90°)",
        ["Gauge A", "Gauge B", "Gauge C"]
    );

    drawNormalRosetteSchematic("rectangularNormalChart", "rectangular");

}


// ============================================================
// 11. DELTA STRAIN ROSETTE DIAGRAMS (BOTH)
// ============================================================

function drawDeltaRosette() {

    drawRosetteDiagram(
        "deltaChart",
        [0, 60, 120],
        "DELTA ROSETTE AXES (0°, 60°, 120°)",
        ["Gauge A", "Gauge B", "Gauge C"]
    );

    drawNormalRosetteSchematic("deltaNormalChart", "delta");

}


// ============================================================
// 12. INITIALIZATION
// ============================================================

document.addEventListener("DOMContentLoaded", function () {

    console.log("EMT 5203 Visualization Module Loaded Successfully.");
    drawRectangularRosette();
    drawDeltaRosette();

});


// ============================================================
// 13. REDRAW DIAGRAMS WHEN WINDOW SIZE CHANGES
// ============================================================

window.addEventListener("resize", function() {

    drawRectangularRosette();
    drawDeltaRosette();

    if (mohrChartInstance) {
        mohrChartInstance.resize();
    }

});
