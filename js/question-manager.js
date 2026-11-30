
let questionsData = {};

async function loadQuestions() {
    try {
        const response = await fetch("data/questions.json");

        console.log("Ruta de preguntas:", response.url);
        console.log("Estado HTTP:", response.status);

        if (!response.ok) {
            throw new Error("No se pudieron cargar las preguntas");
        }

        questionsData = await response.json();

        console.log("Preguntas cargadas:", Object.keys(questionsData));
        console.log("Pregunta 1:", questionsData["1"]);

    } catch (error) {
        console.error("Error cargando las preguntas:", error);
    }
}

function normalizeAnswer(answer) {
    return answer
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .replace(/\s+/g, " ");
}

function showQuestion(dayNumber) {
    const questionContainer = document.getElementById("question-container");
    const questionText = document.getElementById("question-text");
    const answerInput = document.getElementById("answer-input");
    const answerResult = document.getElementById("answer-result");

    const question = questionsData[String(dayNumber)];

    if (!question || !questionContainer) {
        console.error("No se encontró la pregunta del día:", dayNumber);
        return;
    }

    document.querySelector(".question-title").hidden = false;
    questionText.hidden = false;
    document.getElementById("answer-form").hidden = false;

    questionText.textContent = question.question;

    answerInput.value = "";
    answerResult.hidden = true;
    answerResult.textContent = "";

    questionContainer.hidden = false;
}

function checkAnswer(dayNumber, userAnswer) {
    const question = questionsData[String(dayNumber)];

    if (!question) return false;

    const normalizedUserAnswer = normalizeAnswer(userAnswer);

    return question.answer.some(answer =>
        normalizeAnswer(answer) === normalizedUserAnswer
    );
}

function initializeQuestionForm() {
    const answerForm = document.getElementById("answer-form");

    if (!answerForm) return;

    answerForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const answerInput = document.getElementById("answer-input");
        const answerResult = document.getElementById("answer-result");

        if (!selectedDayNumber || !answerInput || !answerResult) return;

        if (checkAnswer(selectedDayNumber, answerInput.value)) {
            completarDia(selectedDayNumber);

            document.querySelector(".question-title").hidden = true;
            document.getElementById("question-text").hidden = true;
            answerForm.hidden = true;

            answerResult.hidden = false;
            answerResult.textContent =
                "🔓 ¡REGALO DESBLOQUEADO! ❤️\nYa puedes abrir tu regalo.";

            markCurrentCalendarDay();

        } else {
            answerResult.hidden = false;
            answerResult.textContent =
                "¡Uy! Esa no es la respuesta correcta. ¡Inténtalo otra vez! ❤️";

            answerInput.value = "";
            answerInput.focus();
        }
    });
}
