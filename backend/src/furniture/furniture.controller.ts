import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { FurnitureService } from './furniture.service';
import { CreateFurnitureDto, UpdateFurnitureDto } from './dto/furniture.dto';
import { Public } from '../auth/public.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('furniture')
export class FurnitureController {
  constructor(private readonly furnitureService: FurnitureService) {}

  @Public()
  @Get()
  findAll(@Query('lang') lang = 'en') {
    return this.furnitureService.findAll(lang, true);
  }

  @Public()
  @Get('slug/:slug')
  findBySlug(@Param('slug') slug: string, @Query('lang') lang = 'en') {
    return this.furnitureService.findBySlug(slug, lang);
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/all')
  findAllAdmin(@Query('lang') lang = 'en') {
    return this.furnitureService.findAll(lang, false);
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/:id')
  findOne(@Param('id') id: string) {
    return this.furnitureService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() dto: CreateFurnitureDto) {
    return this.furnitureService.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateFurnitureDto) {
    return this.furnitureService.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.furnitureService.remove(id);
  }
}
