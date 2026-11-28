
const API_URL = "https://medisense-ai-backend-mbs9.onrender.com/api";

const appointmentForm = document.getElementById("appointmentForm");
const appointmentsList = document.getElementById("appointmentsList");

// Load appointments
async function loadAppointments() {
    const token = sessionStorage.getItem("token");

    if (!token) {
        appointmentsList.textContent = "Please login first.";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/appointments`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load appointments.");
        }

        appointmentsList.innerHTML = "";

        if (!data.appointments || data.appointments.length === 0) {
            appointmentsList.textContent = "No appointments found.";
            return;
        }

        data.appointments.forEach(appointment => {
            const item = document.createElement("div");
            item.className = "record-item";

            const heading = document.createElement("h3");
            heading.textContent = appointment.doctor_name;

            const date = document.createElement("p");
            date.textContent = new Date(
                appointment.appointment_date
            ).toLocaleString();

            const reason = document.createElement("p");
            reason.textContent = appointment.reason;

            const status = document.createElement("p");
            status.textContent = "Status: " + appointment.status;

            item.append(heading, date, reason, status);
            appointmentsList.appendChild(item);
        });

    } catch (error) {
        appointmentsList.textContent = error.message;
    }
}

// Book appointment
appointmentForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const token = sessionStorage.getItem("token");

    if (!token) {
        alert("Please login first.");
        return;
    }

    const appointment = {
        doctor_name: document.getElementById("doctorName").value,
        appointment_date: document.getElementById("appointmentDate").value,
        reason: document.getElementById("appointmentReason").value
    };

    try {
        const response = await fetch(`${API_URL}/appointments`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(appointment)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Booking failed.");
        }

        alert("Appointment booked successfully!");
        appointmentForm.reset();
        loadAppointments();

    } catch (error) {
        alert(error.message);
    }
});

// Back to dashboard
document.getElementById("backBtn").addEventListener("click", () => {
    window.location.href = "index.html";
});

loadAppointments();
