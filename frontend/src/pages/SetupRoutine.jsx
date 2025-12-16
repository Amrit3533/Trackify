import { useState } from "react";
import API from "../api/api";

function SetupRoutine({ onDone }) {
  const [input, setInput] = useState("");
  const [columns, setColumns] = useState([]);

  const addColumn = () => {
    if (!input.trim()) return;
    setColumns([...columns, input]);
    setInput("");
  };

  const saveTemplate = async () => {
    await API.post("/routine/template", { columns });
    onDone(); // dashboard pe bhej do
  };

  return (
    <div>
      <h2>Setup Your Daily Routine</h2>

      <input
        placeholder="e.g. Morning Walk"
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />
      <button onClick={addColumn}>Add</button>

      <ul>
        {columns.map((col, i) => (
          <li key={i}>{col}</li>
        ))}
      </ul>

      <button onClick={saveTemplate}>Save Routine</button>
    </div>
  );
}

export default SetupRoutine;
