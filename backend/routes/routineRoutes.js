const express = require("express");
const RoutineTemplate = require("../models/RoutineTemplate");
const DailyRoutine = require("../models/DailyRoutine");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

const normalizeDate = (date) => {
  if (!date) return null;

  // If already YYYY-MM-DD, return as-is
  if (typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return date;
  }

  const d = new Date(date);

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getDayName = (dateStr) => {
  // dateStr = "YYYY-MM-DD"
  const [year, month, day] = dateStr.split("-").map(Number);

  // Create date in LOCAL calendar, not UTC
  const d = new Date(year, month - 1, day);

  return d.toLocaleDateString("en-US", { weekday: "long" });
};

const formatDate = (d) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getWeekRange = () => {
  const now = new Date();
  const local = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const day = local.getDay(); // 0 = Sun
  const diffToMonday = day === 0 ? -6 : 1 - day;

  const start = new Date(local);
  start.setDate(local.getDate() + diffToMonday);

  const end = new Date(start);
  end.setDate(start.getDate() + 6);

  return {
    startDate: formatDate(start),
    endDate: formatDate(end),
  };
};

router.get("/template", auth, async (req, res) => {
  const template = await RoutineTemplate.findOne({
    userId: req.userId,
  });
  res.json(template);
});

router.post("/template", auth, async (req, res) => {
  // console.log("TEMPLATE SAVE HIT");
  const template = await RoutineTemplate.findOneAndUpdate(
    { userId: req.userId },
    { columns: req.body.columns },
    { upsert: true, new: true },
  );
  res.json(template);
});

// Save daily routine
router.post("/day", auth, async (req, res) => {
  let { date, values } = req.body;

  //Force YYYY-MM-DD format
  date = normalizeDate(date);

  let existing = await DailyRoutine.findOne({
    userId: req.userId,
    date,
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
    values,
  });

  res.json({ msg: "Day Saved" });
});

router.get("/week", auth, async (req, res) => {
  const { startDate, endDate } = req.query;

  const data = await DailyRoutine.find({
    userId: req.userId,
    date: {
      $gte: startDate,
      $lte: endDate,
    },
  });

  res.json(data);
});

router.get("/dashboard", auth, async (req, res) => {
  try {
    const userId = req.userId;
    const { startDate, endDate } = getWeekRange();
    // 1️⃣ Fetch template (to know total habits)
    const template = await RoutineTemplate.findOne({ userId });
    const totalHabits = template?.columns?.filter((h) => h.active).length || 0;

    // 2️⃣ Fetch all routines sorted by date
    const routines = await DailyRoutine.find({
      userId,
      date: { $gte: startDate, $lte: endDate },
    }).sort({ date: 1 });

    if (!routines.length || totalHabits === 0) {
      return res.json({
        overallConsistency: 0,
        currentStreak: 0,
        bestDay: null,
        worstDay: null,
        weeklyConsistency: [],
        completionTrend: [],
      });
    }

    // 3️⃣ Helper to calculate % for a day
    const calcPercent = (values) => {
      const completed = Object.values(values || {}).filter(Boolean).length;
      return Math.round((completed / totalHabits) * 100);
    };

    // 4️⃣ Compute per-day stats
    const dayStats = routines.map((r) => {
      const completed = Object.values(r.values || {}).filter(Boolean).length;
      return {
        date: r.date,
        completed,
        total: totalHabits,
        percent: calcPercent(r.values),
      };
    });

    // 5️⃣ Overall consistency
    const overallConsistency = Math.round(
      dayStats.reduce((sum, d) => sum + d.percent, 0) / dayStats.length,
    );

    // 6️⃣ Best & Worst day (FIXED)
    let bestDay = dayStats[0];
    let worstDay = dayStats[0];

    dayStats.forEach((d) => {
      if (d.percent > bestDay.percent) bestDay = d;
      if (d.percent < worstDay.percent) worstDay = d;
    });

    // 7️⃣ Current streak (from today backwards)
    let currentStreak = 0;
    for (let i = dayStats.length - 1; i >= 0; i--) {
      if (dayStats[i].completed > 0) currentStreak++;
      else break;
    }

    // 8️⃣ Weekly consistency (last 7 entries)
    const weeklyConsistency = dayStats.slice(-7).map((d) => ({
      date: d.date,
      day: getDayName(d.date),
      consistency: d.percent,
    }));

    // 9️⃣ Completion trend (bars)
    const completionTrend = dayStats.slice(-7).map((d) => ({
      date: d.date,
      completed: d.completed,
      total: d.total,
    }));

    res.json({
      overallConsistency,
      currentStreak,
      bestDay: bestDay
        ? { date: bestDay.date, percent: bestDay.percent }
        : null,
      worstDay: worstDay
        ? { date: worstDay.date, percent: worstDay.percent }
        : null,
      weeklyConsistency,
      completionTrend,
    });
  } catch (err) {
    console.error("Dashboard calculation failed", err);
    res.status(500).json({ msg: "Dashboard calculation failed" });
  }
});

router.get("/reports", auth, async (req, res) => {
  const { type, start, end } = req.query;
  const userId = req.userId;

  try {
    let startDate;
    let endDate;

    if (type === "weekly") {
      if (!start || !end) {
        return res.status(400).json({ message: "start and end required" });
      }

      const records = await DailyRoutine.find({
        userId,
        date: { $gte: start, $lte: end },
      });

      if (!records.length) {
        return res.json({
          startDate: start,
          endDate: end,
          data: [],
        });
      }
      const template = await RoutineTemplate.findOne({ userId });
      const habitMap = {};

      template?.columns?.forEach((h) => {
        habitMap[h.id] = h.name;
      });

      const habitStats = {};

      records.forEach((day) => {
        Object.entries(day.values || {}).forEach(([habit, completed]) => {
          if (!habitStats[habit]) {
            habitStats[habit] = { completed: 0, total: 0 };
          }
          habitStats[habit].total += 1;
          if (completed) habitStats[habit].completed += 1;
        });
      });

      const data = Object.entries(habitStats).map(
        ([habit, { completed, total }]) => ({
          habit: habitMap[habit] || habit,
          completed,
          total,
          percentage: Math.round((completed / total) * 100),
        }),
      );

      return res.json({
        startDate: start,
        endDate: end,
        data,
      });
    }

    const formatDateYYYYMMDD = (date) => {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const d = String(date.getDate()).padStart(2, "0");
      return `${y}-${m}-${d}`;
    };

    if (type === "monthly") {
      const { month, year } = req.query;
      if (!month || !year) {
        return res.status(400).json({ message: "Month and year required" });
      }

      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 0);

      const startStr = formatDateYYYYMMDD(start);
      const endStr = formatDateYYYYMMDD(end);

      const records = await DailyRoutine.find({
        userId,
        date: { $gte: startStr, $lte: endStr },
      });

      if (!records.length) {
        return res.json({ data: [] });
      }
      const template = await RoutineTemplate.findOne({ userId });
      const habitMap = {};
      template?.columns?.forEach((h) => {
        habitMap[h.id] = h.name;
      });
      const habitStats = {};

      records.forEach((day) => {
        Object.entries(day.values || {}).forEach(([habit, completed]) => {
          if (!habitStats[habit]) {
            habitStats[habit] = { completed: 0, total: 0 };
          }
          habitStats[habit].total += 1;
          if (completed) habitStats[habit].completed += 1;
        });
      });

      const data = Object.entries(habitStats).map(
        ([habit, { completed, total }]) => ({
          habit: habitMap[habit] || habit,
          completed,
          total,
          percentage: Math.round((completed / total) * 100),
        }),
      );

      return res.json({
        month: Number(month),
        year: Number(year),
        data,
      });
    }

    res.status(400).json({ message: "Invalid report type" });
  } catch (err) {
    console.error("Reports error:", err);
    res.status(500).json({ message: "Failed to fetch reports" });
  }
});

router.post("/mark", auth, async (req, res) => {
  let { habitId, date, completed } = req.body;
  if (!habitId || !date) {
    return res.status(400).json({ msg: "Invalid payload" });
  }

  date = normalizeDate(date);
  const userId = req.userId;
  const key = `values.${habitId}`;

  const routine = await DailyRoutine.findOneAndUpdate(
    { userId, date },
    { $set: { [key]: completed } },
    { upsert: true, new: true },
  );

  res.json(routine);
});

router.post("/mark-all", auth, async (req, res) => {
  let { date, habitIds } = req.body;
  if (!habitIds || !date) {
    return res.status(400).json({ msg: "Invalid payload" });
  }

  date = normalizeDate(date);
  const values = {};
  habitIds.forEach((id) => (values[id] = true));

  await DailyRoutine.findOneAndUpdate(
    { userId: req.userId, date },
    { values },
    { upsert: true },
  );

  res.json({ msg: "All marked" });
});

router.post("/reset", auth, async (req, res) => {
  let { date, habitIds } = req.body;
  date = normalizeDate(date);

  const values = {};
  habitIds.forEach((id) => (values[id] = false));

  await DailyRoutine.findOneAndUpdate(
    { userId: req.userId, date },
    { $set: { values } },
    { upsert: true, new: true },
  );

  res.json({ msg: "Reset done" });
});

router.post("/reset-all", auth, async (req, res) => {
  let { date, habitIds } = req.body;
  date = normalizeDate(date);
  const userId = req.userId;

  const values = {};
  habitIds.forEach((id) => {
    values[id] = false;
  });

  const routine = await DailyRoutine.findOneAndUpdate(
    { userId, date },
    { $set: { values } },
    { upsert: true, new: true },
  );

  res.json(routine);
});

router.delete("/habit/:habitId", auth, async (req, res) => {
  const { habitId } = req.params;
  const userId = req.userId;

  // Remove habit from all daily routines
  await DailyRoutine.updateMany(
    { userId },
    { $unset: { [`values.${habitId}`]: "" } },
  );

  // Remove habit from template
  await RoutineTemplate.findOneAndUpdate(
    { userId },
    { $pull: { columns: { id: habitId } } },
  );

  res.json({ msg: "Habit deleted everywhere" });
});

module.exports = router;
