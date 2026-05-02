import { ValidationDomainError } from "./errors.ts";

export type PaymentMethod = "cash" | "transfer";
export type ConfidenceLevel = "high" | "medium" | "low";
export type OperationalOrderStatus = "created" | "pending" | "printed" | "cancelled" | "paid";

export interface FaceSearchInput {
  sessionId: string;
  burstId: string;
  threshold: number;
  limit: number;
}

export interface RawFaceCandidate {
  photoId: string;
  faceScores: number[];
}

export interface FaceServiceGateway {
  search(input: FaceSearchInput): Promise<RawFaceCandidate[]>;
}

export interface FaceCandidate {
  photoId: string;
  score: number;
  confidence: ConfidenceLevel;
  multiFace: boolean;
}

export interface SelectionItem {
  photoId: string;
  quantity: number;
}

export interface SelectionSnapshotItem extends SelectionItem {
  unitPriceCents: number;
  subtotalCents: number;
  thumbnailUrl: string;
}

export interface CreatePrintOrderCommand {
  sessionId: string;
  idempotencyKey: string;
  selection: SelectionItem[];
  currentPriceByPhotoCents: Record<string, number>;
}

export interface RegisterPaymentCommand {
  orderId: string;
  method: PaymentMethod;
  amountCents: number;
}

export interface StoredOperationalOrder {
  orderId: string;
  sessionId: string;
  idempotencyKey: string;
  selectionSnapshot: SelectionSnapshotItem[];
  totalCopies: number;
  totalCents: number;
  status: OperationalOrderStatus;
  createdAtLocal: string;
  updatedAtLocal: string;
  printConfirmed: boolean;
  printConfirmedAtLocal?: string;
  paidAtLocal?: string;
  paymentMethod?: PaymentMethod;
  cancelledAtLocal?: string;
  manualAdjustmentApplied: boolean;
  eventLog: Array<{ atLocal: string; type: string; details?: Record<string, unknown> }>;
}

export interface PendingTrayItem {
  orderId: string;
  localDateTime: string;
  totalCopies: number;
  totalCents: number;
  status: "pending" | "cancelled" | "paid";
}

export interface PendingTrayDetail {
  orderId: string;
  thumbnails: string[];
}

export interface DailyPaidRecord {
  orderId: string;
  paidAtLocal: string;
  method: PaymentMethod;
  totalCents: number;
}

export interface DailyAggregationResult {
  operationalDay: string;
  totalsByMethod: Record<PaymentMethod, number>;
  paidOrders: number;
  totalCents: number;
  records: DailyPaidRecord[];
}

export interface PhotoBoothRepository {
  findOrderById(orderId: string): Promise<StoredOperationalOrder | null>;
  findOrderByIdempotencyKey(idempotencyKey: string): Promise<StoredOperationalOrder | null>;
  saveOrder(order: StoredOperationalOrder): Promise<void>;
  listOrders(): Promise<StoredOperationalOrder[]>;
}

export class InMemoryPhotoBoothRepository implements PhotoBoothRepository {
  private readonly byOrderId = new Map<string, StoredOperationalOrder>();
  private readonly byIdempotencyKey = new Map<string, StoredOperationalOrder>();

  public async findOrderById(orderId: string): Promise<StoredOperationalOrder | null> {
    return this.byOrderId.get(orderId) ?? null;
  }

  public async findOrderByIdempotencyKey(idempotencyKey: string): Promise<StoredOperationalOrder | null> {
    return this.byIdempotencyKey.get(idempotencyKey) ?? null;
  }

  public async saveOrder(order: StoredOperationalOrder): Promise<void> {
    this.byOrderId.set(order.orderId, order);
    this.byIdempotencyKey.set(order.idempotencyKey, order);
  }

  public async listOrders(): Promise<StoredOperationalOrder[]> {
    return [...this.byOrderId.values()];
  }
}

export interface PrintDispatchAdapter {
  dispatch(order: StoredOperationalOrder): Promise<{ ok: boolean }>;
}

export interface Clock {
  now(): Date;
}

class SystemClock implements Clock {
  public now(): Date {
    return new Date();
  }
}

export interface PhotoBoothServiceOptions {
  maxCopiesPerPhoto?: number;
  faceServiceTimeoutMs?: number;
  clock?: Clock;
}

export class PhotoBoothService {
  private readonly repository: PhotoBoothRepository;
  private readonly maxCopiesPerPhoto: number;
  private readonly faceServiceTimeoutMs: number;
  private readonly clock: Clock;

  private activeSessionId: string | null = null;
  private previewWindowOpen = false;
  private degradedMode = false;
  private degradedReason: "timeout" | "camera" | "service" | null = null;
  private degradedNoticeShown = false;
  private manualFallbackContext: { active: boolean; filterDay?: string; selectedPhotoIds: string[] } = {
    active: false,
    selectedPhotoIds: []
  };
  private identityConfirmed = false;
  private lastCandidates: FaceCandidate[] = [];

  public constructor(repository: PhotoBoothRepository, options: PhotoBoothServiceOptions = {}) {
    this.repository = repository;
    this.maxCopiesPerPhoto = options.maxCopiesPerPhoto ?? 20;
    this.faceServiceTimeoutMs = options.faceServiceTimeoutMs ?? 20_000;
    this.clock = options.clock ?? new SystemClock();
  }

  public startOpenAccessShell(sessionId: string): { openAccess: true; previewWindowOpen: true; sessionId: string } {
    if (sessionId.trim().length === 0) {
      throw new ValidationDomainError("sessionId is required.");
    }
    this.activeSessionId = sessionId;
    this.previewWindowOpen = true;
    this.identityConfirmed = false;
    this.lastCandidates = [];
    this.manualFallbackContext = { active: false, selectedPhotoIds: [] };
    return {
      openAccess: true,
      previewWindowOpen: true,
      sessionId
    };
  }

  public resetSessionAfterPrintCompletion(): { reset: true; previousSessionId: string | null } {
    const previousSessionId = this.activeSessionId;
    this.activeSessionId = null;
    this.previewWindowOpen = false;
    this.identityConfirmed = false;
    this.lastCandidates = [];
    this.degradedMode = false;
    this.degradedReason = null;
    this.degradedNoticeShown = false;
    this.manualFallbackContext = { active: false, selectedPhotoIds: [] };
    return { reset: true, previousSessionId };
  }

  public async runFaceSearch(
    input: FaceSearchInput,
    gateway: FaceServiceGateway
  ): Promise<{ candidates: FaceCandidate[]; degradedMode: boolean }> {
    this.assertSession(input.sessionId);
    this.assertThresholdAndLimit(input.threshold, input.limit);

    try {
      const raw = await this.withTimeout(gateway.search(input), this.faceServiceTimeoutMs);
      const ranked = rankCandidates(raw, input.threshold, input.limit);
      this.lastCandidates = ranked;
      this.identityConfirmed = false;
      this.degradedMode = false;
      this.degradedReason = null;
      this.degradedNoticeShown = false;
      return { candidates: ranked, degradedMode: false };
    } catch (error) {
      this.degradedMode = true;
      this.degradedNoticeShown = true;
      const message = error instanceof Error ? error.message.toLowerCase() : "";
      this.degradedReason = message.includes("camera") ? "camera" : message.includes("timeout") ? "timeout" : "service";
      this.manualFallbackContext = {
        active: true,
        filterDay: operationalDayFromTimestamp(toBuenosAiresLocalTimestamp(this.clock.now())),
        selectedPhotoIds: []
      };
      return { candidates: [], degradedMode: true };
    }
  }

  public getDegradedModeState(): {
    active: boolean;
    reason: "timeout" | "camera" | "service" | null;
    notificationShown: boolean;
    manualFallbackActive: boolean;
  } {
    return {
      active: this.degradedMode,
      reason: this.degradedReason,
      notificationShown: this.degradedNoticeShown,
      manualFallbackActive: this.manualFallbackContext.active
    };
  }

  public retryCamera(): { resumedFaceScan: true } {
    this.degradedMode = false;
    this.degradedReason = null;
    this.degradedNoticeShown = false;
    this.manualFallbackContext = { active: false, selectedPhotoIds: [] };
    return { resumedFaceScan: true };
  }

  public confirmIdentityManually(): { confirmed: true } {
    this.identityConfirmed = true;
    return { confirmed: true };
  }

  public buildSelectionSummary(selection: SelectionItem[]): {
    totalCopies: number;
    items: SelectionItem[];
  } {
    this.ensureIdentityConfirmed();
    if (selection.length === 0) {
      throw new ValidationDomainError("Selection must include at least one item.");
    }

    const items = selection.map((item) => {
      if (item.quantity < 1 || item.quantity > this.maxCopiesPerPhoto) {
        throw new ValidationDomainError(
          `Quantity for ${item.photoId} must be between 1 and ${this.maxCopiesPerPhoto}.`
        );
      }
      return {
        photoId: item.photoId,
        quantity: item.quantity
      };
    });

    const totalCopies = items.reduce((sum, item) => sum + item.quantity, 0);
    return { totalCopies, items };
  }

  public async createPrintOrder(
    command: CreatePrintOrderCommand
  ): Promise<{ order: StoredOperationalOrder; deduplicated: boolean }> {
    this.assertSession(command.sessionId);
    this.ensureIdentityConfirmed();

    const existing = await this.repository.findOrderByIdempotencyKey(command.idempotencyKey);
    if (existing) {
      return { order: existing, deduplicated: true };
    }

    const validatedSelection = this.buildSelectionSummary(command.selection).items;
    const snapshot = validatedSelection.map((item) => {
      const unitPriceCents = command.currentPriceByPhotoCents[item.photoId];
      if (!Number.isInteger(unitPriceCents) || unitPriceCents < 1) {
        throw new ValidationDomainError(`Missing valid price for ${item.photoId}.`);
      }
      return {
        photoId: item.photoId,
        quantity: item.quantity,
        unitPriceCents,
        subtotalCents: unitPriceCents * item.quantity,
        thumbnailUrl: buildThumbnailUrl(item.photoId)
      };
    });

    const totalCopies = snapshot.reduce((sum, item) => sum + item.quantity, 0);
    const totalCents = snapshot.reduce((sum, item) => sum + item.subtotalCents, 0);
    const nowLocal = toBuenosAiresLocalTimestamp(this.clock.now());

    const order: StoredOperationalOrder = {
      orderId: buildOrderId(command.idempotencyKey),
      sessionId: command.sessionId,
      idempotencyKey: command.idempotencyKey,
      selectionSnapshot: snapshot,
      totalCopies,
      totalCents,
      status: "created",
      createdAtLocal: nowLocal,
      updatedAtLocal: nowLocal,
      printConfirmed: false,
      manualAdjustmentApplied: false,
      eventLog: [
        {
          atLocal: nowLocal,
          type: "order_created",
          details: {
            totalCents,
            totalCopies
          }
        }
      ]
    };

    await this.repository.saveOrder(order);
    return { order, deduplicated: false };
  }

  public async dispatchPrint(
    orderId: string,
    adapter: PrintDispatchAdapter
  ): Promise<{ status: OperationalOrderStatus }> {
    const order = await this.getRequiredOrder(orderId);
    if (order.status === "cancelled" || order.status === "paid") {
      throw new ValidationDomainError("Only active orders can be dispatched.");
    }

    const result = await adapter.dispatch(order);
    const nowLocal = toBuenosAiresLocalTimestamp(this.clock.now());

    if (result.ok) {
      order.status = "printed";
      order.printConfirmed = true;
      order.printConfirmedAtLocal = nowLocal;
      appendOrderEvent(order, "print_confirmed", nowLocal);
    } else {
      order.status = "pending";
      order.printConfirmed = false;
      appendOrderEvent(order, "print_pending", nowLocal);
    }

    order.updatedAtLocal = nowLocal;
    await this.repository.saveOrder(order);

    return { status: order.status };
  }

  public async retryDispatch(orderId: string, adapter: PrintDispatchAdapter): Promise<{ status: OperationalOrderStatus }> {
    const order = await this.getRequiredOrder(orderId);
    if (order.status !== "pending") {
      throw new ValidationDomainError("Retry is only available for pending orders.");
    }
    return this.dispatchPrint(orderId, adapter);
  }

  public async confirmPrintManually(orderId: string): Promise<{ status: "printed" }> {
    const order = await this.getRequiredOrder(orderId);
    if (order.status === "cancelled" || order.status === "paid") {
      throw new ValidationDomainError("Cannot confirm print for final orders.");
    }

    const nowLocal = toBuenosAiresLocalTimestamp(this.clock.now());
    order.status = "printed";
    order.printConfirmed = true;
    order.printConfirmedAtLocal = nowLocal;
    order.updatedAtLocal = nowLocal;
    appendOrderEvent(order, "print_confirmed_manual", nowLocal);
    await this.repository.saveOrder(order);

    return { status: "printed" };
  }

  public async registerPayment(command: RegisterPaymentCommand): Promise<{ status: "paid"; paidAtLocal: string }> {
    const order = await this.getRequiredOrder(command.orderId);

    if (command.method !== "cash" && command.method !== "transfer") {
      throw new ValidationDomainError("Unsupported payment method.");
    }
    if (!order.printConfirmed || order.status !== "printed") {
      throw new ValidationDomainError("Payment blocked until print confirmation.");
    }
    if (command.amountCents !== order.totalCents) {
      throw new ValidationDomainError("Only full payment is accepted.");
    }
    if (order.status === "paid") {
      throw new ValidationDomainError("Order already paid.");
    }

    const nowLocal = toBuenosAiresLocalTimestamp(this.clock.now());
    order.status = "paid";
    order.paymentMethod = command.method;
    order.paidAtLocal = nowLocal;
    order.updatedAtLocal = nowLocal;
    appendOrderEvent(order, "payment_registered", nowLocal, {
      method: command.method,
      amountCents: command.amountCents
    });

    await this.repository.saveOrder(order);

    return {
      status: "paid",
      paidAtLocal: nowLocal
    };
  }

  public async applyManualAdjustment(orderId: string, newTotalCents: number): Promise<{ totalCents: number }> {
    const order = await this.getRequiredOrder(orderId);
    if (order.status === "paid") {
      throw new ValidationDomainError("Manual adjustment is blocked for paid orders.");
    }
    if (!Number.isInteger(newTotalCents) || newTotalCents < 1) {
      throw new ValidationDomainError("Manual adjustment total must be >= 1.");
    }

    const nowLocal = toBuenosAiresLocalTimestamp(this.clock.now());
    order.totalCents = newTotalCents;
    order.manualAdjustmentApplied = true;
    order.updatedAtLocal = nowLocal;
    appendOrderEvent(order, "manual_adjustment", nowLocal, {
      newTotalCents
    });
    await this.repository.saveOrder(order);

    return { totalCents: order.totalCents };
  }

  public async cancelPendingOrder(orderId: string, confirmed: boolean): Promise<{ status: "cancelled" }> {
    const order = await this.getRequiredOrder(orderId);
    if (!confirmed) {
      throw new ValidationDomainError("Cancellation requires explicit confirmation.");
    }
    if (order.status !== "pending") {
      throw new ValidationDomainError("Only pending non-paid orders can be cancelled.");
    }

    const nowLocal = toBuenosAiresLocalTimestamp(this.clock.now());
    order.status = "cancelled";
    order.cancelledAtLocal = nowLocal;
    order.updatedAtLocal = nowLocal;
    appendOrderEvent(order, "order_cancelled", nowLocal);
    await this.repository.saveOrder(order);

    return { status: "cancelled" };
  }

  public async getPendingTray(page = 1, pageSize = 20): Promise<PendingTrayItem[]> {
    const all = await this.repository.listOrders();
    const filtered = all
      .filter((order) => order.status === "pending" || order.status === "cancelled" || order.status === "paid")
      .sort((a, b) => (a.updatedAtLocal < b.updatedAtLocal ? 1 : -1));

    const start = Math.max(0, (page - 1) * pageSize);
    return filtered.slice(start, start + pageSize).map((order) => ({
      orderId: order.orderId,
      localDateTime: order.updatedAtLocal,
      totalCopies: order.totalCopies,
      totalCents: order.totalCents,
      status: normalizeTrayStatus(order.status)
    }));
  }

  public async getPendingTrayDetail(orderId: string): Promise<PendingTrayDetail> {
    const order = await this.getRequiredOrder(orderId);
    return {
      orderId,
      thumbnails: order.selectionSnapshot.map((item) => item.thumbnailUrl)
    };
  }

  public canStartNewSearchWithPendingOrders(): boolean {
    return true;
  }

  public async buildDailyReport(operationalDay: string): Promise<DailyAggregationResult> {
    const all = await this.repository.listOrders();
    const records: DailyPaidRecord[] = [];

    for (const order of all) {
      if (order.status !== "paid" || !order.paidAtLocal || !order.paymentMethod) {
        continue;
      }
      if (operationalDayFromTimestamp(order.paidAtLocal) !== operationalDay) {
        continue;
      }
      records.push({
        orderId: order.orderId,
        paidAtLocal: order.paidAtLocal,
        method: order.paymentMethod,
        totalCents: order.totalCents
      });
    }

    const totalsByMethod: Record<PaymentMethod, number> = {
      cash: 0,
      transfer: 0
    };

    for (const record of records) {
      totalsByMethod[record.method] += record.totalCents;
    }

    return {
      operationalDay,
      totalsByMethod,
      paidOrders: records.length,
      totalCents: records.reduce((sum, record) => sum + record.totalCents, 0),
      records: records.sort((a, b) => (a.paidAtLocal < b.paidAtLocal ? -1 : 1))
    };
  }

  private async getRequiredOrder(orderId: string): Promise<StoredOperationalOrder> {
    const order = await this.repository.findOrderById(orderId);
    if (!order) {
      throw new ValidationDomainError(`Unknown orderId: ${orderId}`);
    }
    return order;
  }

  private assertSession(sessionId: string): void {
    if (!this.activeSessionId || this.activeSessionId !== sessionId) {
      throw new ValidationDomainError("Session is not active.");
    }
  }

  private assertThresholdAndLimit(threshold: number, limit: number): void {
    if (threshold < 0 || threshold > 1) {
      throw new ValidationDomainError("threshold must be between 0 and 1.");
    }
    if (!Number.isInteger(limit) || limit < 1) {
      throw new ValidationDomainError("limit must be an integer >= 1.");
    }
  }

  private ensureIdentityConfirmed(): void {
    if (!this.identityConfirmed) {
      throw new ValidationDomainError("Manual identity confirmation is required before selection.");
    }
  }

  private async withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
    let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        promise,
        new Promise<T>((_, reject) => {
          timeoutHandle = setTimeout(() => reject(new Error("timeout")), timeoutMs);
        })
      ]);
    } finally {
      if (timeoutHandle) {
        clearTimeout(timeoutHandle);
      }
    }
  }
}

function normalizeTrayStatus(status: OperationalOrderStatus): "pending" | "cancelled" | "paid" {
  if (status === "cancelled") {
    return "cancelled";
  }
  if (status === "paid") {
    return "paid";
  }
  return "pending";
}

function buildOrderId(idempotencyKey: string): string {
  const slug = idempotencyKey.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 12);
  const hash = [...idempotencyKey].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return `ord_${slug}_${hash.toString(36).padStart(5, "0")}`;
}

function buildThumbnailUrl(photoId: string): string {
  return `thumb://${photoId}`;
}

function rankCandidates(raw: RawFaceCandidate[], threshold: number, limit: number): FaceCandidate[] {
  return raw
    .map((candidate) => {
      const bestScore = candidate.faceScores.length > 0 ? Math.max(...candidate.faceScores) : 0;
      return {
        candidate,
        bestScore
      };
    })
    .filter((item) => item.bestScore >= threshold)
    .sort((a, b) => b.bestScore - a.bestScore)
    .slice(0, limit)
    .map((item) => ({
      photoId: item.candidate.photoId,
      score: item.bestScore,
      confidence: toConfidence(item.bestScore),
      multiFace: item.candidate.faceScores.length > 1
    }));
}

function toConfidence(score: number): ConfidenceLevel {
  if (score >= 0.85) {
    return "high";
  }
  if (score >= 0.7) {
    return "medium";
  }
  return "low";
}

function appendOrderEvent(
  order: StoredOperationalOrder,
  type: string,
  atLocal: string,
  details?: Record<string, unknown>
): void {
  order.eventLog.push({ atLocal, type, details });
}

export function toBuenosAiresLocalTimestamp(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Buenos_Aires",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes): string => {
    const part = parts.find((item) => item.type === type);
    if (!part) {
      throw new Error(`Missing date part: ${type}`);
    }
    return part.value;
  };

  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}:${get("second")}-03:00`;
}

export function operationalDayFromTimestamp(localTimestamp: string): string {
  return localTimestamp.slice(0, 10);
}
