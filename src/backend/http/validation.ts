import type { CreateOrderRequest, RegisterPaymentRequest, SelectionItem } from "../../shared/contracts/v1/index.ts";
import { ValidationDomainError } from "../domain/errors.ts";

const createOrderAllowedKeys = ["sessionId", "idempotencyKey", "pricePerPhotoCents", "selection"];
const selectionAllowedKeys = ["photoId", "quantity"];
const registerPaymentAllowedKeys = ["orderId", "method"];

export function validateCreateOrderDto(raw: unknown): CreateOrderRequest {
  if (!isPlainObject(raw)) {
    throw new ValidationDomainError("CreateOrder payload must be an object.");
  }
  rejectUnknownFields(raw, createOrderAllowedKeys, "CreateOrder");
  assertString(raw.sessionId, "sessionId");
  assertString(raw.idempotencyKey, "idempotencyKey");
  assertNumber(raw.pricePerPhotoCents, "pricePerPhotoCents");
  if (!Array.isArray(raw.selection)) {
    throw new ValidationDomainError("selection must be an array.");
  }
  const selection = raw.selection.map((item, index) => validateSelectionItem(item, index));
  return {
    sessionId: raw.sessionId,
    idempotencyKey: raw.idempotencyKey,
    pricePerPhotoCents: raw.pricePerPhotoCents,
    selection
  };
}

export function validateRegisterPaymentDto(raw: unknown): RegisterPaymentRequest {
  if (!isPlainObject(raw)) {
    throw new ValidationDomainError("RegisterPayment payload must be an object.");
  }
  rejectUnknownFields(raw, registerPaymentAllowedKeys, "RegisterPayment");
  assertString(raw.orderId, "orderId");
  if (raw.method !== "cash" && raw.method !== "transfer") {
    throw new ValidationDomainError("method must be cash or transfer.");
  }
  return {
    orderId: raw.orderId,
    method: raw.method
  };
}

function validateSelectionItem(raw: unknown, index: number): SelectionItem {
  if (!isPlainObject(raw)) {
    throw new ValidationDomainError(`selection[${index}] must be an object.`);
  }
  rejectUnknownFields(raw, selectionAllowedKeys, `selection[${index}]`);
  assertString(raw.photoId, `selection[${index}].photoId`);
  assertNumber(raw.quantity, `selection[${index}].quantity`);
  return {
    photoId: raw.photoId,
    quantity: raw.quantity
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function assertString(value: unknown, fieldName: string): asserts value is string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new ValidationDomainError(`${fieldName} must be a non-empty string.`, { fieldName });
  }
}

function assertNumber(value: unknown, fieldName: string): asserts value is number {
  if (typeof value !== "number" || Number.isNaN(value)) {
    throw new ValidationDomainError(`${fieldName} must be a valid number.`, { fieldName });
  }
}

function rejectUnknownFields(
  raw: Record<string, unknown>,
  allowedKeys: string[],
  context: string
): void {
  const unknown = Object.keys(raw).filter((key) => !allowedKeys.includes(key));
  if (unknown.length > 0) {
    throw new ValidationDomainError(`${context} includes unknown fields.`, { unknown });
  }
}
