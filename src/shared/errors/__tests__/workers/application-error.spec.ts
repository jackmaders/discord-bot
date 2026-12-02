import { ApplicationError } from "@/shared/errors/application-error.ts";

describe("ApplicationError", () => {
  it("stores code, message, status, and optional cause", () => {
    const rootCause = new Error("boom"),
      err = new ApplicationError("BAD_INPUT", "Invalid input", 422, rootCause);

    expect(err.name).toBe("ApplicationError");
    expect(err.code).toBe("BAD_INPUT");
    expect(err.message).toBe("Invalid input");
    expect(err.status).toBe(422);
    expect(err.cause).toBe(rootCause);
  });

  it("defaults status to 400 when omitted", () => {
    const err = new ApplicationError("BAD_INPUT", "Invalid input");

    expect(err.status).toBe(400);
    expect(err.cause).toBeUndefined();
  });
});
