import { CreateDateColumn, UpdateDateColumn } from "typeorm";

export class BaseEntity {    
  @CreateDateColumn({ type: 'timestamptz', nullable: true, name: 'created_at', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', nullable: true, name: 'updated_at', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;
}