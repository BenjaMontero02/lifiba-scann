export const CONTRACT_VERSION = "v1.0.0" as const;

export type ConfidenceLevel = "high" | "medium" | "low";
export type OrderStatus = "created" | "pending" | "cancelled" | "paid";
export type PaymentMethod = "cash" | "transfer";

export type DomainErrorCode =
  | "VALIDATION_ERROR"
  | "ORDER_DUPLICATE"
  | "ORDER_NOT_FOUND"
  | "ORDER_ALREADY_PAID"
  | "PAYMENT_NOT_ALLOWED"
  | "FACE_SERVICE_TIMEOUT"
  | "FACE_SERVICE_UNAVAILABLE"
  | "INTERNAL_ERROR";

export interface DomainErrorPayload {
  code: DomainErrorCode;
  message: string;
  details?: Record<string, unknown>;
  correlationId?: string;
}

export interface ErrorEnvelope {
  version: typeof CONTRACT_VERSION;
  error: DomainErrorPayload;
}

export interface FaceSearchRequest {
  sessionId: string;
  burstId: string;
  threshold: number;
  limit: number;
}

export interface FaceSearchCandidate {
  photoId: string;
  score: number;
  confidence: ConfidenceLevel;
}

export interface FaceSearchResponse {
  version: typeof CONTRACT_VERSION;
  sessionId: string;
  candidates: FaceSearchCandidate[];
}

export interface SelectionItem {
  photoId: string;
  quantity: number;
}

export interface CreateOrderRequest {
  sessionId: string;
  idempotencyKey: string;
  pricePerPhotoCents: number;
  selection: SelectionItem[];
}

export interface CreateOrderResponse {
  version: typeof CONTRACT_VERSION;
  orderId: string;
  status: OrderStatus;
  totalCopies: number;
  totalCents: number;
  createdAtLocal: string;
}

export interface RegisterPaymentRequest {
  orderId: string;
  method: PaymentMethod;
}

export interface RegisterPaymentResponse {
  version: typeof CONTRACT_VERSION;
  orderId: string;
  status: "paid";
  paidAtLocal: string;
}

export interface ContractsV1 {
  version: typeof CONTRACT_VERSION;
  endpoints: {
    faceSearch: {
      request: FaceSearchRequest;
      response: FaceSearchResponse;
      error: ErrorEnvelope;
    };
    createOrder: {
      request: CreateOrderRequest;
      response: CreateOrderResponse;
      error: ErrorEnvelope;
    };
    registerPayment: {
      request: RegisterPaymentRequest;
      response: RegisterPaymentResponse;
      error: ErrorEnvelope;
    };
  };
}
