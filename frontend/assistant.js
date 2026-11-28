
const chatForm = document.getElementById("chatForm");
const chatBox = document.getElementById("chatBox");
const userMessage = document.getElementById("userMessage");

function addMessage(message, sender) {
    const div = document.createElement("div");
    div.className = `message ${sender}`;
    div.textContent = message;
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function getResponse(question) {
    const text = question.toLowerCase();

    if (text.includes("water") || text.includes("hydration")) {
        return "Water helps regulate body temperature and supports normal body functions. Your hydration needs can vary with activity and weather.";
    }

    if (text.includes("sleep")) {
        return "Sleep supports learning, memory, and overall wellbeing. Keeping a regular sleep schedule can help.";
    }

    if (text.includes("exercise") || text.includes("fitness")) {
        return "Regular physical activity supports heart health, strength, and mood. Choose activities that are comfortable and enjoyable.";
    }

    if (text.includes("nutrition") || text.includes("food")) {
        return "A varied diet with fruits, vegetables, grains, protein foods, and other nourishing foods supports general health.";
    }

    if (text.includes("stress")) {
        return "Taking breaks, talking with someone you trust, and practising calm breathing may help with everyday stress.";
    }

    if (text.includes("hello") || text.includes("hi")) {
        return "Hello! Welcome to MediSense AI. What general health topic would you like to learn about?";
    }

    return "I can share general educational information about sleep, hydration, nutrition, exercise, and everyday wellbeing. For personal health concerns, please speak with a qualified healthcare professional.";
}

chatForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const question = userMessage.value.trim();

    if (question === "") return;

    addMessage(question, "user");

    const response = getResponse(question);

    setTimeout(() => {
        addMessage(response, "bot");
    }, 500);

    userMessage.value = "";
});

document.getElementById("backBtn").addEventListener("click", function() {
    window.location.href = "index.html";
});
