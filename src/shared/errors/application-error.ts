/** Structured application error with machine-readable code and HTTP status. */
export class ApplicationError extends Error {
  readonly code: string;
  readonly status: number;

  /**
   * Creates an ApplicationError.
   *
   * @param code - Machine-readable error code.
   * @param message - Human-readable error message.
   * @param status - HTTP status code (defaults to 400).
   * @param cause - Optional underlying cause.
   */
  constructor(code: string, message: string, status = 400, cause?: unknown) {
    super(message, cause === undefined ? undefined : { cause });
    this.name = "ApplicationError";
    this.code = code;
    this.status = status;
  }
}
