import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { MediaAssetType } from '@prisma/client';

export class CreateInspirationItemDto {
  @IsString()
  url: string;

  @IsOptional()
  @IsUUID()
  mediaId?: string | null;

  @IsOptional()
  @IsEnum(MediaAssetType)
  type?: MediaAssetType;

  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;
}

export class UpdateInspirationItemDto {
  @IsOptional()
  @IsString()
  url?: string;

  @IsOptional()
  @IsUUID()
  mediaId?: string | null;

  @IsOptional()
  @IsEnum(MediaAssetType)
  type?: MediaAssetType;

  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;
}

export class ReorderInspirationDto {
  @IsUUID('4', { each: true })
  orderedIds: string[];
}

export class ToggleInspirationPublishedDto {
  @IsBoolean()
  isPublished: boolean;
}
