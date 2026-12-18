
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const db = require("./database/db");
const { randomUUID } = require("crypto");
const { calculateConnectionRisk } = require("./riskEngine");
const app = express();

app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.json({
    message: "Fog Mode backend is running!"
  });
});

// Create Journey API
app.post("/journeys", (req, res) => {
  const {
    arrivalTime,
    departureTime,
    transferTime,
    delayMinutes
  } = req.body;

  if (
    !arrivalTime ||
    !departureTime ||
    typeof transferTime !== "number" ||
    transferTime < 0 ||
    typeof delayMinutes !== "number" ||
    delayMinutes < 0
  ) {
    return res.status(400).json({
      message: "Invalid journey details"
    });
  }

  const journeyId = randomUUID();
  const createdAt = new Date().toISOString();

  const sql = `
    INSERT INTO journeys
    (journeyId, arrivalTime, departureTime, transferTime, delayMinutes, createdAt)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.run(
    sql,
    [journeyId, arrivalTime, departureTime, transferTime, delayMinutes, createdAt],
    function (error) {
      if (error) {
        console.error(error.message);
        return res.status(500).json({
          message: "Could not save journey"
        });
      }

      res.status(201).json({
        message: "Journey saved successfully",
        journeyId
      });
    }
  );
});


// Risk Calculation API
app.post("/risk/calculate", (req, res) => {
  const {
    arrivalTime,
    departureTime,
    trainDelay,
    fogLevel
  } = req.body;

  if (
    !arrivalTime ||
    !departureTime ||
    typeof trainDelay !== "number" ||
    trainDelay < 0 ||
    !["low", "moderate", "dense"].includes(fogLevel)
  ) {
    return res.status(400).json({
      message: "Invalid risk calculation details"
    });
  }

  try {
    const result = calculateConnectionRisk({
      arrivalTime,
      departureTime,
      trainDelay,
      fogLevel
    });

    res.status(200).json(result);
  } catch (error) {
    console.error("Risk calculation failed:", error.message);

    res.status(500).json({
      message: "Could not calculate connection risk"
    });
  }
});

const PORT = process.env.PORT || 3000;

// Train Status API
app.get("/trains/status", (req, res) => {
  const trainId = req.query.trainId;

  if (!trainId) {
    return res.status(400).json({
      message: "Train ID is required"
    });
  }

  const trains = {
    ICE650: {
      trainId: "ICE650",
      trainName: "Express Train 650",
      status: "On Time",
      delayMinutes: 0
    },
    ICE720: {
      trainId: "ICE720",
      trainName: "Express Train 720",
      status: "Delayed",
      delayMinutes: 15
    },
    ICE850: {
      trainId: "ICE850",
      trainName: "Express Train 850",
      status: "Delayed",
      delayMinutes: 30
    }
  };

  const train = trains[trainId.toUpperCase()];

  if (!train) {
    return res.status(404).json({
      message: "Train not found"
    });
  }

  res.status(200).json(train);
});
app.listen(PORT, () => {
  console.log(`Fog Mode backend running on port ${PORT}`);
});


// Get Journey API
app.get("/journeys/:journeyId", (req, res) => {
  const journeyId = req.params.journeyId;

  if (!journeyId) {
    return res.status(400).json({
      message: "Journey ID is required"
    });
  }

  const sql = `
    SELECT * FROM journeys
    WHERE journeyId = ?
  `;

  db.get(sql, [journeyId], (error, journey) => {
    if (error) {
      console.error(error.message);
      return res.status(500).json({
        message: "Could not retrieve journey"
      });
    }

    if (!journey) {
      return res.status(404).json({
        message: "Journey not found"
      });
    }

    res.status(200).json(journey);
  });
});
