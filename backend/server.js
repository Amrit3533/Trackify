const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const routineRoutes = require("./routes/routineRoutes");

const app = express();

app.use(cors());               // frontend se request allow
app.use(express.json());       // JSON body read kare

app.use("/api/auth", authRoutes);       // auth APIs
app.use("/api/routine", routineRoutes); // routine APIs

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("DB Connected");
    app.listen(5000);
  });