const canvas = document.getElementById("annotationCanvas");
const ctx = canvas.getContext("2d");

const imageInput = document.getElementById("imageInput");
const statusText = document.getElementById("status");

let image = new Image();
let annotations = [];
let currentTool = "box";
let drawing = false;
let startX = 0;
let startY = 0;
let currentBox = null;

function selectTool(tool) {
    currentTool = tool;
    statusText.textContent = "Selected tool: " + tool;
}

imageInput.addEventListener("change", function(event) {
    const file = event.target.files[0];

    if (!file) return;

    image = new Image();

    image.onload = function() {
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        annotations = [];
        drawCanvas();
        statusText.textContent = "Image loaded successfully!";
    };

    image.src = URL.createObjectURL(file);
});

function drawCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (image.src) {
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    }

    annotations.forEach(box => {
        ctx.strokeStyle = "#ff0000";
        ctx.lineWidth = 3;
        ctx.strokeRect(box.x, box.y, box.width, box.height);

        ctx.fillStyle = "#ff0000";
        ctx.font = "18px Arial";
        ctx.fillText(box.label, box.x, Math.max(18, box.y - 5));
    });

    if (currentBox) {
        ctx.strokeStyle = "#00aaff";
        ctx.lineWidth = 2;
        ctx.strokeRect(
            currentBox.x,
            currentBox.y,
            currentBox.width,
            currentBox.height
        );
    }
}

function getPosition(event) {
    const rect = canvas.getBoundingClientRect();

    return {
        x: (event.clientX - rect.left) * canvas.width / rect.width,
        y: (event.clientY - rect.top) * canvas.height / rect.height
    };
}

canvas.addEventListener("pointerdown", function(event) {
    if (!image.src || currentTool !== "box") return;

    drawing = true;

    const pos = getPosition(event);
    startX = pos.x;
    startY = pos.y;

    canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener("pointermove", function(event) {
    if (!drawing) return;

    const pos = getPosition(event);

    currentBox = {
        x: Math.min(startX, pos.x),
        y: Math.min(startY, pos.y),
        width: Math.abs(pos.x - startX),
        height: Math.abs(pos.y - startY)
    };

    drawCanvas();
});

canvas.addEventListener("pointerup", function() {
    if (!drawing) return;

    drawing = false;

    if (currentBox && currentBox.width > 3 && currentBox.height > 3) {
        const label = prompt("Enter object label:");

        if (label && label.trim()) {
            annotations.push({
                ...currentBox,
                label: label.trim()
            });
        }
    }

    currentBox = null;
    drawCanvas();
});

function exportJSON() {
    const data = {
        image: imageInput.files[0]?.name || "",
        annotations: annotations
    };

    const blob = new Blob(
        [JSON.stringify(data, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "annotations.json";
    link.click();

    URL.revokeObjectURL(url);
}

function uploadImage() {
    statusText.textContent = image.src
        ? "Image ready for annotation."
        : "Please select an image first.";
}
