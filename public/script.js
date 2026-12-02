
const questionsInput = document.getElementById("questions");
const fileInput = document.getElementById("fileInput");
const analyzeBtn = document.getElementById("analyzeBtn");
const resultsContainer = document.getElementById("resultsContainer");

// Load TXT or CSV files
fileInput.addEventListener("change", async function () {
    const file = fileInput.files[0];

    if (!file) return;

    const content = await file.text();
    questionsInput.value = content;

    alert("File loaded successfully!");
});

// Get individual questions
function getQuestions() {
    return questionsInput.value
        .split(/\r?\n/)
        .map(q => q.trim())
        .filter(q => q.length > 0);
}

// Display AI results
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

// Send questions to the AI backend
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
    resultsContainer.textContent = "Q-SHIELD is analyzing your questions...";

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
            throw new Error(data.error || "AI analysis failed.");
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
