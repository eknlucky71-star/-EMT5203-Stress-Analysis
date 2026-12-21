
/* ============================================================
   EMT 5203 - EXPERIMENTAL STRESS ANALYSIS

   MODULE 2: INTERACTIVE GRAPHICAL REPRESENTATIONS

   A. Mohr's Circle
   B. Rotated Stress Element
   C. Rectangular Strain Rosette (0°, 45°, 90°)
   D. Delta Strain Rosette (0°, 60°, 120°)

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
// 4. GENERATE MOHR'S CIRCLE DATA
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
            maintainAspectRatio: true,
            aspectRatio: 1.5,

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
                    position: "center",

                    title: {
                        display: true,
                        text: "Normal Stress σ (MPa)",
                        font: {
                            weight: "bold"
                        }
                    },

                    grid: {
                        color: "#cbd5e1",
                        lineWidth: 1
                    }

                },

                y: {

                    type: "linear",
                    position: "center",

                    title: {
                        display: true,
                        text: "Shear Stress τ (MPa)",
                        font: {
                            weight: "bold"
                        }
                    },

                    grid: {
                        color: "#cbd5e1",
                        lineWidth: 1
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

    const angle = Math.atan2(y2 - y1, x2 - x1);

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

        ctx.font = "bold 12px Arial";
        ctx.fillText(label, x2 + 5, y2 - 5);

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
    const centerY = height / 2 + 5;

    const size = Math.min(width * 0.30, 105);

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

    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);

    ctx.beginPath();

    ctx.moveTo(20, centerY);
    ctx.lineTo(width - 20, centerY);

    ctx.moveTo(centerX, 25);
    ctx.lineTo(centerX, height - 25);

    ctx.stroke();
    ctx.setLineDash([]);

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

    const rightEnd = rotatePoint(
        size + 65 * normalXDirection,
        0
    );

    drawArrow(
        ctx,
        rightFace.x,
        rightFace.y,
        rightEnd.x,
        rightEnd.y,
        normalColor,
        "σx' = " + visualizationNumber(sx)
    );

    const leftFace = rotatePoint(-size, 0);

    const leftEnd = rotatePoint(
        -size - 65 * normalXDirection,
        0
    );

    drawArrow(
        ctx,
        leftFace.x,
        leftFace.y,
        leftEnd.x,
        leftEnd.y,
        normalColor,
        ""
    );

    const topFace = rotatePoint(0, -size);

    const topEnd = rotatePoint(
        0,
        -size - 65 * normalYDirection
    );

    drawArrow(
        ctx,
        topFace.x,
        topFace.y,
        topEnd.x,
        topEnd.y,
        normalColor,
        "σy' = " + visualizationNumber(sy)
    );

    const bottomFace = rotatePoint(0, size);

    const bottomEnd = rotatePoint(
        0,
        size + 65 * normalYDirection
    );

    drawArrow(
        ctx,
        bottomFace.x,
        bottomFace.y,
        bottomEnd.x,
        bottomEnd.y,
        normalColor,
        ""
    );

    const shearDirection = tau >= 0 ? 1 : -1;

    const shearRightStart = rotatePoint(size, 0);

    const shearRightEnd = rotatePoint(
        size,
        -55 * shearDirection
    );

    drawArrow(
        ctx,
        shearRightStart.x,
        shearRightStart.y,
        shearRightEnd.x,
        shearRightEnd.y,
        shearColor,
        "τx'y' = " + visualizationNumber(tau)
    );

    const shearLeftStart = rotatePoint(-size, 0);

    const shearLeftEnd = rotatePoint(
        -size,
        55 * shearDirection
    );

    drawArrow(
        ctx,
        shearLeftStart.x,
        shearLeftStart.y,
        shearLeftEnd.x,
        shearLeftEnd.y,
        shearColor,
        ""
    );

    const shearTopStart = rotatePoint(0, -size);

    const shearTopEnd = rotatePoint(
        55 * shearDirection,
        -size
    );

    drawArrow(
        ctx,
        shearTopStart.x,
        shearTopStart.y,
        shearTopEnd.x,
        shearTopEnd.y,
        shearColor,
        ""
    );

    const shearBottomStart = rotatePoint(0, size);

    const shearBottomEnd = rotatePoint(
        -55 * shearDirection,
        size
    );

    drawArrow(
        ctx,
        shearBottomStart.x,
        shearBottomStart.y,
        shearBottomEnd.x,
        shearBottomEnd.y,
        shearColor,
        ""
    );

    ctx.strokeStyle = "#16a34a";
    ctx.lineWidth = 2;

    ctx.beginPath();

    ctx.arc(
        centerX,
        centerY,
        38,
        -theta,
        0,
        false
    );

    ctx.stroke();

    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "ROTATED STRESS ELEMENT",
        centerX,
        22
    );

    ctx.font = "12px Arial";
    ctx.fillStyle = "#64748b";

    ctx.fillText(
        "Rotation angle θ = " + results.input.angle + "°",
        centerX,
        height - 12
    );

    ctx.textAlign = "left";

    ctx.fillStyle = normalColor;
    ctx.fillRect(15, 38, 12, 12);

    ctx.fillStyle = "#334155";
    ctx.fillText("Normal stress", 33, 49);

    ctx.fillStyle = shearColor;
    ctx.fillRect(150, 38, 12, 12);

    ctx.fillStyle = "#334155";
    ctx.fillText("Shear stress", 168, 49);

}


// ============================================================
// 8. GENERAL STRAIN ROSETTE DIAGRAM FUNCTION
// ============================================================

function drawRosetteDiagram(canvasId, angles, title, gaugeNames) {

    const canvas = document.getElementById(canvasId);

    if (!canvas) {
        console.error("Rosette canvas not found:", canvasId);
        return;
    }

    const rect = canvas.getBoundingClientRect();

    const width = Math.max(rect.width, 320);
    const height = 370;

    const pixelRatio = window.devicePixelRatio || 1;

    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;

    canvas.style.width = "100%";
    canvas.style.height = height + "px";

    const ctx = canvas.getContext("2d");

    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    ctx.clearRect(0, 0, width, height);

    // Background

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = 190;

    const radius = Math.min(width * 0.29, 115);

    // Diagram title

    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 15px Arial";
    ctx.textAlign = "center";

    ctx.fillText(title, centerX, 25);

    // Reference coordinate axes

    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);

    ctx.beginPath();

    ctx.moveTo(centerX - radius - 35, centerY);
    ctx.lineTo(centerX + radius + 35, centerY);

    ctx.moveTo(centerX, centerY - radius - 35);
    ctx.lineTo(centerX, centerY + radius + 35);

    ctx.stroke();

    ctx.setLineDash([]);

    ctx.fillStyle = "#475569";
    ctx.font = "bold 12px Arial";

    ctx.fillText("X", centerX + radius + 43, centerY + 4);

    ctx.fillText("Y", centerX + 5, centerY - radius - 40);

    // Circular reference

    ctx.beginPath();

    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);

    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Draw each strain gauge

    angles.forEach(function(angle, index) {

        const radians = angle * Math.PI / 180;

        const x1 = centerX - radius * Math.cos(radians);
        const y1 = centerY + radius * Math.sin(radians);

        const x2 = centerX + radius * Math.cos(radians);
        const y2 = centerY - radius * Math.sin(radians);

        // Gauge direction line

        ctx.beginPath();

        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);

        ctx.strokeStyle = "#2563eb";
        ctx.lineWidth = 7;
        ctx.lineCap = "round";

        ctx.stroke();

        // Gauge end markers

        [ {x:x1, y:y1}, {x:x2, y:y2} ].forEach(function(point) {

            ctx.beginPath();

            ctx.arc(point.x, point.y, 5, 0, 2 * Math.PI);

            ctx.fillStyle = "#1d4ed8";
            ctx.fill();

        });

        // Gauge label position

        const labelRadius = radius + 32;

        const labelX = centerX + labelRadius * Math.cos(radians);

        const labelY = centerY - labelRadius * Math.sin(radians);

        ctx.fillStyle = "#1e40af";
        ctx.font = "bold 13px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            gaugeNames[index] + " (" + angle + "°)",
            labelX,
            labelY
        );

    });

    // Centre point

    ctx.beginPath();

    ctx.arc(centerX, centerY, 5, 0, 2 * Math.PI);

    ctx.fillStyle = "#dc2626";
    ctx.fill();

    // Angle markings

    ctx.fillStyle = "#64748b";
    ctx.font = "12px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "Gauge orientation measured anticlockwise from +X",
        centerX,
        height - 20
    );

    // Legend

    ctx.fillStyle = "#2563eb";
    ctx.fillRect(centerX - 95, height - 48, 15, 8);

    ctx.fillStyle = "#334155";
    ctx.fillText(
        "Strain gauge direction",
        centerX + 25,
        height - 40
    );

}


// ============================================================
// 9. RECTANGULAR STRAIN ROSETTE DIAGRAM
// ============================================================

function drawRectangularRosette() {

    drawRosetteDiagram(

        "rectangularChart",

        [0, 45, 90],

        "RECTANGULAR STRAIN ROSETTE",

        ["Gauge A", "Gauge B", "Gauge C"]

    );

}


// ============================================================
// 10. DELTA STRAIN ROSETTE DIAGRAM
// ============================================================

function drawDeltaRosette() {

    drawRosetteDiagram(

        "deltaChart",

        [0, 60, 120],

        "DELTA STRAIN ROSETTE",

        ["Gauge A", "Gauge B", "Gauge C"]

    );

}


// ============================================================
// 11. INITIALIZATION
// ============================================================

document.addEventListener("DOMContentLoaded", function () {

    console.log(
        "EMT 5203 Visualization Module Loaded Successfully."
    );

    // Draw rectangular rosette diagram.

    drawRectangularRosette();

    // Draw delta rosette diagram.

    drawDeltaRosette();

});


// ============================================================
// 12. REDRAW DIAGRAMS WHEN WINDOW SIZE CHANGES
// ============================================================

window.addEventListener("resize", function() {

    drawRectangularRosette();

    drawDeltaRosette();

});

