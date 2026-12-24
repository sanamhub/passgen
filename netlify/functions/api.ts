import { handleApiRequest } from "../../src/utils/passwordApi";

export const handler = async (event: { httpMethod: string; rawUrl: string }) => {
  try {
    return handleApiRequest(event.httpMethod, new URL(event.rawUrl));
  } catch (error) {
    console.error("API error:", error);
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Internal Server Error" }),
    };
  }
};
