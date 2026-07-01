import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { HandleErrors } from '../common/decorators/handle-errors.decorator';
import { STATUS_FAILURE } from '../common/constants/status.constant';

const ADDRESS_MESSAGE = {
  SUCCESS: {
    RETRIEVE: 'Addresses loaded successfully',
    CREATE: 'Address created successfully',
    UPDATE: 'Address updated successfully',
    DELETE: 'Address deleted successfully',
    SET_DEFAULT: 'Default address updated successfully',
  },
  FAILURE: {
    RETRIEVE: 'Unable to load addresses',
    CREATE: 'Could not create address',
    UPDATE: 'Could not update address',
    DELETE: 'Could not delete address',
    SET_DEFAULT: 'Could not set default address',
    NOT_FOUND: 'Address not found',
    MAX_ADDRESSES: 'Maximum number of addresses reached (5)',
  },
};

@Injectable()
export class UserAddressService {
  constructor(private readonly prisma: PrismaService) {}

  @HandleErrors(
    ADDRESS_MESSAGE.SUCCESS.RETRIEVE,
    ADDRESS_MESSAGE.FAILURE.RETRIEVE,
    [],
  )
  async getAddresses(userId: string) {
    return this.prisma.userAddress.findMany({
      where: { userId },
      orderBy: [{ isDefault: 'desc' }, { updatedAt: 'desc' }],
    });
  }

  @HandleErrors(
    ADDRESS_MESSAGE.SUCCESS.CREATE,
    ADDRESS_MESSAGE.FAILURE.CREATE,
  )
  async createAddress(
    userId: string,
    body: {
      label: string;
      recipientName: string;
      phone: string;
      address: string;
      street?: string | null;
      detail?: string | null;
      regencyId?: string | null;
      regencyName?: string | null;
      districtId?: string | null;
      districtName?: string | null;
      villageId?: string | null;
      villageName?: string | null;
      postalCode?: string | null;
      latitude: number;
      longitude: number;
      isDefault?: boolean;
    },
  ) {
    const count = await this.prisma.userAddress.count({ where: { userId } });
    if (count >= 5) {
      throw new HttpException(
        { status: STATUS_FAILURE, message: ADDRESS_MESSAGE.FAILURE.MAX_ADDRESSES },
        HttpStatus.BAD_REQUEST,
      );
    }

    const shouldBeDefault = body.isDefault || count === 0;

    return this.prisma.$transaction(async (tx) => {
      if (shouldBeDefault) {
        await tx.userAddress.updateMany({
          where: { userId, isDefault: true },
          data: { isDefault: false },
        });
      }

      return tx.userAddress.create({
        data: {
          userId,
          label: body.label,
          recipientName: body.recipientName,
          phone: body.phone,
          address: body.address,
          street: body.street ?? null,
          detail: body.detail ?? null,
          regencyId: body.regencyId ?? null,
          regencyName: body.regencyName ?? null,
          districtId: body.districtId ?? null,
          districtName: body.districtName ?? null,
          villageId: body.villageId ?? null,
          villageName: body.villageName ?? null,
          postalCode: body.postalCode ?? null,
          latitude: body.latitude,
          longitude: body.longitude,
          isDefault: shouldBeDefault,
        },
      });
    });
  }

  @HandleErrors(
    ADDRESS_MESSAGE.SUCCESS.UPDATE,
    ADDRESS_MESSAGE.FAILURE.UPDATE,
  )
  async updateAddress(
    userId: string,
    addressId: string,
    body: {
      label?: string;
      recipientName?: string;
      phone?: string;
      address?: string;
      street?: string | null;
      detail?: string | null;
      regencyId?: string | null;
      regencyName?: string | null;
      districtId?: string | null;
      districtName?: string | null;
      villageId?: string | null;
      villageName?: string | null;
      postalCode?: string | null;
      latitude?: number;
      longitude?: number;
      isDefault?: boolean;
    },
  ) {
    const existing = await this.prisma.userAddress.findFirst({
      where: { id: addressId, userId },
    });

    if (!existing) {
      throw new HttpException(
        { status: STATUS_FAILURE, message: ADDRESS_MESSAGE.FAILURE.NOT_FOUND },
        HttpStatus.NOT_FOUND,
      );
    }

    return this.prisma.$transaction(async (tx) => {
      if (body.isDefault) {
        await tx.userAddress.updateMany({
          where: { userId, isDefault: true },
          data: { isDefault: false },
        });
      }

      const updateData: Record<string, unknown> = {};
      if (body.label !== undefined) updateData.label = body.label;
      if (body.recipientName !== undefined) updateData.recipientName = body.recipientName;
      if (body.phone !== undefined) updateData.phone = body.phone;
      if (body.address !== undefined) updateData.address = body.address;
      if (body.street !== undefined) updateData.street = body.street;
      if (body.detail !== undefined) updateData.detail = body.detail;
      if (body.regencyId !== undefined) updateData.regencyId = body.regencyId;
      if (body.regencyName !== undefined) updateData.regencyName = body.regencyName;
      if (body.districtId !== undefined) updateData.districtId = body.districtId;
      if (body.districtName !== undefined) updateData.districtName = body.districtName;
      if (body.villageId !== undefined) updateData.villageId = body.villageId;
      if (body.villageName !== undefined) updateData.villageName = body.villageName;
      if (body.postalCode !== undefined) updateData.postalCode = body.postalCode;
      if (body.latitude !== undefined) updateData.latitude = body.latitude;
      if (body.longitude !== undefined) updateData.longitude = body.longitude;
      if (body.isDefault !== undefined) updateData.isDefault = body.isDefault;

      return tx.userAddress.update({
        where: { id: addressId },
        data: updateData,
      });
    });
  }

  @HandleErrors(
    ADDRESS_MESSAGE.SUCCESS.DELETE,
    ADDRESS_MESSAGE.FAILURE.DELETE,
  )
  async deleteAddress(userId: string, addressId: string) {
    const existing = await this.prisma.userAddress.findFirst({
      where: { id: addressId, userId },
    });

    if (!existing) {
      throw new HttpException(
        { status: STATUS_FAILURE, message: ADDRESS_MESSAGE.FAILURE.NOT_FOUND },
        HttpStatus.NOT_FOUND,
      );
    }

    await this.prisma.userAddress.delete({ where: { id: addressId } });

    // If deleted address was default, set the most recent one as default
    if (existing.isDefault) {
      const nextDefault = await this.prisma.userAddress.findFirst({
        where: { userId },
        orderBy: { updatedAt: 'desc' },
      });

      if (nextDefault) {
        await this.prisma.userAddress.update({
          where: { id: nextDefault.id },
          data: { isDefault: true },
        });
      }
    }

    return null;
  }

  @HandleErrors(
    ADDRESS_MESSAGE.SUCCESS.SET_DEFAULT,
    ADDRESS_MESSAGE.FAILURE.SET_DEFAULT,
  )
  async setDefaultAddress(userId: string, addressId: string) {
    const existing = await this.prisma.userAddress.findFirst({
      where: { id: addressId, userId },
    });

    if (!existing) {
      throw new HttpException(
        { status: STATUS_FAILURE, message: ADDRESS_MESSAGE.FAILURE.NOT_FOUND },
        HttpStatus.NOT_FOUND,
      );
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.userAddress.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });

      return tx.userAddress.update({
        where: { id: addressId },
        data: { isDefault: true },
      });
    });
  }
}
