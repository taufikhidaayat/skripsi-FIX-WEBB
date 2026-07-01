import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { ApiBody, ApiExtraModels, ApiTags } from '@nestjs/swagger';
import { CreateOrderDto } from '../common/dto/order.dto';
import { PaginationMetaDto } from '../common/dto/pagination-meta.dto';
import { PaymentMethod } from '../common/enum/payment-method.enum';
import { PaginationMetaOrderDto } from '../common/dto/pagination-meta-order.dto';
import { OrderQueryDto } from '../common/dto/order-query.dto';
import { AuthGuard } from '../auth/auth.guard';
import { JwtPayload } from '../common/dto/interface/jwt-payload.interface';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorators';
import { RoleUser } from '../common/enum/role-user.enum';
import { RolesGuard } from '../auth/roles.guard';
import { FileInterceptor } from '@nestjs/platform-express';

@ApiTags('Orders')
@ApiExtraModels(PaginationMetaDto)
@Controller('orders')
@UseGuards(AuthGuard)
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Get('user')
  async getAllOrdersByUserId(
    @CurrentUser() user: JwtPayload,
    @Query() query: OrderQueryDto,
  ) {
    return this.orderService.getAllOrdersByUserId(user.sub, query);
  }

  @Get('first-purchase-check')
  async checkFirstPurchaseDiscount(@CurrentUser() user: JwtPayload) {
    return this.orderService.checkFirstPurchaseDiscount(user.sub);
  }

  @Get('items/:id')
  async getItemsOrderById(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
  ) {
    return this.orderService.getItemsOrderById(user, id);
  }

  @Get(':id')
  async getOrderById(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
  ) {
    return this.orderService.getOrderById(user, id);
  }

  @Get()
  async getAllOrders(@Query() query: PaginationMetaOrderDto) {
    return this.orderService.getAllOrders(query);
  }

  @Post('validate-delivery')
  async validateDeliveryEligibility(
    @Body()
    body: {
      latitude: number;
      longitude: number;
      totalPrice: number;
    },
  ) {
    return this.orderService.validateDeliveryEligibility(body);
  }

  @Post()
  @ApiBody({ type: CreateOrderDto })
  async createOrder(
    @CurrentUser() user: JwtPayload,
    @Body()
    body: {
      paymentMethod: PaymentMethod;
      note?: string;
      orderType?: string;
      deliveryAddress?: string;
      deliveryPhone?: string;
      deliveryNotes?: string;
      deliveryLatitude?: number;
      deliveryLongitude?: number;
      items?: {
        productId: string;
        quantity: number;
      }[];
    },
  ) {
    return this.orderService.createOrder(user.sub, body);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  @Post('by-admin')
  async createOrderByAdmin(
    @CurrentUser() user: JwtPayload,
    @Body()
    body: {
      items: {
        productId: string;
        quantity: number;
      }[];
      amountPaid: number;
    },
  ) {
    return this.orderService.createOrderByAdmin(user.sub, body);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  @Put('pre-shipping-check/:id')
  async preShippingCheckOrder(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
  ) {
    return this.orderService.preShippingCheckOrder(user.sub, id);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  @Put('mark-as-processing/:id')
  async markAsProcessing(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
  ) {
    return this.orderService.markAsProcessing(user.sub, id);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  @Put('mark-as-ready-for-pickup/:id')
  async markAsReadyForPickup(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
  ) {
    return this.orderService.markAsReadyForPickup(user.sub, id);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  @Put('mark-as-on-delivery/:id')
  async markAsOnDelivery(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
  ) {
    return this.orderService.markAsOnDelivery(user.sub, id);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  @Put('mark-as-delivered/:id')
  @UseInterceptors(FileInterceptor('file'))
  async markAsDelivered(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.orderService.markAsDelivered(user.sub, id, file);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  @Put('mark-as-done/:id')
  async markAsDoneOrder(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
  ) {
    return this.orderService.markAsDoneOrder(user.sub, id);
  }

  @Put('cancel/:id')
  async cancelOrder(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
  ) {
    const isAdmin = user.role === RoleUser.ADMIN;
    return this.orderService.cancelOrder(user.sub, id, isAdmin);
  }

  @Put(':id')
  async updatePaymentMethod(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() body: { paymentMethod: PaymentMethod },
  ) {
    return this.orderService.updatePaymentMethod(user.sub, id, body);
  }
}
