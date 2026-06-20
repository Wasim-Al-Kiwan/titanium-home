import { IsString, IsOptional, MaxLength, MinLength } from 'class-validator';

export class TranslationInputDto {
  @IsString()
  @MinLength(2)
  languageCode: string;

  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  slug?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  shortDescription?: string;

  @IsOptional()
  @IsString()
  story?: string;

  @IsOptional()
  @IsString()
  metaTitle?: string;

  @IsOptional()
  @IsString()
  metaDescription?: string;
}

export class TestimonialTranslationInputDto {
  @IsString()
  languageCode: string;

  @IsString()
  clientName: string;

  @IsOptional()
  @IsString()
  clientTitle?: string;

  @IsString()
  content: string;
}

export class HeroTranslationInputDto {
  @IsString()
  languageCode: string;

  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  subtitle?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  ctaText?: string;
}
