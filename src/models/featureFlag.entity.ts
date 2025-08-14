import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Check,
  Index
} from 'typeorm';
import { Tenant } from './tenant.entity';
import { Feature } from './feature.entity';
import { BaseEntity } from './base.entity';

@Entity({ name: 'feature_flags' })
@Check(`"env" = ANY (ARRAY['dev', 'staging', 'prod'])`)
@Index('idx_feature_flags_tenant_env', ['tenant', 'env'], { unique: false })
export class FeatureFlag extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', nullable: false, name: 'tenant_id' })
  tenantId: number;

  @ManyToOne(() => Tenant, (tenant) => tenant.flags, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id', })
  tenant: Tenant;

  @Column({ type: 'int', nullable: false, name: 'feature_id' })
  featureId: number;

  @ManyToOne(() => Feature, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'feature_id' })
  feature: Feature;

  @Column({ type: 'text', nullable: false })
  env: string;

  @Column({ type: 'boolean', default: false, nullable: false })
  enabled: boolean;

  @Column({ type: 'jsonb', nullable: true })
  strategy?: Record<string, any> | null;
}