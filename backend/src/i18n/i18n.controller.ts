import { Controller, Get, Query } from '@nestjs/common';
import { Public } from '../auth/public.decorator';
import { I18nService } from './i18n.service';
import { ResolveSlugQueryDto } from './dto/resolve-slug.dto';

@Controller('i18n')
export class I18nController {
  constructor(private readonly i18nService: I18nService) {}

  @Public()
  @Get('resolve')
  resolve(@Query() query: ResolveSlugQueryDto) {
    return this.i18nService.resolveSlug(query.type, query.slug, {
      lang: query.lang,
      fromLang: query.fromLang,
      toLang: query.toLang,
    });
  }
}
