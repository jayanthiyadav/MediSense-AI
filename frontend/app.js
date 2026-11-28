
const API_URL = "https://medisense-ai-backend-mbs9.onrender.com/api";

const loginCard = document.querySelector(".login-card");

// LOGIN PAGE
function showLogin() {
    loginCard.innerHTML = `
        <div class="welcome-text">
            <span class="welcome-label">WELCOME TO MEDISENSE</span>
            <h2>Welcome back!</h2>
            <p>Sign in to continue to your health dashboard.</p>
        </div>

        <form id="loginForm">
            <label>Email Address</label>
            <input type="email" id="email"
                placeholder="you@example.com" required>

            <label>Password</label>
            <input type="password" id="password"
                placeholder="Enter your password" required>

            <button type="submit" class="login-btn">
                Sign In →
            </button>
        </form>

        <div class="signup-text">
            Don't have an account?
            <a href="#" id="showSignup">Create account</a>
        </div>

        <p id="message"></p>

        <div class="security-note">
            🔒 Your information is protected
        </div>
    `;

    document.getElementById("loginForm")
        .addEventListener("submit", loginUser);

    document.getElementById("showSignup")
        .addEventListener("click", (event) => {
            event.preventDefault();
            showSignup();
        });
}

// SIGNUP PAGE
function showSignup() {
    loginCard.innerHTML = `
        <div class="welcome-text">
            <span class="welcome-label">JOIN MEDISENSE AI</span>
            <h2>Create Account</h2>
            <p>Start your smarter health journey with us.</p>
        </div>

        <form id="signupForm">
            <label>Full Name</label>
            <input type="text" id="fullName"
                placeholder="Enter your full name" required>

            <label>Email Address</label>
            <input type="email" id="signupEmail"
                placeholder="you@example.com" required>

            <label>Password</label>
            <input type="password" id="signupPassword"
                placeholder="Create a password"
                minlength="6" required>

            <button type="submit" class="login-btn">
                Create Account →
            </button>
        </form>

        <div class="signup-text">
            Already have an account?
            <a href="#" id="showLogin">Sign In</a>
        </div>

        <p id="message"></p>

        <div class="security-note">
            🔒 Your information is protected
        </div>
    `;

    document.getElementById("signupForm")
        .addEventListener("submit", signupUser);

    document.getElementById("showLogin")
        .addEventListener("click", (event) => {
            event.preventDefault();
            showLogin();
        });
}

// SIGNUP FUNCTION
async function signupUser(event) {
    event.preventDefault();

    const button = event.target.querySelector("button");
    const message = document.getElementById("message");

    const fullName = document.getElementById("fullName").value;
    const email = document.getElementById("signupEmail").value;
    const password = document.getElementById("signupPassword").value;

    button.disabled = true;
    button.textContent = "Creating account...";
    message.textContent = "";

    try {
        const response = await fetch(`${API_URL}/auth/signup`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                fullName,
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Signup failed");
        }

        message.textContent = data.message;

        if (data.token) {
            sessionStorage.setItem("token", data.token);
            sessionStorage.setItem("user", JSON.stringify(data.user));
        }

    } catch (error) {
        message.textContent = error.message;
    } finally {
        button.disabled = false;
        button.textContent = "Create Account →";
    }
}

// LOGIN FUNCTION
async function loginUser(event) {
    event.preventDefault();

    const button = event.target.querySelector("button");
    const message = document.getElementById("message");

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    button.disabled = true;
    button.textContent = "Signing in...";
    message.textContent = "";

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed");
        }

        sessionStorage.setItem("token", data.token);
        sessionStorage.setItem("user", JSON.stringify(data.user));

        message.textContent = "Login successful!";

        setTimeout(() => {
            showDashboard(data.user);
        }, 800);

    } catch (error) {
        message.textContent = error.message;
    } finally {
        button.disabled = false;
        button.textContent = "Sign In →";
    }
}

// TEMPORARY DASHBOARD

function showDashboard(user) {
    const name = user.user_metadata?.full_name || "User";

    loginCard.innerHTML = `
        <div class="dashboard">

            <div class="dashboard-header">
                <div>
                    <h1>Welcome, ${escapeHTML(name)}!</h1>
                    <p>Your MediSense AI Dashboard</p>
                </div>

                <button id="logoutBtn" class="login-btn">
                    Logout
                </button>
            </div>

            <div class="profile-card">
                <h3>My Profile</h3>
                <p><strong>Name:</strong> ${escapeHTML(name)}</p>
                <p><strong>Email:</strong> ${escapeHTML(user.email || "")}</p>
            </div>
            <div class="stats-grid">

             <div class="stat-card">
             <h3 id="totalRecords">0</h3>
             <p>Total Health Records</p>
           </div>

    <div class="stat-card">
        <h3 id="totalAppointments">0</h3>
        <p>Total Appointments</p>
    </div>

    <div class="stat-card">
        <h3>Active</h3>
        <p>Account Status</p>
    </div>

</div>

            <div class="dashboard-grid">

                <div class="dashboard-card">
                    <h3>Health Records</h3>
                    <p>Manage your health records.</p>
                    <button class="dashboard-btn" id="recordsBtn">
                        View Records
                    </button>
                </div>

                <div class="dashboard-card">
                    <h3>Appointments</h3>
                    <p>Manage your appointments.</p>
                    <button class="dashboard-btn" id="appointmentsBtn">
                        View Appointments
                    </button>
                </div>

                <div class="dashboard-card">
                    <h3>AI Health Assistant</h3>
                    <p>Explore general health information.</p>
                    <button class="dashboard-btn" id="assistantBtn">
                        Open Assistant
                    </button>
                </div>

            </div>

            <p class="dashboard-footer">
                MediSense AI – Your Digital Health Companion
            </p>

        </div>
    `;

    document.getElementById("logoutBtn")
        .addEventListener("click", logoutUser);

    document.getElementById("recordsBtn")
        .addEventListener("click", () => {
            window.location.href = "records.html";
        });

    document.getElementById("appointmentsBtn")
        .addEventListener("click", () => {
            window.location.href = "appointments.html";
        });

    document.getElementById("assistantBtn")
        .addEventListener("click", () => {
            window.location.href = "assistant.html";
        });
}
loadDashboardStats();

async function loadDashboardStats() {
    const token = sessionStorage.getItem("token");

    if (!token) return;

    try {
        const headers = {
            "Authorization": `Bearer ${token}`
        };

        const [recordsResponse, appointmentsResponse] =
            await Promise.all([
                fetch(`${API_URL}/records`, { headers }),
                fetch(`${API_URL}/appointments`, { headers })
            ]);

        if (!recordsResponse.ok || !appointmentsResponse.ok) {
            throw new Error("Unable to load dashboard statistics");
        }

        const recordsData = await recordsResponse.json();
        const appointmentsData = await appointmentsResponse.json();

        document.getElementById("totalRecords").textContent =
            recordsData.records.length;

        document.getElementById("totalAppointments").textContent =
            appointmentsData.appointments.length;

    } catch (error) {
        console.error("Dashboard statistics error:", error);
    }
}


// BASIC HTML ESCAPING
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// LOGOUT
function logoutUser() {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    showLogin();
}

// START APPLICATION

const savedToken = sessionStorage.getItem("token");
const savedUser = sessionStorage.getItem("user");

if (savedToken && savedUser) {
    showDashboard(JSON.parse(savedUser));
} else {
    showLogin();
}