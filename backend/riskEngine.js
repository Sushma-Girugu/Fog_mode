
function calculateConnectionRisk({
  arrivalTime,
  departureTime,
  trainDelay,
  fogLevel
}) {
  const [arrivalHour, arrivalMinute] = arrivalTime.split(":").map(Number);
  const [departureHour, departureMinute] = departureTime.split(":").map(Number);

  const arrival = arrivalHour * 60 + arrivalMinute;
  const departure = departureHour * 60 + departureMinute;

  const fogDelay = {
    low: 5,
    moderate: 15,
    dense: 30
  };

  const additionalDelay = fogDelay[fogLevel] ?? 0;
  const totalDelay = Number(trainDelay) + additionalDelay;

  let availableMinutes = departure - (arrival + totalDelay);

  if (availableMinutes < -720) {
    availableMinutes += 1440;
  }

  let risk;

  if (availableMinutes < 0) {
    risk = "MISSED CONNECTION";
  } else if (availableMinutes < 5) {
    risk = "HIGH RISK";
  } else if (availableMinutes < 15) {
    risk = "MODERATE RISK";
  } else if (availableMinutes < 30) {
    risk = "LOW RISK";
  } else {
    risk = "SAFE";
  }

  return {
    availableMinutes,
    trainDelay: Number(trainDelay),
    fogDelay: additionalDelay,
    totalDelay,
    risk
  };
}

module.exports = { calculateConnectionRisk };
