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
import { HeroService } from './hero.service';
import {
  CreateHeroSlideDto,
  UpdateHeroSlideDto,
  ReorderHeroSlidesDto,
  ToggleHeroPublishedDto,
} from './dto/hero.dto';
import { Public } from '../auth/public.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('hero')
export class HeroController {
  constructor(private readonly heroService: HeroService) {}

  @Public()
  @Get()
  findAll(@Query('lang') lang = 'en') {
    return this.heroService.findAll(lang, true);
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/all')
  findAllAdmin() {
    return this.heroService.findAllAdmin();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/:id')
  findOne(@Param('id') id: string) {
    return this.heroService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() dto: CreateHeroSlideDto) {
    return this.heroService.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('reorder')
  reorder(@Body() dto: ReorderHeroSlidesDto) {
    return this.heroService.reorder(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/toggle-published')
  togglePublished(
    @Param('id') id: string,
    @Body() dto: ToggleHeroPublishedDto,
  ) {
    return this.heroService.togglePublished(id, dto.isPublished);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateHeroSlideDto) {
    return this.heroService.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.heroService.remove(id);
  }
}
