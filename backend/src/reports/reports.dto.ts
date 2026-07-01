import { IsString, IsNotEmpty, IsDateString } from 'class-validator';

export class GenerateReportDto {
  @IsString()
  @IsNotEmpty()
  type: string; // WEEKLY, MONTHLY, YEARLY

  @IsDateString()
  fromDate: string;

  @IsDateString()
  toDate: string;
}
