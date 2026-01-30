import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  HttpCode,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { UpdateService } from '../service/update.service';
import {
  CheckUpdateDto,
  PubListDto,
  CheckUpdateResponseDto,
  PubListResponseDto,
} from '../dto';

@Controller('api/update')
export class UpdateController {
  private readonly logger = new Logger(UpdateController.name);

  constructor(private readonly updateService: UpdateService) {}

  @Post('check')
  @HttpCode(HttpStatus.OK)
  async checkUpdate(
    @Body() dto: CheckUpdateDto,
  ): Promise<CheckUpdateResponseDto> {
    this.logger.log(`Check update request: ${JSON.stringify(dto)}`);
    return this.updateService.checkUpdate(dto);
  }

  @Get('publist')
  @HttpCode(HttpStatus.OK)
  async pubList(@Query() dto: PubListDto): Promise<PubListResponseDto> {
    this.logger.log(`PubList request: ${JSON.stringify(dto)}`);
    return this.updateService.pubList(dto);
  }
}

// Additional controller for alternative endpoint naming convention
@Controller('updates')
export class UpdatesController {
  private readonly logger = new Logger(UpdatesController.name);

  constructor(private readonly updateService: UpdateService) {}

  @Get('published')
  @HttpCode(HttpStatus.OK)
  async getPublished(@Query() dto: PubListDto): Promise<PubListResponseDto> {
    this.logger.log(`Get published versions request: ${JSON.stringify(dto)}`);
    return this.updateService.pubList(dto);
  }

  @Post('check')
  @HttpCode(HttpStatus.OK)
  async checkForUpdate(
    @Body() dto: CheckUpdateDto,
  ): Promise<CheckUpdateResponseDto> {
    this.logger.log(`Check update request: ${JSON.stringify(dto)}`);
    return this.updateService.checkUpdate(dto);
  }
}

