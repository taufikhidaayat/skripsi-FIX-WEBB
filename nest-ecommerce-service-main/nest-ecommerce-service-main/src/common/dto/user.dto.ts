import { Gender, Role } from '@prisma/client';

export class UserDto {
  id: string;
  name: string;
  email: string;
  role: Role;
  address: string;
  birthDate: Date;
  phone: string;
  languagePreference?: string;
  profileImageUrl?: string;
  gender: Gender;

  constructor(partial: Partial<UserDto>) {
    Object.assign(this, partial);
  }
}
