const express = require("express");
const RoutineTemplate = require("../models/RoutineTemplate");
const DailyRoutine = require("../models/DailyRoutine");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

// Save routine columns
router.post("/template", auth, async (req, res) => {
  await RoutineTemplate.create({
    userId: req.userId,
    columns: req.body.columns
  });
  res.json({ msg: "Template Saved" });
});

// Save daily routine
router.post("/day", auth, async (req, res) => {
  let { date, values } = req.body;

    //Force YYYY-MM-DD format
  date = new Date(date).toISOString().split("T")[0];

  let existing = await DailyRoutine.findOne({
    userId: req.userId,
    date
  });

  if (!date || !values) {
    return res.status(400).json({ msg: "Date & values required" });
  }

  if (existing) {
    existing.values = values;
    await existing.save();
    return res.json({ msg: "Day Updated" });
  }

  await DailyRoutine.create({
    userId: req.userId,
    date,
    values
  });

  res.json({ msg: "Day Saved" });
});

router.get("/week", auth, async (req, res) => {
  const { startDate, endDate } = req.query;

  const data = await DailyRoutine.find({
    userId: req.userId,
    date: {
      $gte: startDate,
      $lte: endDate
    }
  });

  res.json(data);
});


router.get("/template", auth, async (req, res) => {
  const template = await RoutineTemplate.findOne({
    userId: req.userId
  });
  res.json(template);
});


module.exports = router;