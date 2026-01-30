import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  Body,
  HttpCode,
  HttpStatus,
  Logger,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UpdateService } from '../service/update.service';
import { UploadVersionDto } from '../dto';
import { ApiKeyGuard } from '../../../shared/guards/api-key.guard';
import * as multer from 'multer';
import * as fs from 'fs';
import * as path from 'path';

@Controller('api/update/upload')
@UseGuards(ApiKeyGuard)
export class UploadController {
  private readonly logger = new Logger(UploadController.name);

  constructor(private readonly updateService: UpdateService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: multer.diskStorage({
        destination: (req, file, cb) => {
          const uploadPath = path.join(process.cwd(), 'uploads');
          if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
          }
          cb(null, uploadPath);
        },
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
        },
      }),
      limits: {
        fileSize: 500 * 1024 * 1024, // 500MB max
      },
    }),
  )
  async uploadVersion(
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: UploadVersionDto,
  ) {
    this.logger.log(`Upload version request: ${JSON.stringify(dto)}`);

    if (!file) {
      throw new BadRequestException('File is required');
    }

    try {
      const result = await this.updateService.uploadVersion(dto, file.path);
      
      // Clean up uploaded file after processing
      fs.unlinkSync(file.path);

      return {
        success: true,
        message: 'Version uploaded successfully',
        data: result,
      };
    } catch (error) {
      // Clean up uploaded file on error
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
      throw error;
    }
  }
}

