const mongoose = require("mongoose");

const HabitSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    icon: { type: String, default: "✨" },
    active: { type: Boolean, default: true },
  },
  { _id: false }
);

const RoutineTemplateSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  columns: {
    type: [HabitSchema],
    default: [],
  },
});

module.exports = mongoose.model("RoutineTemplate", RoutineTemplateSchema);
