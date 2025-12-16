import { useEffect, useMemo, useRef, useState } from "react";
import API from "../api/api";
import WeeklyProgressChart from "../Components/WeeklyProgressChart";
import HabitProgress from "../Components/HabitProgress";
import { getWeekDates } from "../Utils/dateUtils";
import MonthSummary from "../Components/MonthSummary";

function Dashboard({ onLogout }) {
  const timers = useRef({});
  const saving = useRef({});

  const [columns, setColumns] = useState([]);
  const [data, setData] = useState({});
  const [baseDate, setBaseDate] = useState(new Date());
  const [view, setView] = useState("week");

  // ✅ memoized weekDates (IMPORTANT FIX)
  const weekDates = useMemo(() => getWeekDates(baseDate), [baseDate]);

  // ✅ fetch only ONCE
  useEffect(() => {
    API.get("/routine/template").then((res) => {
      if (res.data) {
        setColumns(res.data.columns);
      }
    });

    API.get(
      `/routine/week?startDate=${weekDates[0]}&endDate=${weekDates[6]}`
    ).then((res) => {
      const map = {};
      res.data.forEach((d) => {
        map[d.date] = d.values;
      });
      setData(map);
    });
  }, [weekDates]);

  useEffect(() => {
    const timersSnapshot = timers.current;

    return () => {
      Object.values(timersSnapshot).forEach(clearTimeout);
    };
  }, []);

  // ✅ protected autoSave
  const autoSave = async (date, values) => {
    if (saving.current[date]) return;
    saving.current[date] = true;

    try {
      await API.post("/routine/day", { date, values });
    } catch (err) {
      console.error("Error saving data for", date, err);
    } finally {
      saving.current[date] = false;
    }
  };

  const handleChange = (date, column, value) => {
    setData((prev) => {
      const updated = {
        ...prev,
        [date]: {
          ...(prev[date] || {}),
          [column]: value,
        },
      };

      if (timers.current[date]) {
        clearTimeout(timers.current[date]);
      }

      timers.current[date] = setTimeout(() => {
        autoSave(date, updated[date]);
      }, 800);

      return updated;
    });
  };

  const markAllForToday = () => {
    const today = new Date().toISOString().split("T")[0];

    const allChecked = {};
    columns.forEach((col) => {
      allChecked[col] = true;
    });

    setData((prev) => ({
      ...prev,
      [today]: allChecked,
    }));

    autoSave(today, allChecked);
  };

  const resetTracker = async () => {
    const confirmReset = window.confirm(
      "Are you sure you want to reset the entire tracker? This action cannot be undone."
    );

    if (!confirmReset) return;

    const emptyData = {};

    weekDates.forEach((date) => {
      emptyData[date] = {};
      columns.forEach((col) => {
        emptyData[date][col] = false;
      });
    });

    // Update UI immediately
    setData(emptyData);

    // Persist reset to backend (one day at a time)
    for (const date of weekDates) {
      await autoSave(date, emptyData[date]);
    }
  };

  const changeWeek = (direction) => {
    setBaseDate((prev) => {
      const newDate = new Date(prev);
      newDate.setDate(prev.getDate() + direction * 7);
      return newDate;
    });
  };

  return (
    <div>
      <button onClick={onLogout}>Logout</button>
      {/* Week View  */}
      {view === "week" && (
        <>
          <h2>Weekly Routine</h2>
          <div style={{ marginBottom: 10 }}>
            <button onClick={() => setView("week")}>Week View</button>
            <button onClick={() => setView("month")} style={{ marginLeft: 10 }}>
              Month Summary
            </button>
          </div>
          <WeeklyProgressChart
            weekDates={weekDates}
            columns={columns}
            data={data}
          />
          <HabitProgress columns={columns} weekDates={weekDates} data={data} />
          <button onClick={markAllForToday} style={{ marginBottom: 10 }}>
            {" "}
            ✅ Mark all for today{" "}
          </button>
          <button
            onClick={resetTracker}
            style={{
              marginLeft: 10,
              marginBottom: 10,
              backgroundColor: "#f44336",
              color: "white",
              border: "none",
              padding: "6px 10px",
              cursor: "pointer",
            }}
          >
            🔄 Reset Tracker
          </button>
          <table border="1">
            <thead>
              <tr>
                <th>Day</th>
                {columns.map((col) => (
                  <th key={col} style={{ minWidth: 120, textAlign: "center" }}>
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weekDates.map((date) => (
                <tr key={date}>
                  <td style={{ fontWeight: "bold" }}>{date}</td>
                  {columns.map((col) => (
                    <td key={col} style={{ textAlign: "center" }}>
                      <input
                        type="checkbox"
                        tabIndex={0}
                        checked={data[date]?.[col] || false}
                        onChange={(e) =>
                          handleChange(date, col, e.target.checked)
                        }
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <button onClick={() => changeWeek(-1)}>⬅ Previous Week</button>
          <button onClick={() => changeWeek(1)} style={{ marginLeft: 10 }}>
            Next Week ➡
          </button>
        </>
      )}
      {/* Month Summary View */}
      {view === "month" && (
        <>
          <h2>📅 Month Summary View</h2>
          <div style={{ marginBottom: 10 }}>
            <button onClick={() => setView("week")}>Week View</button>
            <button onClick={() => setView("month")} style={{ marginLeft: 10 }}>
              Month Summary
            </button>
          </div>
          <MonthSummary baseDate={baseDate} columns={columns} />
        </>
      )}
    </div>
  );
}

export default Dashboard;
