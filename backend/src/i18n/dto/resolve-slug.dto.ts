import { IsIn, IsOptional, IsString } from 'class-validator';

export const CONTENT_TYPES = ['products', 'projects', 'categories'] as const;
export type ContentType = (typeof CONTENT_TYPES)[number];

export class ResolveSlugQueryDto {
  @IsIn(CONTENT_TYPES)
  type: ContentType;

  @IsString()
  slug: string;

  @IsOptional()
  @IsString()
  lang?: string;

  @IsOptional()
  @IsString()
  fromLang?: string;

  @IsOptional()
  @IsString()
  toLang?: string;
}
