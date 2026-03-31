import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import {
  createAnnouncementSchema,
  getAnnouncementByIdSchema,
  updateAnnouncementSchema,
} from '../common/validation/announcement.schema';
import { HandleErrors } from '../common/decorators/handle-errors.decorator';
import { ERROR_CODE_DATA_NOT_FOUND } from '../common/constants/status.constant';
import { ANNOUNCEMENT_MESSAGE } from '../common/constants/announcement.constant';

@Injectable()
export class AnnouncementService {
  constructor(private readonly prisma: PrismaService) {}

  @HandleErrors(
    ANNOUNCEMENT_MESSAGE.SUCCESS.RETRIEVE,
    ANNOUNCEMENT_MESSAGE.FAILURE.RETRIEVE,
    [],
  )
  async getAllAnnouncements(query: {
    page?: number;
    limit?: number;
    search?: string;
    sortField?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const {
      page = 1,
      limit = 10,
      search,
      sortField = 'createdAt',
      sortOrder = 'desc',
    } = query;

    let whereCondition = {};

    if (search) {
      whereCondition = {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { content: { contains: search, mode: 'insensitive' } },
        ],
      };
    }

    const totalItems = await this.prisma.announcement.count({
      where: whereCondition,
    });

    const announcements = await this.prisma.announcement.findMany({
      take: limit,
      skip: (page - 1) * limit,
      orderBy: {
        [sortField]: sortOrder,
      },
      where: whereCondition,
    });

    const totalPages = Math.ceil(totalItems / limit);

    return {
      data: announcements,
      meta: {
        page,
        limit,
        totalPages,
        totalItems,
      },
    };
  }

  @HandleErrors(
    ANNOUNCEMENT_MESSAGE.SUCCESS.RETRIEVE,
    ANNOUNCEMENT_MESSAGE.FAILURE.RETRIEVE,
  )
  async getAnnouncementById(id: string) {
    getAnnouncementByIdSchema.parse({ id });

    const announcement = await this.prisma.announcement.findUnique({
      where: { id },
    });

    if (!announcement) {
      throw new Error(ERROR_CODE_DATA_NOT_FOUND);
    }

    return announcement;
  }

  @HandleErrors(
    ANNOUNCEMENT_MESSAGE.SUCCESS.RETRIEVE,
    ANNOUNCEMENT_MESSAGE.FAILURE.RETRIEVE,
    [],
  )
  async getActiveAnnouncements() {
    const now = new Date();

    const announcements = await this.prisma.announcement.findMany({
      where: {
        isActive: true,
        OR: [
          {
            startDate: null,
            endDate: null,
          },
          {
            startDate: { lte: now },
            endDate: null,
          },
          {
            startDate: null,
            endDate: { gte: now },
          },
          {
            startDate: { lte: now },
            endDate: { gte: now },
          },
        ],
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return announcements;
  }

  @HandleErrors(
    ANNOUNCEMENT_MESSAGE.SUCCESS.CREATE,
    ANNOUNCEMENT_MESSAGE.FAILURE.CREATE,
  )
  async createAnnouncement(
    userId: string,
    data: {
      title: string;
      content: string;
      isActive?: boolean;
      startDate?: string;
      endDate?: string;
    },
  ) {
    createAnnouncementSchema.parse(data);

    const newAnnouncement = await this.prisma.announcement.create({
      data: {
        title: data.title,
        content: data.content,
        isActive: data.isActive ?? true,
        startDate: data.startDate ? new Date(data.startDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
        createdBy: userId,
      },
    });

    return newAnnouncement;
  }

  @HandleErrors(
    ANNOUNCEMENT_MESSAGE.SUCCESS.UPDATE,
    ANNOUNCEMENT_MESSAGE.FAILURE.UPDATE,
  )
  async updateAnnouncement(
    userId: string,
    id: string,
    data: {
      title?: string;
      content?: string;
      isActive?: boolean;
      startDate?: string;
      endDate?: string;
    },
  ) {
    updateAnnouncementSchema.parse({ id });

    const existingAnnouncement = await this.prisma.announcement.findUnique({
      where: { id },
    });

    if (!existingAnnouncement) {
      throw new Error(ERROR_CODE_DATA_NOT_FOUND);
    }

    const updateData: any = {
      ...data,
      updatedBy: userId,
    };

    if (data.startDate !== undefined) {
      updateData.startDate = data.startDate ? new Date(data.startDate) : null;
    }

    if (data.endDate !== undefined) {
      updateData.endDate = data.endDate ? new Date(data.endDate) : null;
    }

    const updatedAnnouncement = await this.prisma.announcement.update({
      where: { id },
      data: updateData,
    });

    return updatedAnnouncement;
  }

  @HandleErrors(
    ANNOUNCEMENT_MESSAGE.SUCCESS.DELETE,
    ANNOUNCEMENT_MESSAGE.FAILURE.DELETE,
  )
  async deleteAnnouncement(id: string) {
    getAnnouncementByIdSchema.parse({ id });

    await this.prisma.announcement.delete({
      where: { id },
    });
  }
}
