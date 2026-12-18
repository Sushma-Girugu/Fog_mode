
const trainData = {
  "ICE650": {
    trainId: "ICE650",
    trainName: "Express Train",
    status: "ON_TIME",
    delayMinutes: 0
  },
  "ICE720": {
    trainId: "ICE720",
    trainName: "Superfast Train",
    status: "DELAYED",
    delayMinutes: 15
  },
  "ICE850": {
    trainId: "ICE850",
    trainName: "Intercity Express",
    status: "DELAYED",
    delayMinutes: 10
  }
};

exports.handler = async (event) => {
  try {
    const trainId =
      event.queryStringParameters?.trainId;

    if (!trainId) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          message: "Train ID is required"
        })
      };
    }

    const train = trainData[trainId];

    if (!train) {
      return {
        statusCode: 404,
        body: JSON.stringify({
          message: "Train not found"
        })
      };
    }

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(train)
    };

  } catch (error) {
    console.error("Train status error:", error);

    return {
      statusCode: 500,
      body: JSON.stringify({
        message: "Internal server error"
      })
    };
  }
};
