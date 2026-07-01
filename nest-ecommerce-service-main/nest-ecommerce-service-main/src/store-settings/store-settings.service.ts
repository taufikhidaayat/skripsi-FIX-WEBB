import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { HandleErrors } from '../common/decorators/handle-errors.decorator';

const STORE_SETTINGS_MESSAGE = {
  SUCCESS: {
    RETRIEVE: 'Successfully retrieved store settings',
    UPDATE: 'Store settings updated successfully',
  },
  FAILURE: {
    RETRIEVE: 'Failed to retrieve store settings',
    UPDATE: 'Failed to update store settings',
  },
};

@Injectable()
export class StoreSettingsService {
  constructor(private readonly prisma: PrismaService) {}

  @HandleErrors(
    STORE_SETTINGS_MESSAGE.SUCCESS.RETRIEVE,
    STORE_SETTINGS_MESSAGE.FAILURE.RETRIEVE,
  )
  async getStoreSettings() {
    let settings = await this.prisma.storeSettings.findFirst();

    if (!settings) {
      settings = await this.prisma.storeSettings.create({
        data: {
          storeName: 'Toko Langgananku',
          storeLatitude: 0,
          storeLongitude: 0,
          maxDeliveryRadius: 5,
          minPurchaseDelivery: 500000,
          firstPurchaseDiscountEnabled: true,
          firstPurchaseDiscountPercent: 5,
        },
      });
    }

    return settings;
  }

  @HandleErrors(
    STORE_SETTINGS_MESSAGE.SUCCESS.UPDATE,
    STORE_SETTINGS_MESSAGE.FAILURE.UPDATE,
  )
  async updateStoreSettings(data: {
    storeName?: string;
    storeAddress?: string;
    storeLatitude?: number;
    storeLongitude?: number;
    maxDeliveryRadius?: number;
    minPurchaseDelivery?: number;
    firstPurchaseDiscountEnabled?: boolean;
    firstPurchaseDiscountPercent?: number;
  }) {
    let settings = await this.prisma.storeSettings.findFirst();

    if (!settings) {
      return this.prisma.storeSettings.create({
        data: {
          storeName: data.storeName || 'Toko Langgananku',
          storeAddress: data.storeAddress,
          storeLatitude: data.storeLatitude ?? 0,
          storeLongitude: data.storeLongitude ?? 0,
          maxDeliveryRadius: data.maxDeliveryRadius ?? 5,
          minPurchaseDelivery: data.minPurchaseDelivery ?? 500000,
          firstPurchaseDiscountEnabled: data.firstPurchaseDiscountEnabled ?? true,
          firstPurchaseDiscountPercent: data.firstPurchaseDiscountPercent ?? 5,
        },
      });
    }

    return this.prisma.storeSettings.update({
      where: { id: settings.id },
      data: {
        ...(data.storeName !== undefined && { storeName: data.storeName }),
        ...(data.storeAddress !== undefined && {
          storeAddress: data.storeAddress,
        }),
        ...(data.storeLatitude !== undefined && {
          storeLatitude: data.storeLatitude ?? 0,
        }),
        ...(data.storeLongitude !== undefined && {
          storeLongitude: data.storeLongitude ?? 0,
        }),
        ...(data.maxDeliveryRadius !== undefined && {
          maxDeliveryRadius: data.maxDeliveryRadius ?? 5,
        }),
        ...(data.minPurchaseDelivery !== undefined && {
          minPurchaseDelivery: data.minPurchaseDelivery ?? 500000,
        }),
        ...(data.firstPurchaseDiscountEnabled !== undefined && {
          firstPurchaseDiscountEnabled: data.firstPurchaseDiscountEnabled,
        }),
        ...(data.firstPurchaseDiscountPercent !== undefined && {
          firstPurchaseDiscountPercent: data.firstPurchaseDiscountPercent,
        }),
      },
    });
  }
}
