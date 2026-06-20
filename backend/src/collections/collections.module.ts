import { Module } from '@nestjs/common';
import { CollectionsService } from './collections.service';
import { CollectionsController, CategoriesController } from './collections.controller';
import { LanguagesModule } from '../languages/languages.module';

@Module({
  imports: [LanguagesModule],
  controllers: [CollectionsController, CategoriesController],
  providers: [CollectionsService],
  exports: [CollectionsService],
})
export class CollectionsModule {}
