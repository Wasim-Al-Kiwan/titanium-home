import { Module } from '@nestjs/common';
import { FurnitureService } from './furniture.service';
import { FurnitureController } from './furniture.controller';
import { LanguagesModule } from '../languages/languages.module';

@Module({
  imports: [LanguagesModule],
  controllers: [FurnitureController],
  providers: [FurnitureService],
})
export class FurnitureModule {}
