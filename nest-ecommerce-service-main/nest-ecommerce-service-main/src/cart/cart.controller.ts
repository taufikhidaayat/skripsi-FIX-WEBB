import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { AuthGuard } from '../auth/auth.guard';
import { JwtPayload } from '../common/dto/interface/jwt-payload.interface';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('cart')
@UseGuards(AuthGuard)
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  async getCartsByUserId(@CurrentUser() user: JwtPayload) {
    return this.cartService.getCartsByUserId(user.sub);
  }

  @Post('reorder/:id')
  async reorderCart(
    @CurrentUser() user: JwtPayload,
    @Param('id') orderId: string,
  ) {
    return this.cartService.reorderCart(user.sub, orderId);
  }

  @Post()
  async createCart(
    @CurrentUser() user: JwtPayload,
    @Body()
    body: {
      productId: string;
      quantity: number;
      priceType: string;
    },
  ) {
    return this.cartService.createCart(user.sub, body);
  }

  @Put(':id')
  async updateCart(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body()
    body: {
      quantity: number;
    },
  ) {
    return this.cartService.updateCart(id, user.sub, body);
  }

  @Delete('all')
  async deleteCartsByUserId(@CurrentUser() user: JwtPayload) {
    return this.cartService.deleteCartsByUserId(user.sub);
  }

  @Delete(':id')
  async deleteCartById(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
  ) {
    return this.cartService.deleteCartById(user.sub, id);
  }
}
