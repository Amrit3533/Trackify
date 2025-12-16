const mongoose = require("mongoose");

const routineTemplateSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  columns: [String]
});

module.exports = mongoose.model("RoutineTemplate", routineTemplateSchema);