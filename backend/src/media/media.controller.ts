import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  Body,
  Query,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { MediaService } from './media.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('media')
@UseGuards(JwtAuthGuard)
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  upload(
    @UploadedFile() file: Express.Multer.File,
    @Body('alt') alt?: string,
  ) {
    return this.mediaService.uploadFile(file, alt);
  }

  @Post('upload-multiple')
  @UseInterceptors(FilesInterceptor('files', 20))
  uploadMultiple(
    @UploadedFiles() files: Express.Multer.File[],
    @Body('alt') alt?: string,
  ) {
    return this.mediaService.uploadFiles(files, alt);
  }

  @Get()
  findAll(
    @Query('search') search?: string,
    @Query('type') type?: 'image' | 'video' | 'all',
  ) {
    return this.mediaService.findAll({ search, type });
  }

  @Get(':id/usage')
  getUsage(@Param('id') id: string) {
    return this.mediaService.getUsage(id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.mediaService.findOne(id);
  }

  @Patch(':id/alt')
  updateAlt(@Param('id') id: string, @Body('alt') alt: string) {
    return this.mediaService.updateAlt(id, alt ?? '');
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.mediaService.remove(id);
  }
}
