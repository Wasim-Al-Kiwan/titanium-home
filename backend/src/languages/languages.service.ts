import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LanguagesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.language.findMany({
      where: { isActive: true },
      orderBy: { code: 'asc' },
    });
  }

  async validateLanguageCode(code: string) {
    const language = await this.prisma.language.findFirst({
      where: { code, isActive: true },
    });
    if (!language) {
      throw new BadRequestException(`Unsupported language: ${code}`);
    }
    return language;
  }

  async getDefaultLanguage() {
    const language = await this.prisma.language.findFirst({
      where: { code: 'en', isActive: true },
    });
    if (!language) {
      throw new NotFoundException('Default language not configured');
    }
    return language;
  }
}
