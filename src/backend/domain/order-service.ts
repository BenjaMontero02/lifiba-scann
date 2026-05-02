import { CONTRACT_VERSION, type CreateOrderRequest, type CreateOrderResponse, type RegisterPaymentRequest, type RegisterPaymentResponse } from "../../shared/contracts/v1/index.ts";
import {
  OrderAlreadyPaidError,
  OrderDuplicateError,
  OrderNotFoundError,
  PaymentNotAllowedError,
  ValidationDomainError
} from "./errors.ts";
import type { OrderRepository, StoredOrder } from "./order-repository.ts";

export class OrderService {
  private readonly repository: OrderRepository;

  public constructor(repository: OrderRepository) {
    this.repository = repository;
  }

  public async createOrder(request: CreateOrderRequest): Promise<CreateOrderResponse> {
    this.validateCreateOrderRequest(request);
    const duplicated = await this.repository.findByIdempotencyKey(request.idempotencyKey);
    if (duplicated) {
      throw new OrderDuplicateError(request.idempotencyKey);
    }

    const totalCopies = request.selection.reduce((sum, item) => sum + item.quantity, 0);
    const order: StoredOrder = {
      orderId: buildOrderId(request.idempotencyKey),
      sessionId: request.sessionId,
      idempotencyKey: request.idempotencyKey,
      totalCopies,
      totalCents: totalCopies * request.pricePerPhotoCents,
      status: "created",
      createdAtLocal: nowIsoLocal(),
      printConfirmed: false
    };

    await this.repository.save(order);

    return {
      version: CONTRACT_VERSION,
      orderId: order.orderId,
      status: order.status,
      totalCopies: order.totalCopies,
      totalCents: order.totalCents,
      createdAtLocal: order.createdAtLocal
    };
  }

  public async registerPayment(request: RegisterPaymentRequest): Promise<RegisterPaymentResponse> {
    const order = await this.repository.findByOrderId(request.orderId);
    if (!order) {
      throw new OrderNotFoundError(request.orderId);
    }
    if (order.status === "paid") {
      throw new OrderAlreadyPaidError(order.orderId);
    }
    if (!order.printConfirmed) {
      throw new PaymentNotAllowedError(order.orderId);
    }

    order.status = "paid";
    await this.repository.save(order);
    return {
      version: CONTRACT_VERSION,
      orderId: order.orderId,
      status: "paid",
      paidAtLocal: nowIsoLocal()
    };
  }

  private validateCreateOrderRequest(request: CreateOrderRequest): void {
    if (request.selection.length === 0) {
      throw new ValidationDomainError("Selection must include at least one item.");
    }
    if (request.selection.some((item) => item.quantity < 1)) {
      throw new ValidationDomainError("Quantity must be >= 1.");
    }
    if (request.pricePerPhotoCents < 1) {
      throw new ValidationDomainError("Price per photo must be >= 1.");
    }
  }
}

function buildOrderId(idempotencyKey: string): string {
  const trimmed = idempotencyKey.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 12);
  const hash = [...idempotencyKey].reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const suffix = hash.toString(36).padStart(6, "0").slice(0, 6);
  return `ord_${trimmed}_${suffix}`;
}

function nowIsoLocal(): string {
  return new Date().toISOString();
}
