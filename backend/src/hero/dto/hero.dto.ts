import {
  IsString,
  IsOptional,
  IsBoolean,
  IsInt,
  IsArray,
  ValidateNested,
  Min,
  IsUUID,
} from 'class-validator';
import { Type } from 'class-transformer';
import { HeroTranslationInputDto } from '../../common/dto/translation.dto';

export class CreateHeroSlideDto {
  @IsOptional()
  @IsString()
  image?: string | null;

  @IsOptional()
  @IsUUID()
  imageMediaId?: string | null;

  @IsOptional()
  @IsString()
  videoUrl?: string | null;

  @IsOptional()
  @IsUUID()
  videoMediaId?: string | null;

  @IsOptional()
  @IsString()
  ctaUrl?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => HeroTranslationInputDto)
  translations: HeroTranslationInputDto[];
}

export class UpdateHeroSlideDto {
  @IsOptional()
  @IsString()
  image?: string | null;

  @IsOptional()
  @IsUUID()
  imageMediaId?: string | null;

  @IsOptional()
  @IsString()
  videoUrl?: string | null;

  @IsOptional()
  @IsUUID()
  videoMediaId?: string | null;

  @IsOptional()
  @IsString()
  ctaUrl?: string | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => HeroTranslationInputDto)
  translations?: HeroTranslationInputDto[];
}

export class ReorderHeroSlidesDto {
  @IsArray()
  @IsUUID('4', { each: true })
  orderedIds: string[];
}

export class ToggleHeroPublishedDto {
  @IsBoolean()
  isPublished: boolean;
}
