import { CONTRACT_VERSION, type DomainErrorCode, type ErrorEnvelope } from "../../shared/contracts/v1/index.ts";
import { DomainError } from "../domain/errors.ts";

export interface HttpErrorResponse {
  statusCode: number;
  body: ErrorEnvelope;
}

const codeToStatus: Record<DomainErrorCode, number> = {
  VALIDATION_ERROR: 400,
  ORDER_DUPLICATE: 409,
  ORDER_NOT_FOUND: 404,
  ORDER_ALREADY_PAID: 409,
  PAYMENT_NOT_ALLOWED: 422,
  FACE_SERVICE_TIMEOUT: 504,
  FACE_SERVICE_UNAVAILABLE: 503,
  INTERNAL_ERROR: 500
};

export function mapErrorToHttp(error: unknown, correlationId?: string): HttpErrorResponse {
  if (error instanceof DomainError) {
    return {
      statusCode: codeToStatus[error.code],
      body: {
        version: CONTRACT_VERSION,
        error: {
          code: error.code,
          message: error.message,
          details: error.details,
          correlationId
        }
      }
    };
  }

  return {
    statusCode: 500,
    body: {
      version: CONTRACT_VERSION,
      error: {
        code: "INTERNAL_ERROR",
        message: "Unexpected internal error.",
        correlationId
      }
    }
  };
}
