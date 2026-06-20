import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { InspirationService } from './inspiration.service';
import {
  CreateInspirationItemDto,
  UpdateInspirationItemDto,
  ReorderInspirationDto,
  ToggleInspirationPublishedDto,
} from './dto/inspiration.dto';
import { Public } from '../auth/public.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('inspiration')
export class InspirationController {
  constructor(private readonly inspirationService: InspirationService) {}

  @Public()
  @Get()
  findAll() {
    return this.inspirationService.findAll(true);
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/all')
  findAllAdmin() {
    return this.inspirationService.findAllAdmin();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/:id')
  findOne(@Param('id') id: string) {
    return this.inspirationService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() dto: CreateInspirationItemDto) {
    return this.inspirationService.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('reorder')
  reorder(@Body() dto: ReorderInspirationDto) {
    return this.inspirationService.reorder(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/toggle-published')
  togglePublished(
    @Param('id') id: string,
    @Body() dto: ToggleInspirationPublishedDto,
  ) {
    return this.inspirationService.togglePublished(id, dto.isPublished);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateInspirationItemDto) {
    return this.inspirationService.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.inspirationService.remove(id);
  }
}
