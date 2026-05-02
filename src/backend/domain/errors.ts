import type { DomainErrorCode } from "../../shared/contracts/v1/index.ts";

export class DomainError extends Error {
  public readonly code: DomainErrorCode;
  public readonly details?: Record<string, unknown>;

  public constructor(code: DomainErrorCode, message: string, details?: Record<string, unknown>) {
    super(message);
    this.name = "DomainError";
    this.code = code;
    this.details = details;
  }
}

export class ValidationDomainError extends DomainError {
  public constructor(message: string, details?: Record<string, unknown>) {
    super("VALIDATION_ERROR", message, details);
  }
}

export class OrderDuplicateError extends DomainError {
  public constructor(idempotencyKey: string) {
    super("ORDER_DUPLICATE", "An order already exists for this idempotency key.", {
      idempotencyKey
    });
  }
}

export class OrderNotFoundError extends DomainError {
  public constructor(orderId: string) {
    super("ORDER_NOT_FOUND", "The order does not exist.", { orderId });
  }
}

export class OrderAlreadyPaidError extends DomainError {
  public constructor(orderId: string) {
    super("ORDER_ALREADY_PAID", "This order is already paid.", { orderId });
  }
}

export class PaymentNotAllowedError extends DomainError {
  public constructor(orderId: string) {
    super("PAYMENT_NOT_ALLOWED", "Payment is only allowed after print confirmation.", {
      orderId
    });
  }
}

export class FaceServiceTimeoutError extends DomainError {
  public constructor() {
    super("FACE_SERVICE_TIMEOUT", "Face service timeout reached (20s).");
  }
}

export class FaceServiceUnavailableError extends DomainError {
  public constructor(details?: Record<string, unknown>) {
    super("FACE_SERVICE_UNAVAILABLE", "Face service is unavailable.", details);
  }
}
