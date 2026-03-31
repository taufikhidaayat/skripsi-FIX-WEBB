import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AnnouncementService } from './announcement.service';
import { ApiBody, ApiExtraModels, ApiTags } from '@nestjs/swagger';
import {
  CreateAnnouncementDto,
  UpdateAnnouncementDto,
} from '../common/dto/announcement.dto';
import { PaginationMetaDto } from '../common/dto/pagination-meta.dto';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Announcements')
@ApiExtraModels(PaginationMetaDto)
@Controller('announcements')
export class AnnouncementController {
  constructor(private readonly announcementService: AnnouncementService) {}

  @Get('active')
  async getActiveAnnouncements() {
    return this.announcementService.getActiveAnnouncements();
  }

  @Get()
  @UseGuards(AuthGuard)
  async getAllAnnouncements(@Query() query: PaginationMetaDto) {
    return this.announcementService.getAllAnnouncements(query);
  }

  @Get(':id')
  @UseGuards(AuthGuard)
  async getAnnouncementById(@Param('id') id: string) {
    return this.announcementService.getAnnouncementById(id);
  }

  @Post()
  @UseGuards(AuthGuard)
  @ApiBody({ type: CreateAnnouncementDto })
  async createAnnouncement(
    @CurrentUser() user: any,
    @Body()
    body: {
      title: string;
      content: string;
      isActive?: boolean;
      startDate?: string;
      endDate?: string;
    },
  ) {
    return this.announcementService.createAnnouncement(user.sub, body);
  }

  @Put(':id')
  @UseGuards(AuthGuard)
  @ApiBody({ type: UpdateAnnouncementDto })
  async updateAnnouncement(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body()
    body: {
      title?: string;
      content?: string;
      isActive?: boolean;
      startDate?: string;
      endDate?: string;
    },
  ) {
    return this.announcementService.updateAnnouncement(user.sub, id, body);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  async deleteAnnouncement(@Param('id') id: string) {
    return this.announcementService.deleteAnnouncement(id);
  }
}
