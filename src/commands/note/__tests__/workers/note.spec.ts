import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";

import {
  NOTE_CLEAR_ID,
  NOTE_MODAL_ID,
  NOTE_OPEN_MODAL_ID,
  NOTE_TEXT_INPUT_ID,
} from "@/commands/note/ui/note-components.ts";
import worker from "@/index.ts";
import { getDb } from "@/shared/db/index.ts";
import { notes } from "@/shared/db/schema/index.ts";
import { createEd25519TestSigner } from "@test/vitest/fixtures/ed25519.ts";

async function postInteraction(payload: unknown) {
  const signer = await createEd25519TestSigner(),
    body = JSON.stringify(payload),
    { signatureHex, timestamp } = await signer.signBody(body),
    ctx = createExecutionContext(),
    response = await worker.fetch(
      new Request("https://example.com/interactions", {
        body,
        headers: {
          "Content-Type": "application/json",
          "X-Signature-Ed25519": signatureHex,
          "X-Signature-Timestamp": timestamp,
        },
        method: "POST",
      }),
      { ...env, DISCORD_PUBLIC_KEY: signer.publicKeyHex },
      ctx,
    );
  await waitOnExecutionContext(ctx);
  return response;
}

describe("/note command slice", () => {
  it("defers /note and posts a followup with saved notes", async () => {
    const fetchSpy = vi
        .spyOn(globalThis, "fetch")
        .mockResolvedValue(new Response(null, { status: 204 })),
      db = getDb((env as unknown as { DB: D1Database }).DB);
    await db
      .insert(notes)
      .values({ guildId: "guild-1", noteText: "Remember Milk", userId: "user-1" });

    const response = await postInteraction({
        application_id: "app-1",
        data: { id: "cmd-note", name: "note", type: 1 },
        guild_id: "guild-1",
        id: "int-note-1",
        member: { user: { id: "user-1" } },
        token: "tok-note-1",
        type: 2,
        version: 1,
      }),
      json = (await response.json()) as { type: number };

    expect(response.status).toBe(200);
    expect(json.type).toBe(5);
    expect(fetchSpy).toHaveBeenCalledOnce();
    fetchSpy.mockRestore();
  });

  it("opens the note modal on button click", async () => {
    const response = await postInteraction({
        application_id: "app-1",
        data: { component_type: 2, custom_id: NOTE_OPEN_MODAL_ID },
        guild_id: "guild-1",
        id: "int-btn-1",
        member: { user: { id: "user-1" } },
        token: "tok-btn-1",
        type: 3,
        version: 1,
      }),
      json = (await response.json()) as { data: { custom_id: string }; type: number };

    expect(response.status).toBe(200);
    expect(json.type).toBe(9);
    expect(json.data.custom_id).toBe(`${NOTE_MODAL_ID};`);
  });

  it("saves a note on modal submit and clears notes on clear button", async () => {
    const modalRes = await postInteraction({
        application_id: "app-1",
        data: {
          components: [
            {
              components: [{ custom_id: NOTE_TEXT_INPUT_ID, type: 4, value: "Buy coffee" }],
              type: 1,
            },
          ],
          custom_id: NOTE_MODAL_ID,
        },
        guild_id: "guild-1",
        id: "int-modal-1",
        member: { user: { id: "user-1" } },
        token: "tok-modal-1",
        type: 5,
        version: 1,
      }),
      modalJson = (await modalRes.json()) as { data: { content: string } },
      db = getDb((env as unknown as { DB: D1Database }).DB),
      saved = await db.select().from(notes),
      clearRes = await postInteraction({
        application_id: "app-1",
        data: { component_type: 2, custom_id: NOTE_CLEAR_ID },
        guild_id: "guild-1",
        id: "int-clear-1",
        member: { user: { id: "user-1" } },
        token: "tok-clear-1",
        type: 3,
        version: 1,
      }),
      remaining = await db.select().from(notes);

    expect(modalRes.status).toBe(200);
    expect(modalJson.data.content).toBe("Saved your note!");
    expect(saved).toHaveLength(1);
    expect(clearRes.status).toBe(200);
    expect(remaining).toHaveLength(0);
  });

  it("returns validation error when modal note is empty", async () => {
    const response = await postInteraction({
        application_id: "app-1",
        data: {
          components: [
            {
              components: [{ custom_id: NOTE_TEXT_INPUT_ID, type: 4, value: "   " }],
              type: 1,
            },
          ],
          custom_id: NOTE_MODAL_ID,
        },
        id: "int-modal-empty",
        token: "tok-modal-empty",
        type: 5,
        user: { id: "user-1" },
        version: 1,
      }),
      json = (await response.json()) as { data: { content: string } };

    expect(response.status).toBe(200);
    expect(json.data.content).toBe("Note cannot be empty.");
  });
});
