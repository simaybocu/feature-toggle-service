import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { BaseEntity } from './base.entity';

@Entity({ name: 'features' })
export class Feature extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, type: 'text', nullable: true })
  key?: string | null;

  @Column({ type: 'text', nullable: false })
  description: string;
}
