const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());

/* ------------------ Schemas ------------------ */
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});
const User = mongoose.model("User", userSchema);

const patientSchema = new mongoose.Schema({
  ayushmanId: { type: String, required: true, unique: true },
  name: String,
  age: Number,
  gender: String,
  diseases: [String],
  medicines: [String]
});
const Patient = mongoose.model("Patient", patientSchema);

/* ------------------ Seed Mock Patients ------------------ */
async function seedData() {
  try {
    const filePath = path.join(__dirname, "patient.json");
    console.log("Trying to read patient.json from:", filePath);

    if (!fs.existsSync(filePath)) {
      console.error("❌ patient.json file not found! Please create it in the project folder.");
      return;
    }

    const rawData = fs.readFileSync(filePath, "utf-8");
    let data;
    try {
      data = JSON.parse(rawData);
    } catch (parseErr) {
      console.error("❌ Error parsing patient.json:", parseErr.message);
      return;
    }

    // Drop collection before seeding for demo
    await Patient.collection.drop().catch(() => console.log("⚡ Collection not found, skipping drop"));

    await Patient.insertMany(data);
    console.log(`✅ Inserted ${data.length} mock patients into MongoDB`);
    data.forEach((p, index) => console.log(`  ${index + 1}: ${p.ayushmanId} - ${p.name}`));
  } catch (err) {
    console.error("❌ Error inserting mock patients:", err.message);
  }
}

/* ------------------ MongoDB Connect ------------------ */
mongoose.connect("mongodb://127.0.0.1:27017/myappDB")
  .then(() => {
    console.log("✅ MongoDB Connected");
    seedData();
  })
  .catch(err => console.error("❌ MongoDB Error:", err));

/* ------------------ Routes ------------------ */
// Home
app.get("/", (req, res) => {
  res.send("🚀 Server running with MongoDB + Mock Patients!");
});

// Register
app.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;
    const existingUser = await User.findOne({ username });
    if (existingUser) return res.status(400).json({ message: "❌ Username already taken" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ username, password: hashedPassword });
    await newUser.save();
    res.status(201).json({ message: "✅ User registered successfully!" });
  } catch (err) {
    res.status(500).json({ message: "❌ Error registering user", error: err.message });
  }
});

// Login
app.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(401).json({ message: "❌ User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "❌ Invalid credentials" });

    res.json({ message: "✅ Login successful" });
  } catch (err) {
    res.status(500).json({ message: "❌ Server error", error: err.message });
  }
});

// Fetch all patients
app.get("/api/patients", async (req, res) => {
  try {
    const patients = await Patient.find();
    res.json(patients);
  } catch (err) {
    res.status(500).json({ message: "❌ Error fetching patients", error: err.message });
  }
});

// Fetch single patient by Ayushman ID
app.get("/api/patient/:id", async (req, res) => {
  try {
    const patient = await Patient.findOne({ ayushmanId: req.params.id });
    if (!patient) return res.status(404).json({ message: "❌ Patient not found" });
    res.json(patient);
  } catch (err) {
    res.status(500).json({ message: "❌ Error fetching patient", error: err.message });
  }
});

/* ------------------ Offline Sync APIs ------------------ */

// Sync multiple patients (from offline app)
app.post("/sync/patients", async (req, res) => {
  try {
    const patients = req.body; // Array of patient objects
    if (!Array.isArray(patients)) return res.status(400).json({ message: "Array required" });

    const ops = patients.map(p => ({
      updateOne: {
        filter: { ayushmanId: p.ayushmanId },
        update: { $set: p },
        upsert: true
      }
    }));
    await Patient.bulkWrite(ops);
    res.json({ message: "✅ Patients synced successfully" });
  } catch (err) {
    res.status(500).json({ message: "❌ Error syncing patients", error: err.message });
  }
});

// Sync multiple users (from offline app)
app.post("/sync/users", async (req, res) => {
  try {
    const users = req.body; // Array of {username, password}
    if (!Array.isArray(users)) return res.status(400).json({ message: "Array required" });

    for (const u of users) {
      const hashed = await bcrypt.hash(u.password, 10);
      await User.updateOne({ username: u.username }, { $set: { password: hashed } }, { upsert: true });
    }
    res.json({ message: "✅ Users synced successfully" });
  } catch (err) {
    res.status(500).json({ message: "❌ Error syncing users", error: err.message });
  }
});

/* ------------------ Start Server ------------------ */
const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
