
import { calculateConnectionRisk } from './riskEngine.js';

const testCases = [
  {
    arrivalTime: "10:00",
    departureTime: "11:00",
    trainDelay: 5,
    fogLevel: "low"
  },
  {
    arrivalTime: "10:00",
    departureTime: "10:25",
    trainDelay: 5,
    fogLevel: "moderate"
  },
  {
    arrivalTime: "10:00",
    departureTime: "10:20",
    trainDelay: 10,
    fogLevel: "dense"
  }
];

testCases.forEach((test, index) => {
  const result = calculateConnectionRisk(test);

  console.log(`Test ${index + 1}:`, result);
});
