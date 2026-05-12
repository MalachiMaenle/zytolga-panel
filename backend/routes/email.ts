import { Router } from "oak";
import { stalwartService } from "../services/stalwart.ts";
import { requireAdmin } from "../middleware/auth.ts";

export const emailRouter = new Router();

// GET /api/email/mailboxes
emailRouter.get("/mailboxes", requireAdmin, async (ctx) => {
  try {
    const mailboxes = await stalwartService.listMailboxes();
    ctx.response.body = mailboxes;
  } catch (e) {
    ctx.response.status = 502;
    ctx.response.body = { error: "Could not reach Stalwart", detail: (e as Error).message };
  }
});
