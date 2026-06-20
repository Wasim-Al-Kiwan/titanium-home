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
import { CollectionsService } from './collections.service';
import {
  CreateCollectionDto,
  UpdateCollectionDto,
  ReorderCategoriesDto,
  DeleteCategoryDto,
  ToggleActiveDto,
  ToggleFeaturedDto,
} from './dto/collection.dto';
import { Public } from '../auth/public.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('collections')
export class CollectionsController {
  constructor(private readonly collectionsService: CollectionsService) {}

  @Public()
  @Get()
  findAll(
    @Query('lang') lang = 'en',
    @Query('featured') featured?: string,
  ) {
    return this.collectionsService.findAll(lang, true, featured === 'true');
  }

  @Public()
  @Get('slug/:slug')
  findBySlug(@Param('slug') slug: string, @Query('lang') lang = 'en') {
    return this.collectionsService.findBySlug(slug, lang);
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/list')
  findAllAdminList(
    @Query('search') search?: string,
    @Query('status') status?: 'all' | 'active' | 'inactive',
    @Query('sort') sort?: 'order' | 'name' | 'items',
  ) {
    return this.collectionsService.findAllAdminList({ search, status, sort });
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/all')
  findAllAdmin(@Query('lang') lang = 'en') {
    return this.collectionsService.findAll(lang, false);
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/:id')
  findOne(@Param('id') id: string) {
    return this.collectionsService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() dto: CreateCollectionDto) {
    return this.collectionsService.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('reorder')
  reorder(@Body() dto: ReorderCategoriesDto) {
    return this.collectionsService.reorder(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/toggle-featured')
  toggleFeatured(@Param('id') id: string, @Body() dto: ToggleFeaturedDto) {
    return this.collectionsService.toggleFeatured(id, dto.isFeatured);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/toggle-active')
  toggleActive(@Param('id') id: string, @Body() dto: ToggleActiveDto) {
    return this.collectionsService.toggleActive(id, dto.isActive);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateCollectionDto) {
    return this.collectionsService.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string, @Body() dto: DeleteCategoryDto) {
    return this.collectionsService.remove(id, dto);
  }
}

@Controller('categories')
export class CategoriesController {
  constructor(private readonly collectionsService: CollectionsService) {}

  @Public()
  @Get()
  findAll(
    @Query('lang') lang = 'en',
    @Query('featured') featured?: string,
  ) {
    return this.collectionsService.findAll(lang, true, featured === 'true');
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/list')
  findAllAdminList(
    @Query('search') search?: string,
    @Query('status') status?: 'all' | 'active' | 'inactive',
    @Query('sort') sort?: 'order' | 'name' | 'items',
  ) {
    return this.collectionsService.findAllAdminList({ search, status, sort });
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/:id')
  findOne(@Param('id') id: string) {
    return this.collectionsService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() dto: CreateCollectionDto) {
    return this.collectionsService.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('reorder')
  reorder(@Body() dto: ReorderCategoriesDto) {
    return this.collectionsService.reorder(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/toggle-featured')
  toggleFeatured(@Param('id') id: string, @Body() dto: ToggleFeaturedDto) {
    return this.collectionsService.toggleFeatured(id, dto.isFeatured);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/toggle-active')
  toggleActive(@Param('id') id: string, @Body() dto: ToggleActiveDto) {
    return this.collectionsService.toggleActive(id, dto.isActive);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateCollectionDto) {
    return this.collectionsService.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string, @Body() dto: DeleteCategoryDto) {
    return this.collectionsService.remove(id, dto);
  }
}
