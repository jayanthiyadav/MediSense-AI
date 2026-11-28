
const API_URL = "https://medisense-ai-backend-mbs9.onrender.com/api";

const recordForm = document.getElementById("recordForm");
const recordsList = document.getElementById("recordsList");

// Load records
async function loadRecords() {
    const token = sessionStorage.getItem("token");

    if (!token) {
        recordsList.textContent = "Please login first.";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/records`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not load records");
        }

        recordsList.innerHTML = "";

        if (!data.records || data.records.length === 0) {
            recordsList.textContent = "No records found.";
            return;
        }

        data.records.forEach(record => {
            const item = document.createElement("div");
            item.className = "record-item";

            const heading = document.createElement("h3");
            heading.textContent = record.record_type;

            const description = document.createElement("p");
            description.textContent = record.description || "";

            item.append(heading, description);
            recordsList.appendChild(item);
        });

    } catch (error) {
        recordsList.textContent = error.message;
    }
}

// Save a record
recordForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const token = sessionStorage.getItem("token");

    if (!token) {
        alert("Please login first.");
        return;
    }

    const record = {
        record_type: document.getElementById("recordType").value,
        description: document.getElementById("description").value
    };

    try {
        const response = await fetch(`${API_URL}/records`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(record)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not save record");
        }

        alert("Record saved successfully!");
        recordForm.reset();
        loadRecords();

    } catch (error) {
        alert(error.message);
    }
});

// Back to dashboard
document.getElementById("backBtn").addEventListener("click", () => {
    window.location.href = "index.html";
});

loadRecords();
