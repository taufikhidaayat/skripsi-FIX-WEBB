import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CloudinaryService } from '../common/cloudinary/cloudinary.service';
import { HandleErrors } from '../common/decorators/handle-errors.decorator';
import { MEDIA_MESSAGE } from '../common/constants/media.constant';
import { Prisma } from '@prisma/client';
import { ERROR_CODE_DATA_NOT_FOUND } from '../common/constants/status.constant';
import { generatePath } from '../common/utils/generate-path.utils';

@Injectable()
export class MediaService {
  constructor(
    private readonly cloudinaryService: CloudinaryService,
    private readonly prisma: PrismaService,
  ) {}

  @HandleErrors(MEDIA_MESSAGE.SUCCESS.CREATE, MEDIA_MESSAGE.FAILURE.CREATE)
  async createMedia(
    userId: string,
    data: {
      name: string;
      description?: string;
      sequence: string;
      mediaType: string;
      url?: string;
      linkType?: string;
      linkValue?: string;
    },
    file: Express.Multer.File,
  ) {
    const { name, description, sequence, mediaType, linkType, linkValue } =
      data;

    const sequenceNumber = parseInt(sequence);
    let imageUrlUpload = '';

    if (file) {
      imageUrlUpload =
        await this.cloudinaryService.uploadAndValidateImage(file);
    }

    return this.prisma.media.create({
      data: {
        name,
        description,
        sequence: sequenceNumber,
        mediaType,
        url: imageUrlUpload,
        createdBy: userId,
        linkType,
        linkValue,
      },
    });
  }

  @HandleErrors(MEDIA_MESSAGE.SUCCESS.RETRIEVE, MEDIA_MESSAGE.FAILURE.RETRIEVE)
  async getAllMedia(query: {
    page?: number;
    limit?: number;
    search?: string;
    sortField?: string;
    sortOrder?: 'asc' | 'desc';
    mediaType?: string;
  }) {
    const {
      page = 1,
      limit = 10,
      search = '',
      sortField = 'name',
      sortOrder = 'asc',
      mediaType,
    } = query;

    const skip = (page - 1) * limit;
    const take = Number(limit);

    const where: Prisma.MediaWhereInput = {
      AND: [
        search
          ? {
              OR: [
                {
                  name: {
                    contains: search,
                    mode: Prisma.QueryMode.insensitive,
                  },
                },
                {
                  description: {
                    contains: search,
                    mode: Prisma.QueryMode.insensitive,
                  },
                },
              ],
            }
          : {},
        mediaType
          ? {
              mediaType: {
                equals: mediaType,
              },
            }
          : {},
      ],
    };

    const orderBy: Prisma.MediaOrderByWithRelationInput = sortField
      ? { [sortField]: sortOrder }
      : { createdAt: 'desc' };

    const [media, total] = await this.prisma.$transaction([
      this.prisma.media.findMany({
        where,
        skip,
        take,
        orderBy,
      }),
      this.prisma.media.count({ where }),
    ]);

    const mediaWithPaths = media.map((item) => ({
      ...item,
      path: generatePath(item.linkType, item.linkValue),
    }));

    return {
      data: mediaWithPaths,
      meta: {
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
      },
    };
  }

  @HandleErrors(MEDIA_MESSAGE.SUCCESS.RETRIEVE, MEDIA_MESSAGE.FAILURE.RETRIEVE)
  async getMedia(query: { mediaType?: string }) {
    const medias = await this.prisma.media.findMany({
      where: {
        ...(query.mediaType && { mediaType: query.mediaType }),
      },
      orderBy: {
        sequence: 'asc',
      },
    });

    return medias.map((media) => ({
      ...media,
      path: generatePath(media.linkType, media.linkValue),
    }));
  }

  @HandleErrors(MEDIA_MESSAGE.SUCCESS.RETRIEVE, MEDIA_MESSAGE.FAILURE.RETRIEVE)
  async getMediaById(id: string) {
    const media = await this.prisma.media.findUnique({
      where: {
        id,
      },
    });

    if (!media) {
      throw new Error('Media not found');
    }

    return media;
  }

  @HandleErrors(MEDIA_MESSAGE.SUCCESS.DELETE, MEDIA_MESSAGE.FAILURE.DELETE)
  async deleteMedia(id: string) {
    const media = await this.prisma.media.findUnique({
      where: {
        id,
      },
    });

    if (!media) {
      return;
    }

    await this.cloudinaryService.deleteImage(media.url);
    return this.prisma.media.delete({
      where: {
        id,
      },
    });
  }

  @HandleErrors(MEDIA_MESSAGE.SUCCESS.UPDATE, MEDIA_MESSAGE.FAILURE.UPDATE)
  async updateMedia(
    userId: string,
    id: string,
    data: {
      name: string;
      description?: string;
      sequence: string;
      mediaType: string;
      url?: string;
      linkType?: string;
      linkValue?: string;
    },
    file: Express.Multer.File,
  ) {
    const { name, description, sequence, mediaType, linkType, linkValue } =
      data;
    const sequenceNumber = parseInt(sequence);

    const media = await this.prisma.media.findUnique({
      where: { id },
    });

    if (!media) {
      throw new Error(ERROR_CODE_DATA_NOT_FOUND);
    }

    let imageUrlUpload: string | null = null;
    if (file) {
      imageUrlUpload =
        await this.cloudinaryService.uploadAndValidateImage(file);
    }

    return this.prisma.media.update({
      where: {
        id,
      },
      data: {
        name,
        description,
        sequence: sequenceNumber,
        mediaType,
        url: imageUrlUpload || media.url,
        updatedBy: userId,
        linkType,
        linkValue,
      },
    });
  }

  async createRawMedia(
    userId: string,
    data: {
      name: string;
      description?: string;
      sequence: string;
      mediaType: string;
      url?: string;
      linkType?: string;
      linkValue?: string;
    },
    file: Express.Multer.File,
  ) {
    const { name, description, sequence, mediaType, linkType, linkValue } =
      data;

    const sequenceNumber = parseInt(sequence);
    let imageUrlUpload = '';

    if (file) {
      imageUrlUpload =
        await this.cloudinaryService.uploadAndValidateImage(file);
    }

    const newMedia = await this.prisma.media.create({
      data: {
        name,
        description,
        sequence: sequenceNumber,
        mediaType,
        url: imageUrlUpload,
        createdBy: userId,
        linkType,
        linkValue,
      },
    });

    return newMedia.id;
  }
}
