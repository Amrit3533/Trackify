import {
  LineChart,
  Line,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function WeeklyProgressChart({ weekDates, columns, data }) {
  const chartData = weekDates.map((date) => {
    const dayData = data[date] || {};
    let completed = 0;

    columns.forEach((col) => {
      if (dayData[col] === true) {
        completed++;
      }
    });

    const progress =
      columns.length === 0 ? 0 : Math.round((completed / columns.length) * 100);

    return {
      day: date.slice(5), // MM-DD
      progress,
    };
  });

  const weeklyAverage =
    chartData.reduce((sum, d) => sum + d.progress, 0) / chartData.length;

  //Streak Calculate
  let currentStreak = 0;
  // Count from last day backwards
  for (let i = chartData.length - 1; i >= 0; i--) {
    if (chartData[i].progress > 0) {
      currentStreak++;
    } else {
      break;
    }
  }
  const bestDay = chartData.reduce(
    (best, day) => (day.progress > best.progress ? day : best),
    chartData[0]
  );

  const worstDay = chartData.reduce(
    (worst, day) => (day.progress < worst.progress ? day : worst),
    chartData[0]
  );

  const getColor = (value) => {
    if (value >= 80) return "#4caf50"; // green
    if (value >= 40) return "#ff9800"; // yellow
    return "#f44336"; // red
  };

  return (
    <div style={{ width: "100%", height: 300, marginBottom: 60 }}>
      <p
        style={{
          fontWeight: "bold",
          marginBottom: 5,
          color: getColor(weeklyAverage),
        }}
      >
        Weekly Average: {Math.round(weeklyAverage)}%
      </p>

      <p
        style={{
          fontWeight: "bold",
          marginBottom: 10,
          color: currentStreak > 0 ? "#4caf50" : "#f44336",
        }}
      >
        🔥 Current Streak: {currentStreak} day{currentStreak !== 1 ? "s" : ""}
      </p>
      <p style={{ marginBottom: 10 }}>
        🏆 Best Day: <strong>{bestDay.day}</strong> ({bestDay.progress}%)
      </p>

      <p style={{ marginBottom: 10 }}>
        ❌ Worst Day: <strong>{worstDay.day}</strong> ({worstDay.progress}%)
      </p>

      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={chartData}>
          <XAxis dataKey="day" />
          <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
          <Tooltip formatter={(v) => `${v}%`} />

          {/* Area fill */}
          <Area
            type="monotone"
            dataKey="progress"
            fill={getColor(weeklyAverage)}
            fillOpacity={0.2}
            stroke="none"
          />

          {/* Line */}
          <Line
            type="monotone"
            dataKey="progress"
            stroke={getColor(weeklyAverage)}
            strokeWidth={2}
            dot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default WeeklyProgressChart;
