import { Module } from '@nestjs/common';
import { HeroService } from './hero.service';
import { HeroController } from './hero.controller';
import { LanguagesModule } from '../languages/languages.module';

@Module({
  imports: [LanguagesModule],
  controllers: [HeroController],
  providers: [HeroService],
})
export class HeroModule {}
