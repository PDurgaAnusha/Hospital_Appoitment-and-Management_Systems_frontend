import React, { useState } from 'react';
import './WellnessWidget.css';

export default function WellnessWidget() {
  const [habits, setHabits] = useState({
    water: null,
    stretch: null,
  });

  const setHabit = (habit, value) => {
    setHabits((prev) => ({ ...prev, [habit]: value }));
  };

  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [bmi, setBmi] = useState(null);
  const [category, setCategory] = useState('');

  const calculateBMI = () => {
    const h = parseFloat(height);
    const w = parseFloat(weight);
    if (h > 0 && w > 0) {
      const bmiValue = w / ((h / 100) ** 2);
      setBmi(bmiValue.toFixed(1));
      if (bmiValue < 18.5) setCategory('Underweight');
      else if (bmiValue < 25) setCategory('Healthy');
      else if (bmiValue < 30) setCategory('Overweight');
      else setCategory('Obese');
    }
  };

  return (
    <section className="wellness-widget">
      <h2>🧘 Wellness Tracker</h2>

      {/* Habit Tracker */}
      <div className="habit-tracker">
        <h3>✅ Mini Habit Tracker</h3>

        {/* Water Habit */}
        <div className="habit-row">
          <span>💧 Did you drink water today?</span>
          <div className="habit-actions">
            <button
              className={`yes-btn ${habits.water === true ? 'active' : ''}`}
              onClick={() => setHabit('water', true)}
            >
              Yes
            </button>
            <button
              className={`no-btn ${habits.water === false ? 'active' : ''}`}
              onClick={() => setHabit('water', false)}
            >
              No
            </button>
          </div>
        </div>

        {/* Stretch Habit */}
        <div className="habit-row">
          <span>🧘 Did you stretch today?</span>
          <div className="habit-actions">
            <button
              className={`yes-btn ${habits.stretch === true ? 'active' : ''}`}
              onClick={() => setHabit('stretch', true)}
            >
              Yes
            </button>
            <button
              className={`no-btn ${habits.stretch === false ? 'active' : ''}`}
              onClick={() => setHabit('stretch', false)}
            >
              No
            </button>
          </div>
        </div>
      </div>

      {/* BMI Calculator */}
      <div className="bmi-calculator">
        <h3>⚖️ BMI Calculator</h3>
        <div className="bmi-inputs">
          <input
            type="number"
            placeholder="Height (cm)"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
          />
          <input
            type="number"
            placeholder="Weight (kg)"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
          />
          <button onClick={calculateBMI}>Calculate BMI</button>
        </div>
        {bmi && (
          <div className={`bmi-result ${category.toLowerCase()}`}>
            <p>Your BMI: <strong>{bmi}</strong></p>
            <p>Category: <strong>{category}</strong></p>
          </div>
        )}
      </div>
    </section>
  );
}