
/* ==========================================
   CYBERLAB MATRIX BACKGROUND
========================================== */

const matrixCanvas = document.createElement("canvas");
const matrixContext = matrixCanvas.getContext("2d");

matrixCanvas.id = "matrix-background";

matrixCanvas.style.position = "fixed";
matrixCanvas.style.top = "0";
matrixCanvas.style.left = "0";
matrixCanvas.style.width = "100%";
matrixCanvas.style.height = "100%";
matrixCanvas.style.zIndex = "-1";
matrixCanvas.style.pointerEvents = "none";

document.body.prepend(matrixCanvas);

const matrixCharacters = "0123456789ABCDEF";
const matrixFontSize = 16;

let matrixColumns = 0;
let matrixDrops = [];

function resizeMatrix() {
    matrixCanvas.width = window.innerWidth;
    matrixCanvas.height = window.innerHeight;

    matrixColumns = Math.floor(
        matrixCanvas.width / matrixFontSize
    );

    matrixDrops = Array(matrixColumns).fill(1);
}

function drawMatrix() {
    matrixContext.fillStyle = "rgba(3, 6, 5, 0.12)";
    matrixContext.fillRect(
        0, 0,
        matrixCanvas.width,
        matrixCanvas.height
    );

    matrixContext.fillStyle = "#00ff88";
    matrixContext.font = matrixFontSize + "px monospace";

    for (let i = 0; i < matrixDrops.length; i++) {

        const character = matrixCharacters[
            Math.floor(Math.random() * matrixCharacters.length)
        ];

        matrixContext.fillText(
            character,
            i * matrixFontSize,
            matrixDrops[i] * matrixFontSize
        );

        if (
            matrixDrops[i] * matrixFontSize > matrixCanvas.height &&
            Math.random() > 0.975
        ) {
            matrixDrops[i] = 0;
        }

        matrixDrops[i]++;
    }
}

resizeMatrix();

window.addEventListener("resize", resizeMatrix);

setInterval(drawMatrix, 50);


/* ==========================================
   Q-SHIELD ELEMENTS
========================================== */

const questionsInput = document.getElementById("questions");
const fileInput = document.getElementById("fileInput");
const analyzeBtn = document.getElementById("analyzeBtn");
const resultsContainer = document.getElementById("resultsContainer");


/* ==========================================
   LOAD TXT OR CSV FILES
========================================== */

fileInput.addEventListener("change", async function () {

    const file = fileInput.files[0];

    if (!file) return;

    const content = await file.text();

    questionsInput.value = content;

    alert("File loaded successfully!");
});


/* ==========================================
   GET INDIVIDUAL QUESTIONS
========================================== */

function getQuestions() {

    return questionsInput.value
        .split(/\r?\n/)
        .map(q => q.trim())
        .filter(q => q.length > 0);

}


/* ==========================================
   DISPLAY AI RESULTS
========================================== */

function displayResults(results) {

    resultsContainer.innerHTML = "";

    results.forEach((item, index) => {

        const card = document.createElement("div");
        card.className = "question-card";

        const heading = document.createElement("h3");
        heading.textContent = "QUESTION " + (index + 1);

        const question = document.createElement("p");
        question.textContent = item.question;

        const category = document.createElement("span");
        category.textContent = item.category;
        category.className = "category " + item.category.toLowerCase();

        const reason = document.createElement("p");
        reason.textContent = "Reason: " + item.reason;
        reason.className = "reason";

        card.append(heading, question, category, reason);

        resultsContainer.appendChild(card);

    });

}


/* ==========================================
   SEND QUESTIONS TO AI BACKEND
========================================== */

analyzeBtn.addEventListener("click", async function () {

    const questions = getQuestions();

    if (questions.length === 0) {

        alert("Please enter some questions first!");

        return;

    }

    if (questions.length > 100) {

        alert("Maximum 100 questions at a time.");

        return;

    }

    analyzeBtn.disabled = true;
    analyzeBtn.textContent = "AI ANALYZING...";

    resultsContainer.textContent =
        "Q-SHIELD is analyzing your questions...";

    try {

        const response = await fetch("/api/filter", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({ questions })

        });

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.error || "AI analysis failed."
            );

        }

        displayResults(data.results);

    } catch (error) {

        resultsContainer.textContent = error.message;

        console.error(error);

    } finally {

        analyzeBtn.disabled = false;

        analyzeBtn.textContent = "ANALYZE QUESTIONS →";

    }

});
