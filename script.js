const upload = document.getElementById("upload");
const mode = document.getElementById("mode");
const resetBtn = document.getElementById("resetBtn");

const originalCanvas = document.getElementById("originalCanvas");
const simCanvas = document.getElementById("simCanvas");

const oCtx = originalCanvas.getContext("2d");
const sCtx = simCanvas.getContext("2d");

let originalImage = null;

// Upload Image
upload.addEventListener("change", function () {

    const file = this.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = function (e) {

        const img = new Image();

        img.onload = function () {

            originalImage = img;

            originalCanvas.width = img.width;
            originalCanvas.height = img.height;

            simCanvas.width = img.width;
            simCanvas.height = img.height;

            oCtx.drawImage(img, 0, 0);
            sCtx.drawImage(img, 0, 0);

            applySimulation();
        };

        img.src = e.target.result;
    };

    reader.readAsDataURL(file);

});

mode.addEventListener("change", applySimulation);

// Reset
resetBtn.addEventListener("click", () => {

    upload.value = "";

    mode.value = "normal";

    originalImage = null;

    oCtx.clearRect(0, 0, originalCanvas.width, originalCanvas.height);
    sCtx.clearRect(0, 0, simCanvas.width, simCanvas.height);

});
const downloadBtn = document.getElementById("downloadBtn");

function applySimulation() {

    if (!originalImage) return;

    sCtx.drawImage(originalImage, 0, 0);

    if (mode.value === "normal") return;

    const imageData = sCtx.getImageData(
        0,
        0,
        simCanvas.width,
        simCanvas.height
    );

    const pixels = imageData.data;

    for (let i = 0; i < pixels.length; i += 4) {

        let r = pixels[i];
        let g = pixels[i + 1];
        let b = pixels[i + 2];

        let newColor;

        switch (mode.value) {

            case "protanopia":
                newColor = protanopia(r, g, b);
                break;

            case "deuteranopia":
                newColor = deuteranopia(r, g, b);
                break;

            case "tritanopia":
                newColor = tritanopia(r, g, b);
                break;

            case "achromatopsia":
                newColor = achromatopsia(r, g, b);
                break;

            default:
                newColor = [r, g, b];

        }

        pixels[i] = newColor[0];
        pixels[i + 1] = newColor[1];
        pixels[i + 2] = newColor[2];

    }

    sCtx.putImageData(imageData, 0, 0);

}

// ---------------------------
// Color Blindness Filters
// ---------------------------

// Protanopia
function protanopia(r, g, b) {

    return [
        0.567 * r + 0.433 * g,
        0.558 * r + 0.442 * g,
        0.242 * g + 0.758 * b
    ];

}

// Deuteranopia
function deuteranopia(r, g, b) {

    return [
        0.625 * r + 0.375 * g,
        0.70 * r + 0.30 * g,
        0.30 * g + 0.70 * b
    ];

}

// Tritanopia
function tritanopia(r, g, b) {

    return [
        0.95 * r + 0.05 * g,
        0.433 * g + 0.567 * b,
        0.475 * g + 0.525 * b
    ];

}

// Achromatopsia
function achromatopsia(r, g, b) {

    const gray =
        0.299 * r +
        0.587 * g +
        0.114 * b;

    return [gray, gray, gray];

}
downloadBtn.addEventListener("click", () => {

    if (!originalImage) {
        alert("Please upload an image first.");
        return;
    }

    const link = document.createElement("a");

    link.download = "color-blindness-simulation.png";

    link.href = simCanvas.toDataURL("image/png");

    link.click();

});