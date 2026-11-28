
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { createClient } = require("@supabase/supabase-js");

const app = express();

app.use(cors({
    origin: [
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "https://medisense-ai-health-app.netlify.app"
    ]
}));

app.use(express.json());

// Supabase client
function getSupabase(token) {
    return createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_ANON_KEY,
        {
            auth: {
                persistSession: false,
                autoRefreshToken: false
            },
            global: token
                ? { headers: { Authorization: `Bearer ${token}` } }
                : {}
        }
    );
}

// Welcome route
app.get("/", (req, res) => {
    res.send("Welcome to MediSense AI Backend!");
});

// SIGNUP API
app.post("/api/auth/signup", async (req, res) => {
    try {
        const { fullName, email, password } = req.body;

        if (!fullName || !email || !password) {
            return res.status(400).json({
                message: "Please fill in all fields."
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must contain at least 6 characters."
            });
        }

        const supabase = getSupabase();

        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: { full_name: fullName }
            }
        });

        if (error) {
            return res.status(400).json({ message: error.message });
        }

        res.status(201).json({
            message: data.session
                ? "Account created successfully!"
                : "Account created. Please check your email to confirm it.",
            token: data.session?.access_token || null,
            user: data.user
        });

    } catch (error) {
        res.status(500).json({ message: "Signup failed." });
    }
});

// LOGIN API
app.post("/api/auth/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        const supabase = getSupabase();

        const { data, error } =
            await supabase.auth.signInWithPassword({
                email,
                password
            });

        if (error) {
            return res.status(401).json({
                message: error.message
            });
        }

        res.json({
            message: "Login successful!",
            token: data.session.access_token,
            user: data.user
        });

    } catch (error) {
        res.status(500).json({ message: "Login failed." });
    }
});

// AUTHENTICATION MIDDLEWARE
async function verifyUser(req, res, next) {
    try {
        const header = req.headers.authorization;

        if (!header || !header.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Please login first."
            });
        }

        const token = header.split(" ")[1];
        const supabase = getSupabase();

        const { data, error } =
            await supabase.auth.getUser(token);

        if (error || !data.user) {
            return res.status(401).json({
                message: "Invalid or expired session."
            });
        }

        req.user = data.user;
        req.supabase = getSupabase(token);

        next();

    } catch (error) {
        res.status(401).json({
            message: "Authentication failed."
        });
    }
}

// PROTECTED USER PROFILE
app.get("/api/auth/me", verifyUser, (req, res) => {
    res.json({
        message: "User authenticated successfully!",
        user: req.user
    });
});
// GET HEALTH RECORDS
app.get("/api/records", verifyUser, async (req, res) => {
    try {
        const { data, error } = await req.supabase
            .from("health_records")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) {
            return res.status(400).json({
                message: error.message
            });
        }

        res.json({ records: data });

    } catch (error) {
        res.status(500).json({
            message: "Unable to load health records."
        });
    }
});


// SAVE HEALTH RECORD
app.post("/api/records", verifyUser, async (req, res) => {
    try {
        const { record_type, description } = req.body;

        if (!record_type || !description) {
            return res.status(400).json({
                message: "Please fill in all fields."
            });
        }

        const { data, error } = await req.supabase
            .from("health_records")
            .insert([{
                user_id: req.user.id,
                record_type,
                description
            }])
            .select()
            .single();

        if (error) {
            return res.status(400).json({
                message: error.message
            });
        }

        res.status(201).json({
            message: "Health record saved successfully!",
            record: data
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to save health record."
        });
    }
});
app.get("/api/test-db", async (req, res) => {
    try {
        const { error } = await getSupabase()
            .from("health_records")
            .select("id")
            .limit(1);

        if (error) throw error;

        res.json({ message: "Supabase connection successful!" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET APPOINTMENTS
app.get("/api/appointments", verifyUser, async (req, res) => {
    try {
        const { data, error } = await req.supabase
            .from("appointments")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) {
            return res.status(400).json({
                message: error.message
            });
        }

        res.json({ appointments: data });

    } catch (error) {
        res.status(500).json({
            message: "Unable to load appointments."
        });
    }
});


// BOOK APPOINTMENT
app.post("/api/appointments", verifyUser, async (req, res) => {
    try {
        const {
            doctor_name,
            appointment_date,
            reason
        } = req.body;

        if (!doctor_name || !appointment_date || !reason) {
            return res.status(400).json({
                message: "Please fill in all fields."
            });
        }

        const parsedDate = new Date(appointment_date);

        if (Number.isNaN(parsedDate.getTime()) ||
            parsedDate <= new Date()) {
            return res.status(400).json({
                message: "Please select a valid future date and time."
            });
        }

        const { data, error } = await req.supabase
            .from("appointments")
            .insert([{
                user_id: req.user.id,
                doctor_name,
                appointment_date: parsedDate.toISOString(),
                reason,
                status: "Pending"
            }])
            .select()
            .single();

        if (error) {
            return res.status(400).json({
                message: error.message
            });
        }

        res.status(201).json({
            message: "Appointment booked successfully!",
            appointment: data
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to book appointment."
        });
    }
});


// START SERVER
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`MediSense AI server running on port ${PORT}`);
});


