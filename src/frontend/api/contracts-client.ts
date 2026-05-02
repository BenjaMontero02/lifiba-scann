import {
  type CreateOrderRequest,
  type CreateOrderResponse,
  type ErrorEnvelope,
  type RegisterPaymentRequest,
  type RegisterPaymentResponse
} from "../../shared/contracts/v1/index.ts";

export class ContractsApiClient {
  private readonly baseUrl: string;

  public constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  public async createOrder(request: CreateOrderRequest): Promise<CreateOrderResponse | ErrorEnvelope> {
    return this.post<CreateOrderResponse>("/v1/orders", request);
  }

  public async registerPayment(
    request: RegisterPaymentRequest
  ): Promise<RegisterPaymentResponse | ErrorEnvelope> {
    return this.post<RegisterPaymentResponse>(`/v1/orders/${request.orderId}/payment`, request);
  }

  private async post<TSuccess>(path: string, payload: unknown): Promise<TSuccess | ErrorEnvelope> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: "POST",
      headers: {
        "content-type": "application/json"
      },
      body: JSON.stringify(payload)
    });
    const body = await response.json();
    return body as TSuccess | ErrorEnvelope;
  }
}

export const ERROR_COPY: Record<string, { title: string; description: string }> = {
  VALIDATION_ERROR: {
    title: "Dato inválido",
    description: "Revisá los campos obligatorios y volvé a intentar."
  },
  ORDER_DUPLICATE: {
    title: "Orden repetida",
    description: "Ya existe una orden con la misma intención de impresión."
  },
  ORDER_NOT_FOUND: {
    title: "Orden inexistente",
    description: "La orden ya no está disponible en esta sesión."
  },
  ORDER_ALREADY_PAID: {
    title: "Orden ya cobrada",
    description: "No se puede registrar el pago dos veces."
  },
  PAYMENT_NOT_ALLOWED: {
    title: "Pago no habilitado",
    description: "Confirmá la impresión antes de cobrar."
  },
  FACE_SERVICE_TIMEOUT: {
    title: "Timeout del motor facial",
    description: "El motor tardó más de 20s. Pasá a fallback manual."
  },
  FACE_SERVICE_UNAVAILABLE: {
    title: "Servicio facial caído",
    description: "El servicio no responde. Continuá en modo degradado."
  },
  INTERNAL_ERROR: {
    title: "Error interno",
    description: "Ocurrió una falla inesperada. Reintentá en unos segundos."
  }
};
