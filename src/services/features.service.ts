import { Repository } from "typeorm";
import { FeatureFlag } from "../models/featureFlag.entity";
import { AppDataSource } from "../config/typeorm.config";
import { redisClient } from "../utils/redisClient";
import { FeatureReqDto } from "../controllers/dtos/feature.req.dto";

const CACHE_KEY_PREFIX = "feature_flags";
const CACHE_TTL_SECONDS = 30;

export class FeaturesService {
  private repo: Repository<FeatureFlag>;

  constructor() {
    this.repo = AppDataSource.getRepository(FeatureFlag);
  }

  private cacheKey(tenantId: string, env: string, page: number, limit: number) {
    return `${CACHE_KEY_PREFIX}:${tenantId}:${env}:p${page}:l${limit}`;
  }

  async list({ tenant: tenantName, env, page, limit }: FeatureReqDto): Promise<FeatureFlag[]> {
    page = page || 1;
    limit = limit || 20;
    const key = this.cacheKey(tenantName, env, page, limit);

    const cached = await redisClient.get(key);
    if (cached) {
      return JSON.parse(cached) as FeatureFlag[];
    }

    const whereConditions: any = {
      tenant: { name: tenantName },
      env,
    };

    const data = await this.repo.find({
      where: whereConditions,
      skip: (page - 1) * limit,
      take: limit,
    });

    await redisClient.set(key, JSON.stringify(data), "EX", CACHE_TTL_SECONDS);
    return data;
  }

  async createOrUpdate(partial: Partial<FeatureFlag>, tenantId: number): Promise<FeatureFlag> {
    const flag = this.repo.create({ ...partial, tenantId });
    const saved = await this.repo.save(flag);

    const pattern = `${CACHE_KEY_PREFIX}:${saved.tenantId}:${saved.featureId}:${saved.env}:*`;
    const keys = await redisClient.keys(pattern);
    if (keys.length) {
      await Promise.all(keys.map((k) => redisClient.del(k)));
    }

    return saved;
  }

  async delete(id: number, tenantId: number): Promise<FeatureFlag> {
    const flag = await this.repo.findOne({
      where: { id, tenantId },
      relations: ["tenant"],
    });
    if (flag) {
      await this.repo.delete(id);

      const pattern = `${CACHE_KEY_PREFIX}:${flag.tenant.id}:${flag.env}:*`;
      const keys = await redisClient.keys(pattern);
      if (keys.length) {
        await Promise.all(keys.map((k) => redisClient.del(k)));
      }
    }else{
      throw new Error(`Feature flag with id ${id} not found.`);
    }

    return flag;
  }
}
