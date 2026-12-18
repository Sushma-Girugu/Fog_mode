
const { PutCommand } = require("@aws-sdk/lib-dynamodb");
const { randomUUID } = require("crypto");
const dynamodb = require("../config/dynamodb");

const TABLE_NAME = "FogModeJourneys";

exports.handler = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");

    const {
      arrivalTime,
      departureTime,
      transferTime,
      delayMinutes
    } = body;

    if (
      !arrivalTime ||
      !departureTime ||
      typeof transferTime !== "number" ||
      transferTime < 0 ||
      typeof delayMinutes !== "number" ||
      delayMinutes < 0
    ) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          message: "Invalid journey details"
        })
      };
    }

    const journeyId = randomUUID();

    const journey = {
      journeyId,
      arrivalTime,
      departureTime,
      transferTime,
      delayMinutes,
      createdAt: new Date().toISOString()
    };

    await dynamodb.send(
      new PutCommand({
        TableName: TABLE_NAME,
        Item: journey
      })
    );

    return {
      statusCode: 201,
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: "Journey saved successfully",
        journeyId
      })
    };

  } catch (error) {
    console.error("Create journey error:", error);

    return {
      statusCode: 500,
      body: JSON.stringify({
        message: "Internal server error"
      })
    };
  }
};
