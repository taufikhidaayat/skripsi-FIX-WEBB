import { RoleUser } from '../../enum/role-user.enum';

export interface JwtPayload {
  sub: string;
  email: string;
  role: RoleUser;
}
