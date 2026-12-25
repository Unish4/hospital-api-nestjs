import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';

@Injectable()
export class CloudinaryService {
  constructor(config: ConfigService) {
    cloudinary.config({
      cloud_name: config.getOrThrow<string>('CLOUDINARY_CLOUD_NAME'),
      api_key: config.getOrThrow<string>('CLOUDINARY_API_KEY'),
      api_secret: config.getOrThrow<string>('CLOUDINARY_API_SECRET'),
      secure: true,
    });
  }

  async upload(buffer: Buffer, mimetype: string, folder: string) {
    const base64 = `data:${mimetype};base64,${buffer.toString('base64')}`;
    const result: UploadApiResponse = await cloudinary.uploader.upload(base64, {
      folder,
      resource_type: 'image',
    });
    return {
      url: result.url,
      publicId: result.public_id,
    };
  }
}
