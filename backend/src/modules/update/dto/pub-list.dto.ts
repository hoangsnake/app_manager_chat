import { IsEnum, IsOptional, IsInt, Min } from 'class-validator';
import { Platform } from '../../../shared/enums';
import { Type } from 'class-transformer';

export class PubListDto {
  @IsEnum(Platform)
  @IsOptional()
  platform?: Platform;

  @IsInt()
  @Min(1)
  @Type(() => Number)
  @IsOptional()
  limit?: number = 10;

  @IsInt()
  @Min(0)
  @Type(() => Number)
  @IsOptional()
  offset?: number = 0;
}

