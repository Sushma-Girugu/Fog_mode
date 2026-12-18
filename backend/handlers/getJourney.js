
const { GetCommand } = require("@aws-sdk/lib-dynamodb");
const dynamodb = require("../config/dynamodb");

const TABLE_NAME = "FogModeJourneys";

exports.handler = async (event) => {
  try {
    const journeyId = event.pathParameters?.journeyId;

    if (!journeyId) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          message: "Journey ID is required"
        })
      };
    }

    const result = await dynamodb.send(
      new GetCommand({
        TableName: TABLE_NAME,
        Key: {
          journeyId: journeyId
        }
      })
    );

    if (!result.Item) {
      return {
        statusCode: 404,
        body: JSON.stringify({
          message: "Journey not found"
        })
      };
    }

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(result.Item)
    };

  } catch (error) {
    console.error("Get journey error:", error);

    return {
      statusCode: 500,
      body: JSON.stringify({
        message: "Internal server error"
      })
    };
  }
};
