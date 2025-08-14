import { AppDataSource } from '../config/typeorm.config';
import { Repository } from 'typeorm';
import { Tenant } from '../models/tenant.entity';
import bcrypt from 'bcrypt';
import { signJwt } from '../utils/jwt';

export class AuthService {
  private repo: Repository<Tenant>;
  constructor() {
    this.repo = AppDataSource.getRepository(Tenant);
  }

  async login(tenantName: string, password: string) {
    const tenant = await this.repo.findOneBy({ name: tenantName });
    if (!tenant || !tenant.passwordHash) throw new Error('Invalid credentials');
    const valid = await bcrypt.compare(password, tenant.passwordHash);
    if (!valid) throw new Error('Invalid credentials');
    return { token: signJwt({ tenantId: tenant.id, tenantName: tenant.name }) };
  }
}
