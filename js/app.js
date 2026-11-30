
let selectedDayNumber = null;


// ==================================
// ACTUALIZAR PROGRESO
// ==================================

function updateProgress() {
    const estado = getEstadoDia();

    let completed = 0;

    if (estado !== "0") {
        const dayNumber = parseInt(estado, 10);
        const status = estado.slice(-1);

        completed = status === "C"
            ? dayNumber
            : dayNumber - 1;
    }

    completed = Math.max(0, Math.min(24, completed));

    const countElement = document.querySelector(".progress-count");
    const fillElement = document.querySelector(".progress-fill");

    if (countElement) {
        countElement.textContent = `${completed} / 24 ❤️`;
    }

    if (fillElement) {
        fillElement.style.width = `${(completed / 24) * 100}%`;
    }
}


// ==================================
// CUENTA ATRÁS
// ==================================

function updateCountdown() {
    const countdown = getCountdownTime();

    if (countdown <= 0) {
        updateApp();
        return;
    }

    const days = Math.floor(countdown / 86400000);
    const hours = Math.floor((countdown % 86400000) / 3600000);
    const minutes = Math.floor((countdown % 3600000) / 60000);
    const seconds = Math.floor((countdown % 60000) / 1000);

    document.getElementById("countdown-days").textContent =
        String(days).padStart(2, "0");

    document.getElementById("countdown-hours").textContent =
        String(hours).padStart(2, "0");

    document.getElementById("countdown-minutes").textContent =
        String(minutes).padStart(2, "0");

    document.getElementById("countdown-seconds").textContent =
        String(seconds).padStart(2, "0");
}


// ==================================
// ACTUALIZAR CALENDARIO
// ==================================

function markCurrentCalendarDay() {
    const calendarDays = document.querySelectorAll(".calendar-day");
    const today = getCurrentCalendarDay() || 0;

    calendarDays.forEach((dayElement) => {
        const dayNumber = Number(dayElement.dataset.day);

        dayElement.classList.remove(
            "is-available",
            "is-locked",
            "is-today",
            "is-scanned",
            "is-completed"
        );

        if (dayNumber === today) {
            dayElement.classList.add("is-today");
        }

        // Día 25
        if (dayNumber === 25) {
            if (getEstadoDia() === "24C" && today >= 25) {
                dayElement.classList.add("is-available");
            } else {
                dayElement.classList.add("is-locked");
            }

            return;
        }

        // Día completado
        if (isDiaCompletado(dayNumber)) {
            dayElement.classList.add("is-completed");
        }

        // Día escaneado pero pendiente de respuesta.
        // Sigue teniendo el aspecto rosa de disponible.
        else if (isDiaEscaneado(dayNumber)) {
            dayElement.classList.add("is-available");
        }

        // Día disponible
        else if (canOpenDay(dayNumber) && today >= dayNumber) {
            dayElement.classList.add("is-available");
        }

        // Día bloqueado
        else {
            dayElement.classList.add("is-locked");
        }
    });

    updateProgress();
}


// ==================================
// ABRIR UN DÍA
// ==================================

function openDay(dayNumber) {
    const calendarScreen = document.querySelector(".screen-calendar");
    const dayScreen = document.querySelector(".screen-day");
    const dayNumberElement = document.getElementById("selected-day-number");

    if (!calendarScreen || !dayScreen || !dayNumberElement) return;

    if (!canOpenDay(dayNumber)) return;

    const today = getCurrentCalendarDay() || 0;

    if (today < dayNumber) return;

    selectedDayNumber = dayNumber;

    dayNumberElement.textContent = dayNumber;

    const clueImage = document.getElementById("clue-image");

    if (dayNumber >= 1 && dayNumber <= 24) {
        const imageNumber = String(dayNumber).padStart(2, "0");

        clueImage.src = `assets/images/clues/pista-${imageNumber}.png`;
        clueImage.alt = `Pista del día ${dayNumber}`;
    }

    calendarScreen.hidden = true;
    dayScreen.hidden = false;

    const qrResult = document.getElementById("qr-result");

    if (qrResult) {
        qrResult.hidden = true;
        qrResult.textContent = "";
    }

    updateDayStatusUI(dayNumber);
}


// ==================================
// VOLVER AL CALENDARIO
// ==================================

function returnToCalendar() {
    document.querySelector(".screen-day").hidden = true;
    document.querySelector(".screen-calendar").hidden = false;

    markCurrentCalendarDay();
}


// ==================================
// NAVEGACIÓN
// ==================================

function initializeDayNavigation() {
    const calendarDays = document.querySelectorAll(".calendar-day");

    calendarDays.forEach(day => {
        day.addEventListener("click", () => {
            const dayNumber = Number(day.dataset.day);

            if (dayNumber) {
                openDay(dayNumber);
            }
        });
    });

    const backButton = document.getElementById("back-to-calendar");
    const scanButton = document.getElementById("scan-button");
    const closeScannerButton = document.getElementById("close-scanner");

    if (backButton) {
        backButton.addEventListener("click", returnToCalendar);
    }

    if (scanButton) {
        scanButton.addEventListener("click", openScanner);
    }

    if (closeScannerButton) {
        closeScannerButton.addEventListener("click", closeScanner);
    }
}


// ==================================
// CONTROL GENERAL DE LA APLICACIÓN
// ==================================

function updateApp() {
    const beforeStartScreen = document.querySelector(".screen-before-start");
    const calendarScreen = document.querySelector(".screen-calendar");
    const dayScreen = document.querySelector(".screen-day");
    const scannerScreen = document.querySelector(".screen-scanner");
    const lockedScreen = document.querySelector(".screen-locked");

    const calendarAvailable = isCalendarAvailable();

    // Todavía no ha llegado la fecha de inicio.
    if (!calendarAvailable) {
        beforeStartScreen.hidden = false;
        calendarScreen.hidden = true;
        dayScreen.hidden = true;
        scannerScreen.hidden = true;

        if (lockedScreen) lockedScreen.hidden = true;

        updateCountdown();
        return;
    }

    // Modo bloqueado después de la fecha de inicio.
    if (APP_CONFIG.LOCKED) {
        beforeStartScreen.hidden = true;
        calendarScreen.hidden = true;
        dayScreen.hidden = true;
        scannerScreen.hidden = true;

        if (lockedScreen) lockedScreen.hidden = false;

        return;
    }

    // Modo normal.
    beforeStartScreen.hidden = true;

    if (lockedScreen) {
        lockedScreen.hidden = true;
    }

    // Si venimos de una pantalla de espera, mostrar calendario.
    if (calendarScreen.hidden && dayScreen.hidden && scannerScreen.hidden) {
        calendarScreen.hidden = false;
    }

    // Actualizar si estamos viendo el calendario.
    if (!calendarScreen.hidden && dayScreen.hidden && scannerScreen.hidden) {
        markCurrentCalendarDay();
    }
}


// ==================================
// INICIALIZACIÓN
// ==================================

async function initializeApp() {
    await loadQuestions();

    initializeQuestionForm();

    updateApp();

    initializeDayNavigation();

    setInterval(updateApp, 1000);

    console.log("Aplicación iniciada.");
    console.log("Fecha actual:", getCurrentDateParts());
}

document.addEventListener("DOMContentLoaded", initializeApp);


// ==================================
// ESCÁNER QR
// ==================================

async function openScanner() {
    const dayScreen = document.querySelector(".screen-day");
    const scannerScreen = document.querySelector(".screen-scanner");
    const message = document.getElementById("scanner-message");

    if (!dayScreen || !scannerScreen || !message) return;

    dayScreen.hidden = true;
    scannerScreen.hidden = false;

    message.textContent = "Preparando la cámara...";

    try {
        await startQrScanner(handleQrDetected);
    } catch (error) {
        console.error("No se pudo iniciar el escáner:", error);
    }
}


// ==================================
// PROCESAR QR
// ==================================

function handleQrDetected(qrValue) {
    const scannerScreen = document.querySelector(".screen-scanner");
    const dayScreen = document.querySelector(".screen-day");
    const result = document.getElementById("qr-result");

    if (!scannerScreen || !dayScreen || !result) return;

    scannerScreen.hidden = true;
    dayScreen.hidden = false;

    const expectedCode = `codigo_pista_dia_${selectedDayNumber}`;

    if (qrValue !== expectedCode) {
        result.textContent =
            "Este código QR no corresponde a este día. ¡Inténtalo de nuevo!";

        result.hidden = false;
        return;
    }

    const registered = registrarDiaEscaneado(selectedDayNumber);

    if (!registered) {
        result.textContent = "No se ha podido validar este código.";
        result.hidden = false;
        return;
    }

    updateDayStatusUI(selectedDayNumber);
    markCurrentCalendarDay();

    console.log("Estado actualizado:", getEstadoDia());
}


// ==================================
// CERRAR ESCÁNER
// ==================================

async function closeScanner() {
    await stopQrScanner();

    document.querySelector(".screen-scanner").hidden = true;
    document.querySelector(".screen-day").hidden = false;
}


// ==================================
// ESTADO VISUAL DEL DÍA
// ==================================

function updateDayStatusUI(dayNumber) {
    const scanButton = document.getElementById("scan-button");
    const qrResult = document.getElementById("qr-result");
    const clueContainer = document.querySelector(".clue-image");
    const clueTitle = document.querySelector(".clue-title");
    const questionContainer = document.getElementById("question-container");

    if (!scanButton || !qrResult) return;

    // Día 25: regalo final sin QR.
    if (dayNumber === 25) {
        scanButton.hidden = true;
        qrResult.hidden = false;

        qrResult.textContent =
            "Ve a ver a Dylan para que te dé tu regalo final ❤️";

        if (clueContainer) clueContainer.hidden = true;
        if (clueTitle) clueTitle.hidden = true;
        if (questionContainer) questionContainer.hidden = true;

        return;
    }

    // Día completado.
    if (isDiaCompletado(dayNumber)) {
        scanButton.hidden = true;
        qrResult.hidden = false;

        qrResult.textContent = "¡Este regalo ya está desbloqueado! ❤️";

        if (clueContainer) clueContainer.hidden = true;
        if (clueTitle) clueTitle.hidden = true;
        if (questionContainer) questionContainer.hidden = true;

        return;
    }

    // QR escaneado: mostrar pregunta.
    if (isDiaEscaneado(dayNumber)) {
        scanButton.hidden = true;
        qrResult.hidden = true;

        if (clueContainer) clueContainer.hidden = true;
        if (clueTitle) clueTitle.hidden = true;

        showQuestion(dayNumber);
        return;
    }

    // Todavía no se ha escaneado.
    scanButton.hidden = false;
    qrResult.hidden = true;

    if (clueContainer) clueContainer.hidden = false;
    if (clueTitle) clueTitle.hidden = false;
    if (questionContainer) questionContainer.hidden = true;
}
