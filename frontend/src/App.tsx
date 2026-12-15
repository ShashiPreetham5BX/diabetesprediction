import { useState } from "react";
import "./App.css";
const API_URL = import.meta.env.VITE_API_URL;
function App() {
  const [age, setAge] = useState("");
  const [bmi, setBmi] = useState("");
  const [hypertension, setHypertension] = useState("0");
  const [hba1c, setHba1c] = useState("");
  const [glucose, setGlucose] = useState("");
  const [result, setResult] = useState("");

  let sessionId = localStorage.getItem("session_id");

  if (!sessionId) {
    sessionId = crypto.randomUUID();
    localStorage.setItem("session_id", sessionId);
  }

  async function predict() {
    setResult("");

    try {
      const response = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          session_id: sessionId,
          age: Number(age),
          bmi: Number(bmi),
          hypertension: Number(hypertension),
          hba1c: Number(hba1c),
          glucose: Number(glucose)
        })
      });

      if (!response.ok) {
        setResult("Prediction failed. Check your inputs.");
        return;
      }

      const data = await response.json();
      setResult(data.prediction);

    } catch {
      setResult("Unable to connect to backend.");
    }
  }

  return (
    <div className="container">
      <h1>Diabetes Prediction</h1>

      <form onSubmit={(e) => {
        e.preventDefault();
        predict();
      }}>

        <label>Age (years)</label>
        <input
          type="number"
          min="0"
          max="120"
          step="any"
          value={age}
          onChange={(e) => setAge(e.target.value)}
          required
        />

        <label>BMI (kg/m²)</label>
        <input
          type="number"
          min="0.01"
          step="any"
          value={bmi}
          onChange={(e) => setBmi(e.target.value)}
          required
        />

        <label>Hypertension</label>
        <select
          value={hypertension}
          onChange={(e) => setHypertension(e.target.value)}
        >
          <option value="0">No</option>
          <option value="1">Yes</option>
        </select>

        <label>HbA1c Level (%)</label>
        <input
          type="number"
          min="0.01"
          step="any"
          value={hba1c}
          onChange={(e) => setHba1c(e.target.value)}
          required
        />

        <label>Blood Glucose Level (mg/dL)</label>
        <input
          type="number"
          min="0.01"
          step="any"
          value={glucose}
          onChange={(e) => setGlucose(e.target.value)}
          required
        />

        <button type="submit">Predict</button>

      </form>

      {result && <h2>{result}</h2>}

     
    </div>
  );
}

export default App;