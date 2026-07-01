import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { UserAddressService } from './user-address.service';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtPayload } from '../common/dto/interface/jwt-payload.interface';

@Controller('user/addresses')
@UseGuards(AuthGuard)
export class UserAddressController {
  constructor(private readonly userAddressService: UserAddressService) {}

  @Get()
  async getAddresses(@CurrentUser() user: JwtPayload) {
    return this.userAddressService.getAddresses(user.sub);
  }

  @Post()
  async createAddress(
    @CurrentUser() user: JwtPayload,
    @Body()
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
    return this.userAddressService.createAddress(user.sub, body);
  }

  @Put(':id')
  async updateAddress(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body()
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
    return this.userAddressService.updateAddress(user.sub, id, body);
  }

  @Delete(':id')
  async deleteAddress(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
  ) {
    return this.userAddressService.deleteAddress(user.sub, id);
  }

  @Put(':id/set-default')
  async setDefaultAddress(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
  ) {
    return this.userAddressService.setDefaultAddress(user.sub, id);
  }
}
