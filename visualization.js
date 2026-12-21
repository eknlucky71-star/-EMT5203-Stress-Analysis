
function updateMohrCircle(results) {
    const setup = prepareCanvas("mohrChart");
    if (!setup) return;

    const { ctx, width, height } = setup;

    const sigmaX = Number(document.getElementById("sigmaX")?.value);
    const sigmaY = Number(document.getElementById("sigmaY")?.value);
    const tauXY = Number(document.getElementById("tauXY")?.value);

    if (![sigmaX, sigmaY, tauXY].every(Number.isFinite)) return;

    // --------------------------------------------------------
    // 1. Calculate Mohr's circle parameters
    // --------------------------------------------------------

    const centre = (sigmaX + sigmaY) / 2;
    const radius = Math.hypot((sigmaX - sigmaY) / 2, tauXY);

    const sigma1 = results.principalStresses.sigma1;
    const sigma2 = results.principalStresses.sigma2;

    // --------------------------------------------------------
    // 2. Maximise circle size within the canvas
    // --------------------------------------------------------

    const marginX = 85;
    const marginY = 75;

    const availableWidth = width - 2 * marginX;
    const availableHeight = height - 2 * marginY;

    // Reserve space around the circle for labels.
    const paddingFactor = 1.30;

    let scale;

    if (radius > 0) {
        scale = Math.min(
            availableWidth / (2 * radius * paddingFactor),
            availableHeight / (2 * radius * paddingFactor)
        );
    } else {
        scale = Math.min(availableWidth, availableHeight) / 100;
    }

    // Position the circle in the centre of the canvas.
    const originX = width / 2 - centre * scale;
    const originY = height / 2;

    const px = value => originX + value * scale;
    const py = value => originY - value * scale;

    const circleX = px(centre);
    const circleY = py(0);
    const circleRadius = radius * scale;

    // --------------------------------------------------------
    // 3. Title
    // --------------------------------------------------------

    drawCanvasTitle(ctx, "Mohr's Circle", width);

    // --------------------------------------------------------
    // 4. Coordinate axes
    // --------------------------------------------------------

    // Horizontal shear-stress axis.
    drawLine(
        ctx,
        marginX,
        originY,
        width - marginX,
        originY,
        "#64748b",
        1.5
    );

    // Vertical zero-normal-stress axis, if visible.
    const zeroAxisX = px(0);

    if (zeroAxisX >= marginX && zeroAxisX <= width - marginX) {
        drawLine(
            ctx,
            zeroAxisX,
            marginY,
            zeroAxisX,
            height - marginY,
            "#64748b",
            1.5
        );
    }

    drawText(
        ctx,
        "Normal stress σ (MPa)",
        width / 2,
        height - 22,
        13,
        "#243247",
        "center",
        "bold"
    );

    drawText(
        ctx,
        "Shear stress τ (MPa)",
        marginX + 10,
        43,
        12,
        "#243247",
        "left",
        "bold"
    );

    // --------------------------------------------------------
    // 5. Draw enlarged Mohr's circle
    // --------------------------------------------------------

    ctx.save();

    ctx.beginPath();
    ctx.arc(
        circleX,
        circleY,
        circleRadius,
        0,
        2 * Math.PI
    );

    ctx.strokeStyle = "#2563eb";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Lightly shade the circle.
    ctx.fillStyle = "rgba(37, 99, 235, 0.07)";
    ctx.fill();

    ctx.restore();

    // --------------------------------------------------------
    // 6. Circle centre
    // --------------------------------------------------------

    ctx.fillStyle = "#0f172a";

    ctx.beginPath();
    ctx.arc(circleX, circleY, 6, 0, 2 * Math.PI);
    ctx.fill();

    drawText(
        ctx,
        `C = ${centre.toFixed(2)} MPa`,
        circleX,
        circleY + 25,
        12,
        "#0f172a",
        "center",
        "bold"
    );

    // --------------------------------------------------------
    // 7. Original stress points X and Y
    // --------------------------------------------------------

    const points = [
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

    points.forEach(point => {
        const x = px(point.x);
        const y = py(point.y);

        ctx.fillStyle = point.color;

        ctx.beginPath();
        ctx.arc(x, y, 7, 0, 2 * Math.PI);
        ctx.fill();

        drawText(
            ctx,
            `${point.label} (${point.x.toFixed(1)}, ${point.y.toFixed(1)})`,
            x,
            y - 18,
            12,
            point.color,
            "center",
            "bold"
        );
    });

    // --------------------------------------------------------
    // 8. Principal stress points
    // --------------------------------------------------------

    [
        { value: sigma1, label: "σ1", color: "#7c3aed" },
        { value: sigma2, label: "σ2", color: "#7c3aed" }
    ].forEach(point => {
        const x = px(point.value);
        const y = py(0);

        ctx.fillStyle = point.color;

        ctx.beginPath();
        ctx.arc(x, y, 7, 0, 2 * Math.PI);
        ctx.fill();

        drawText(
            ctx,
            `${point.label} = ${point.value.toFixed(2)}`,
            x,
            y - 25,
            12,
            point.color,
            "center",
            "bold"
        );
    });

    // --------------------------------------------------------
    // 9. Maximum shear stress points
    // --------------------------------------------------------

    [radius, -radius].forEach(value => {
        const x = px(centre);
        const y = py(value);

        ctx.fillStyle = "#ea580c";

        ctx.beginPath();
        ctx.arc(x, y, 6, 0, 2 * Math.PI);
        ctx.fill();
    });

    // --------------------------------------------------------
    // 10. Radius information
    // --------------------------------------------------------

    drawText(
        ctx,
        `Radius R = ${radius.toFixed(2)} MPa`,
        width - marginX,
        43,
        13,
        "#2563eb",
        "right",
        "bold"
    );
}
