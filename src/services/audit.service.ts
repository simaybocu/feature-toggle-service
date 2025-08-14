import { AppDataSource } from '../config/typeorm.config';
import { AuditLog } from '../models/auditLog.entity';
import { Repository } from 'typeorm';

export class AuditService {
  private repo: Repository<AuditLog>;
  constructor() {
    this.repo = AppDataSource.getRepository(AuditLog);
  }

  async list(page = 1, limit = 20) {
    return this.repo.find({
      skip: (page - 1) * limit,
      take: limit,
      order: { timestamp: 'DESC' }
    });
  }

  async log(ownerId: string, action: string, entity: string, entityId: number, before: any, after: any) {
    const entry = this.repo.create({ ownerId, action, entity, entityId, before, after });
    return this.repo.save(entry);
  }
}
