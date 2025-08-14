import 'reflect-metadata';
import bcrypt from 'bcrypt';
import { loadEnv } from '../config/env';
import { AppDataSource } from '../config/typeorm.config';
import { Tenant } from '../models/tenant.entity';
import { Feature } from '../models/feature.entity';
import { FeatureFlag } from '../models/featureFlag.entity';
import { logger } from '../utils/logger';

async function main() {
  loadEnv();  
  const dataSource = await AppDataSource.initialize();

  try {
    const tenantRepo = dataSource.getRepository(Tenant);
    const featureRepo = dataSource.getRepository(Feature);
    const flagRepo = dataSource.getRepository(FeatureFlag);

    const tenantsToSeed = [
      { name: 'tenant1', password: 'password1' },
      { name: 'tenant2', password: 'password2' },
    ];
    for (const { name, password } of tenantsToSeed) {
      let tenant = await tenantRepo.findOneBy({ name });
      if (!tenant) {
        const passwordHash = await bcrypt.hash(password, 10);
        tenant = tenantRepo.create({ name, passwordHash });
        await tenantRepo.save(tenant);
        logger.info(`Created tenant "${name}"`);
      } else {
        logger.info(`Tenant "${name}" already exists`);
      }
    }

    const featuresToSeed = [
      { key: 'featureA', description: 'First feature' },
      { key: 'featureB', description: 'Second feature' },
    ];
    for (const { key, description } of featuresToSeed) {
      let feat = await featureRepo.findOneBy({ key });
      if (!feat) {
        feat = featureRepo.create({ key, description });
        await featureRepo.save(feat);
        logger.info(`Created feature "${key}"`);
      } else {
        logger.info(`Feature "${key}" already exists`);
      }
    }

    const envs = ['dev', 'staging', 'prod'];
    const tenants = await tenantRepo.find();
    const features = await featureRepo.find();

    for (const tenant of tenants) {
      for (const feature of features) {
        for (const env of envs) {
          const exists = await flagRepo.findOne({
            where: {
              tenant: { id: tenant.id },
              feature: { id: feature.id },
              env
            }
          });
          if (!exists) {
            const flag = flagRepo.create({
              tenant,
              feature,
              env,
              enabled: false,
              strategy: {}
            });
            await flagRepo.save(flag);
            logger.info(`Created flag for feature "${feature.key}", tenant "${tenant.name}", env "${env}"`);
          }
        }
      }
    }

    logger.info('Seeding complete');
  } catch (error) {
    logger.error('Seeding failed', error);
    process.exitCode = 1;
  } finally {
    await dataSource.destroy();
  }
}

main();
