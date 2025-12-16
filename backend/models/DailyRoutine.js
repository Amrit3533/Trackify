const mongoose = require("mongoose");

const dailyRoutineSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  date: String,
  values: Object
});

module.exports = mongoose.model("DailyRoutine", dailyRoutineSchema);
