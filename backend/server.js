const express = require("express");
const cors = require("cors");
require("./config/db");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const routineRoutes = require("./routes/routineRoutes");

const app = express();

app.use(cors()); // frontend se request allow
app.use(express.json()); // JSON body read kare

app.use("/api/auth", authRoutes); // auth APIs
app.use("/api/routine", routineRoutes); // routine APIs

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
