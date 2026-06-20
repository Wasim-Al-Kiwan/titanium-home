import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { LanguagesModule } from './languages/languages.module';
import { CollectionsModule } from './collections/collections.module';
import { FurnitureModule } from './furniture/furniture.module';
import { ProjectsModule } from './projects/projects.module';
import { TestimonialsModule } from './testimonials/testimonials.module';
import { ContactModule } from './contact/contact.module';
import { MediaModule } from './media/media.module';
import { HeroModule } from './hero/hero.module';
import { InspirationModule } from './inspiration/inspiration.module';
import { I18nModule } from './i18n/i18n.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    LanguagesModule,
    CollectionsModule,
    FurnitureModule,
    ProjectsModule,
    TestimonialsModule,
    ContactModule,
    MediaModule,
    HeroModule,
    InspirationModule,
    I18nModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
