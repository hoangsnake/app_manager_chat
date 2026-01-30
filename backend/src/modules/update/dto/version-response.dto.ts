import { Platform } from '../../../shared/enums';

export class VersionResponseDto {
  id: string;
  version: string;
  platform: Platform;
  checksum: string;
  isMandatory: boolean;
  releaseNotes: string;
  fileSize: number;
  downloadUrl?: string;
  createdAt: Date;
}

export class CheckUpdateResponseDto {
  hasUpdate: boolean;
  latestVersion?: VersionResponseDto;
  currentVersion: string;
  isMandatory?: boolean;
}

export class PubListResponseDto {
  versions: VersionResponseDto[];
  total: number;
  limit: number;
  offset: number;
}

