import { IsString, IsEnum, IsNotEmpty, IsBoolean, IsOptional } from 'class-validator';
import { Platform } from '../../../shared/enums';
import { Transform } from 'class-transformer';

export class UploadVersionDto {
  @IsString()
  @IsNotEmpty()
  version: string;

  @IsEnum(Platform)
  @IsNotEmpty()
  platform: Platform;

  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  @IsOptional()
  isMandatory?: boolean = false;

  @IsString()
  @IsOptional()
  releaseNotes?: string = '';
}

