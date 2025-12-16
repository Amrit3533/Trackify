function HabitProgress({ columns, weekDates, data }) {
  const habitStats = columns.map(col => {
    let completed = 0;

    weekDates.forEach(date => {
      if (data[date]?.[col] === true) {
        completed++;
      }
    });

    const progress = Math.round((completed / weekDates.length) * 100);

    return {
      habit: col,
      progress
    };
  });

  const getColor = (value) => {
    if (value >= 80) return "#4caf50";
    if (value >= 40) return "#ff9800";
    return "#f44336";
  };

  return (
    <div style={{ marginBottom: 30 }}>
      <h3>Habit-wise Progress</h3>

      {habitStats.map(h => (
        <div key={h.habit} style={{ marginBottom: 8 }}>
          <span style={{ width: 140, display: "inline-block" }}>
            {h.habit}
          </span>

          <span
            style={{
              fontWeight: "bold",
              color: getColor(h.progress)
            }}
          >
            {h.progress}%
          </span>
        </div>
      ))}
    </div>
  );
}

export default HabitProgress;
