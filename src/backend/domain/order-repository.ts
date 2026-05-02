import type { OrderStatus } from "../../shared/contracts/v1/index.ts";

export interface StoredOrder {
  orderId: string;
  sessionId: string;
  idempotencyKey: string;
  totalCopies: number;
  totalCents: number;
  status: OrderStatus;
  createdAtLocal: string;
  printConfirmed: boolean;
}

export interface OrderRepository {
  findByIdempotencyKey(idempotencyKey: string): Promise<StoredOrder | null>;
  findByOrderId(orderId: string): Promise<StoredOrder | null>;
  save(order: StoredOrder): Promise<void>;
}

export class InMemoryOrderRepository implements OrderRepository {
  private readonly byIdempotencyKey = new Map<string, StoredOrder>();
  private readonly byOrderId = new Map<string, StoredOrder>();

  public async findByIdempotencyKey(idempotencyKey: string): Promise<StoredOrder | null> {
    return this.byIdempotencyKey.get(idempotencyKey) ?? null;
  }

  public async findByOrderId(orderId: string): Promise<StoredOrder | null> {
    return this.byOrderId.get(orderId) ?? null;
  }

  public async save(order: StoredOrder): Promise<void> {
    this.byIdempotencyKey.set(order.idempotencyKey, order);
    this.byOrderId.set(order.orderId, order);
  }
}
