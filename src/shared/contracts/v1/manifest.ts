import { CONTRACT_VERSION } from "./contracts.ts";

export const CONTRACT_MANIFEST_V1 = {
  version: CONTRACT_VERSION,
  endpoints: {
    faceSearch: {
      request: {
        required: ["sessionId", "burstId", "threshold", "limit"],
        additionalProperties: false
      },
      response: {
        required: ["version", "sessionId", "candidates"],
        additionalProperties: false
      }
    },
    createOrder: {
      request: {
        required: ["sessionId", "idempotencyKey", "pricePerPhotoCents", "selection"],
        additionalProperties: false
      },
      response: {
        required: ["version", "orderId", "status", "totalCopies", "totalCents", "createdAtLocal"],
        additionalProperties: false
      }
    },
    registerPayment: {
      request: {
        required: ["orderId", "method"],
        additionalProperties: false
      },
      response: {
        required: ["version", "orderId", "status", "paidAtLocal"],
        additionalProperties: false
      }
    }
  },
  domainErrorCodes: [
    "VALIDATION_ERROR",
    "ORDER_DUPLICATE",
    "ORDER_NOT_FOUND",
    "ORDER_ALREADY_PAID",
    "PAYMENT_NOT_ALLOWED",
    "FACE_SERVICE_TIMEOUT",
    "FACE_SERVICE_UNAVAILABLE",
    "INTERNAL_ERROR"
  ] as const
} as const;
