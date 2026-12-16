import { ArrayMaxSize, IsArray, IsBoolean, IsEnum, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { IncidenceType } from '../common/enums';

export const STATUSES = ['OPEN', 'IN_PROGRESS', 'ESCALATED', 'RESOLVED', 'CLOSED', 'REJECTED'];

export class CreateIncidentDto {
  @IsString() @IsNotEmpty()
  orderId: string;

  @IsEnum(IncidenceType)
  type: IncidenceType;

  @IsString() @IsNotEmpty() @MaxLength(2000)
  description: string;

  @IsOptional() @IsArray() @ArrayMaxSize(5) @IsString({ each: true })
  attachments?: string[];
}

export class UpdateIncidentStatusDto {
  @IsIn(STATUSES)
  status: string;

  @IsOptional() @IsString() @MaxLength(2000)
  adminNotes?: string;
}

export class IncidentResponseDto {
  @IsString() @IsNotEmpty() @MaxLength(2000)
  message: string;

  @IsOptional() @IsBoolean()
  isInternal?: boolean;

  @IsOptional() @IsArray() @ArrayMaxSize(5) @IsString({ each: true })
  attachments?: string[];
}

export class EscalateDto {
  @IsString() @IsNotEmpty() @MaxLength(500)
  reason: string;
}

export class AutoCloseDto {
  @IsOptional() @IsInt() @Min(1) @Max(8760)
  hoursInactive?: number;
}
