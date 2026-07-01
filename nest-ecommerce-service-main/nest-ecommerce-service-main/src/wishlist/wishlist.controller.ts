import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { AuthGuard } from '../auth/auth.guard';
import { JwtPayload } from '../common/dto/interface/jwt-payload.interface';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('wishlist')
@UseGuards(AuthGuard)
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Get()
  async getWishlist(@CurrentUser() user: JwtPayload) {
    return this.wishlistService.getWishlist(user.sub);
  }

  @Get('ids')
  async getWishlistProductIds(@CurrentUser() user: JwtPayload) {
    return this.wishlistService.getWishlistProductIds(user.sub);
  }

  @Post()
  async addWishlist(
    @CurrentUser() user: JwtPayload,
    @Body() body: { productId: string },
  ) {
    return this.wishlistService.addWishlist(user.sub, body.productId);
  }

  @Delete(':productId')
  async removeWishlist(
    @CurrentUser() user: JwtPayload,
    @Param('productId') productId: string,
  ) {
    return this.wishlistService.removeWishlist(user.sub, productId);
  }
}
