import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { StoreSettingsService } from './store-settings.service';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../common/decorators/roles.decorators';
import { RoleUser } from '../common/enum/role-user.enum';

@Controller('store-settings')
export class StoreSettingsController {
  constructor(private readonly storeSettingsService: StoreSettingsService) {}

  @Get()
  async getStoreSettings() {
    return this.storeSettingsService.getStoreSettings();
  }

  @Put()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  async updateStoreSettings(
    @Body()
    body: {
      storeName?: string;
      storeAddress?: string;
      storeLatitude?: number;
      storeLongitude?: number;
      maxDeliveryRadius?: number;
      minPurchaseDelivery?: number;
      firstPurchaseDiscountEnabled?: boolean;
      firstPurchaseDiscountPercent?: number;
    },
  ) {
    return this.storeSettingsService.updateStoreSettings(body);
  }
}
