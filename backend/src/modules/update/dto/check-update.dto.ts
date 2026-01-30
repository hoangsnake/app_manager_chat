import { IsString, IsEnum, IsNotEmpty } from 'class-validator';
import { Platform } from '../../../shared/enums';

export class CheckUpdateDto {
  @IsString()
  @IsNotEmpty()
  currentVersion: string;

  @IsEnum(Platform)
  @IsNotEmpty()
  platform: Platform;
}

