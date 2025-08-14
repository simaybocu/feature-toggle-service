import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { FeatureFlag } from './featureFlag.entity';
import { BaseEntity } from './base.entity';

@Entity({ name: 'tenants' })
export class Tenant extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, nullable: false, type: 'text' })
  name: string;

  @Column({ name: 'password_hash', nullable: true, type: 'text' })
  passwordHash?: string | null;

  @OneToMany(() => FeatureFlag, (flag) => flag.tenant)
  flags: FeatureFlag[];
}
