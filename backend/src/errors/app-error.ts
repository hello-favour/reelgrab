export type ErrorDetails = Record<string, unknown>;

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
    public readonly details?: ErrorDetails,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export class ProviderUnavailableError extends AppError {
  constructor(platform: string) {
    super(
      503,
      "provider_unavailable",
      `${platform} media retrieval is not configured. No media was fetched.`,
      { platform, reason: "authorized_integration_required" },
    );
    this.name = "ProviderUnavailableError";
  }
}
