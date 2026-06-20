import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LanguagesService } from '../languages/languages.service';
import { CreateTestimonialDto, UpdateTestimonialDto } from './dto/testimonial.dto';
import { mapTranslation } from '../common/translation.util';

@Injectable()
export class TestimonialsService {
  constructor(
    private prisma: PrismaService,
    private languages: LanguagesService,
  ) {}

  async findAll(lang: string, publishedOnly = true) {
    await this.languages.validateLanguageCode(lang);
    const items = await this.prisma.testimonial.findMany({
      where: publishedOnly ? { isPublished: true } : undefined,
      include: { translations: true },
      orderBy: { sortOrder: 'asc' },
    });
    return items.map((item) => this.localize(item, lang));
  }

  async findOne(id: string) {
    const item = await this.prisma.testimonial.findUnique({
      where: { id },
      include: { translations: true },
    });
    if (!item) throw new NotFoundException('Testimonial not found');
    return item;
  }

  async create(dto: CreateTestimonialDto) {
    for (const t of dto.translations) {
      await this.languages.validateLanguageCode(t.languageCode);
    }
    return this.prisma.testimonial.create({
      data: {
        avatar: dto.avatar,
        rating: dto.rating ?? 5,
        sortOrder: dto.sortOrder ?? 0,
        isPublished: dto.isPublished ?? false,
        translations: {
          create: dto.translations.map((t) => ({
            languageCode: t.languageCode,
            clientName: t.clientName,
            clientTitle: t.clientTitle,
            content: t.content,
          })),
        },
      },
      include: { translations: true },
    });
  }

  async update(id: string, dto: UpdateTestimonialDto) {
    await this.findOne(id);
    if (dto.translations) {
      for (const t of dto.translations) {
        await this.languages.validateLanguageCode(t.languageCode);
      }
      await this.prisma.testimonialTranslation.deleteMany({ where: { testimonialId: id } });
    }
    return this.prisma.testimonial.update({
      where: { id },
      data: {
        avatar: dto.avatar,
        rating: dto.rating,
        sortOrder: dto.sortOrder,
        isPublished: dto.isPublished,
        translations: dto.translations
          ? {
              create: dto.translations.map((t) => ({
                languageCode: t.languageCode,
                clientName: t.clientName,
                clientTitle: t.clientTitle,
                content: t.content,
              })),
            }
          : undefined,
      },
      include: { translations: true },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.testimonial.delete({ where: { id } });
  }

  private localize(
    item: {
      id: string;
      avatar: string | null;
      rating: number;
      translations: Array<{
        languageCode: string;
        clientName: string;
        clientTitle: string | null;
        content: string;
      }>;
    },
    lang: string,
  ) {
    const t = mapTranslation(item.translations, lang)!;
    return {
      id: item.id,
      avatar: item.avatar,
      rating: item.rating,
      clientName: t.clientName,
      clientTitle: t.clientTitle,
      content: t.content,
    };
  }
}
