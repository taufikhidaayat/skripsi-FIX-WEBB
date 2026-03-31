import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  Body,
  Get,
  Query,
  Delete,
  Param,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiBody, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { MediaService } from './media.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { CloudinaryService } from '../common/cloudinary/cloudinary.service';
import { MediaQueryDto } from '../common/dto/pagination-meta-media.dto';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { LinkType } from '../common/enum/link-type.enum';

@ApiTags('Media')
@Controller('media')
export class MediaController {
  constructor(
    private readonly mediaService: MediaService,
    private readonly cloudanaryService: CloudinaryService,
  ) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  @UseGuards(AuthGuard)
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        name: { type: 'string' },
        description: { type: 'string', nullable: true },
        sequence: { type: 'number' },
        mediaType: { type: 'string' },
      },
    },
  })
  async createMedia(
    @CurrentUser() user: any,
    @UploadedFile() file: Express.Multer.File,
    @Body()
    body: {
      name: string;
      description?: string;
      sequence: string;
      mediaType: string;
      linkType?: LinkType;
      linkValue?: string;
    },
  ) {
    return this.mediaService.createMedia(user.sub, body, file);
  }

  @Get()
  async getAllMedia(@Query() query: MediaQueryDto) {
    return this.mediaService.getAllMedia(query);
  }

  @Get('/get-media')
  @ApiQuery({
    name: 'mediaType',
    required: false,
    type: String,
    description: 'Filter media by media type',
  })
  async getAllMediaByMediaType(@Query() query: { mediaType?: string }) {
    return this.mediaService.getMedia(query);
  }

  @Get(':id')
  async getMediaById(@Param('id') id: string) {
    return this.mediaService.getMediaById(id);
  }

  @Put(':id')
  @UseInterceptors(FileInterceptor('file'))
  @ApiParam({ name: 'id', type: String, description: 'Media ID' })
  @UseGuards(AuthGuard)
  async updateMedia(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body()
    body: {
      name: string;
      description?: string;
      sequence: string;
      mediaType: string;
      linkType?: LinkType;
      linkValue?: string;
    },
  ) {
    return this.mediaService.updateMedia(user.sub, id, body, file);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  async deleteMedia(@Param('id') id: string) {
    return this.mediaService.deleteMedia(id);
  }
}
