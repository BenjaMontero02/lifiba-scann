import type { CreateOrderResponse, RegisterPaymentResponse } from "../../shared/contracts/v1/index.ts";
import { OrderService } from "../domain/order-service.ts";
import { mapErrorToHttp, type HttpErrorResponse } from "./error-mapper.ts";
import { validateCreateOrderDto, validateRegisterPaymentDto } from "./validation.ts";

export interface HttpOkResponse<T> {
  statusCode: number;
  body: T;
}

export type HttpControllerResponse<T> = HttpOkResponse<T> | HttpErrorResponse;

export class OrderController {
  private readonly service: OrderService;

  public constructor(service: OrderService) {
    this.service = service;
  }

  public async createOrder(rawBody: unknown, correlationId?: string): Promise<HttpControllerResponse<CreateOrderResponse>> {
    try {
      const dto = validateCreateOrderDto(rawBody);
      const payload = await this.service.createOrder(dto);
      return { statusCode: 201, body: payload };
    } catch (error) {
      return mapErrorToHttp(error, correlationId);
    }
  }

  public async registerPayment(
    rawBody: unknown,
    correlationId?: string
  ): Promise<HttpControllerResponse<RegisterPaymentResponse>> {
    try {
      const dto = validateRegisterPaymentDto(rawBody);
      const payload = await this.service.registerPayment(dto);
      return { statusCode: 200, body: payload };
    } catch (error) {
      return mapErrorToHttp(error, correlationId);
    }
  }
}
