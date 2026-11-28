
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { createClient } = require("@supabase/supabase-js");

const app = express();

// CORS CONFIGURATION
app.use(cors({
    origin: [
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "https://medisense-ai-health-app.netlify.app"
    ]
}));

app.use(express.json());

// CHECK SUPABASE ENVIRONMENT VARIABLES
function getSupabase(token) {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
        throw new Error(
            "Missing SUPABASE_URL or SUPABASE_ANON_KEY"
        );
    }

    return createClient(
        supabaseUrl,
        supabaseKey,
        {
            auth: {
                persistSession: false,
                autoRefreshToken: false
            },
            global: token
                ? {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
                : {}
        }
    );
}

// WELCOME ROUTE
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
                data: {
                    full_name: fullName
                }
            }
        });

        if (error) {
            return res.status(400).json({
                message: error.message
            });
        }

        res.status(201).json({
            message: data.session
                ? "Account created successfully!"
                : "Account created. Please check your email to confirm it.",
            token: data.session?.access_token || null,
            user: data.user
        });

    } catch (error) {
        console.error("Signup error:", error.message);

        res.status(500).json({
            message: error.message
        });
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
        console.error("Login error:", error.message);

        res.status(500).json({
            message: error.message
        });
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
        console.error("Authentication error:", error.message);

        res.status(401).json({
            message: error.message
        });
    }
}

// USER PROFILE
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

        res.json({
            records: data
        });

    } catch (error) {
        console.error("Get records error:", error.message);

        res.status(500).json({
            message: error.message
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
        console.error("Save record error:", error.message);

        res.status(500).json({
            message: error.message
        });
    }
});

// TEST SUPABASE DATABASE
app.get("/api/test-db", async (req, res) => {
    try {
        const supabase = getSupabase();

        const { error } = await supabase
            .from("health_records")
            .select("id")
            .limit(1);

        if (error) {
            throw error;
        }

        res.json({
            success: true,
            message: "Supabase connection successful!"
        });

    } catch (error) {
        console.error("Database test error:", error.message);

        res.status(500).json({
            success: false,
            message: error.message
        });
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

        res.json({
            appointments: data
        });

    } catch (error) {
        console.error("Get appointments error:", error.message);

        res.status(500).json({
            message: error.message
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

        if (
            Number.isNaN(parsedDate.getTime()) ||
            parsedDate <= new Date()
        ) {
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
        console.error("Appointment error:", error.message);

        res.status(500).json({
            message: error.message
        });
    }
});

// START SERVER
const PORT = process.env.PORT || 5000;

console.log(
    "Supabase URL loaded:",
    Boolean(process.env.SUPABASE_URL)
);

console.log(
    "Supabase key loaded:",
    Boolean(process.env.SUPABASE_ANON_KEY)
);

app.listen(PORT, () => {
    console.log(`MediSense AI server running on port ${PORT}`);
});
