import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import { UploadApiResponse, UploadApiErrorResponse } from 'cloudinary';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class CloudinaryService {
  private readonly MAX_FILE_SIZE = 1 * 1024 * 1024;

  constructor(
    @Inject('CLOUDINARY')
    private readonly cloudinaryInstance: typeof cloudinary,
  ) {}

  async uploadImage(file: Express.Multer.File): Promise<UploadApiResponse> {
    return new Promise((resolve, reject) => {
      this.cloudinaryInstance.uploader
        .upload_stream(
          { folder: process.env.CLOUDINARY_FOLDER_NAME },
          (
            error: UploadApiErrorResponse | null,
            result: UploadApiResponse | undefined,
          ) => {
            if (error) return reject(error);
            resolve(result);
          },
        )
        .end(file.buffer);
    });
  }

  async uploadAndValidateImage(file: Express.Multer.File): Promise<string> {
    if (!file) {
      throw new BadRequestException('Image file is required');
    }

    if (file.size > this.MAX_FILE_SIZE) {
      throw new BadRequestException(
        `File size exceeds the maximum limit of 1MB (uploaded size: ${(
          file.size / 1024
        ).toFixed(2)} KB)`,
      );
    }

    const fileName = `${Date.now()}-${uuidv4()}`;
    const renamedFile = {
      ...file,
      originalname: fileName,
    };

    const uploadResult = await this.uploadImage(renamedFile);

    if (!uploadResult?.secure_url) {
      throw new BadRequestException('Failed to upload image');
    }

    return uploadResult.secure_url;
  }

  async deleteImage(imageUrl: string): Promise<void> {
    const publicId = this.getPublicIdFromUrl(imageUrl);
    if (!publicId) {
      throw new BadRequestException('Invalid image URL');
    }

    try {
      const result = await this.cloudinaryInstance.uploader.destroy(publicId);
      if (result.result !== 'ok') {
        throw new BadRequestException(
          `Failed to delete image: ${result.result}`,
        );
      }
    } catch (error) {
      throw new BadRequestException(`Failed to delete image: ${error.message}`);
    }
  }

  private getPublicIdFromUrl(imageUrl: string): string {
    const matches = imageUrl.match(/\/v\d+\/(.+?)(\.[^.]+)?$/);
    if (!matches || matches.length < 2) {
      throw new BadRequestException('Invalid image URL format');
    }
    return matches[1];
  }
}
