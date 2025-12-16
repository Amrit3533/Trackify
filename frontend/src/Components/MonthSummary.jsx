import { useEffect, useState } from "react";
import API from "../api/api";
import { getMonthWeeks } from "../Utils/dateUtils";

function MonthSummary({ baseDate, columns }) {
  const [summary, setSummary] = useState([]);

  useEffect(() => {
    const loadMonth = async () => {
      const weeks = getMonthWeeks(baseDate);
      const habitCount = {};

      columns.forEach(col => (habitCount[col] = 0));

      for (const week of weeks) {
        const res = await API.get(
          `/routine/week?startDate=${week[0]}&endDate=${week[6]}`
        );

        res.data.forEach(day => {
          columns.forEach(col => {
            if (day.values?.[col] === true) {
              habitCount[col]++;
            }
          });
        });
      }

      setSummary(
        columns.map(col => ({
          habit: col,
          count: habitCount[col]
        }))
      );
    };

    loadMonth();
  }, [baseDate, columns]);

  return (
    <div>
      {summary.map(s => (
        <div key={s.habit}>
          {s.habit}: {s.count} days
        </div>
      ))}
    </div>
  );
}

export default MonthSummary;
