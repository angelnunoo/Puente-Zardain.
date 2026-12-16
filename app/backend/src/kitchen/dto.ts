import { IsIn } from 'class-validator';

export class SetKitchenStatusDto {
  @IsIn(['open', 'closed', 'saturated'])
  status: string;
}
