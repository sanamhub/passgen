// passgen.sanam.me: wrangler.jsonc sends only /api/* here. Everything else is a static file from dist/.
import { handleApiRequest } from "../src/utils/passwordApi";

export default {
  /** @param {Request} request */
  fetch(request) {
    try {
      return handleApiRequest(request);
    } catch (error) {
      console.error("API error:", error);
      return Response.json({ error: "Internal Server Error" }, { status: 500 });
    }
  },
};
