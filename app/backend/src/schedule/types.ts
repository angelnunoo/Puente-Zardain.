import { ScheduleWindow, SpecialSchedule } from '@prisma/client';

export interface IRestaurantHours {
  regular: ScheduleWindow[];
  special: SpecialSchedule[];
  isOpenNow: boolean;
  nextOpenTime?: Date;
  nextCloseTime?: Date;
}
