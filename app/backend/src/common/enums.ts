import { OrderStatus, Role } from '@prisma/client';

export { OrderStatus, Role };

export enum PaymentStatus {
  PENDING = 'PENDING',
  SUCCEEDED = 'SUCCEEDED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

export enum PaymentMethod {
  CARD = 'CARD',
  CASH = 'CASH',
}

export enum ShiftType {
  LUNCH = 1,
  DINNER = 2,
}

export enum IncidenceType {
  ORDER_LATE = 'ORDER_LATE',
  WRONG_ORDER = 'WRONG_ORDER',
  QUALITY_ISSUE = 'QUALITY_ISSUE',
  MISSING_ITEM = 'MISSING_ITEM',
  OTHER = 'OTHER',
}

export enum ReportPeriod {
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
  YEARLY = 'YEARLY',
}
