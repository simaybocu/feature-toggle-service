import { MigrationInterface, QueryRunner } from "typeorm";

export class InitSchema implements MigrationInterface {
  name = "20250717084400";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE tenants (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        password_hash TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
      )
    `);

    await queryRunner.query(`
      COMMENT ON COLUMN tenants.id IS 'Unique identifier for each tenant';
      COMMENT ON COLUMN tenants.name IS 'Tenant name (must be unique)';
      COMMENT ON COLUMN tenants.password_hash IS 'Hashed password for tenant authentication';
      COMMENT ON COLUMN tenants.created_at IS 'Creation timestamp';
      COMMENT ON COLUMN tenants.updated_at IS 'Last update timestamp';
    `);

    await queryRunner.query(`
      CREATE TABLE features (
        id SERIAL PRIMARY KEY,
        key TEXT,
        description TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
      )
    `);

    await queryRunner.query(`
      ALTER TABLE features
      ADD CONSTRAINT features_key_unique UNIQUE (key)
    `);

    await queryRunner.query(`
      COMMENT ON COLUMN features.id IS 'Unique identifier for each feature';
      COMMENT ON COLUMN features.key IS 'Unique key used to identify the feature';
      COMMENT ON COLUMN features.description IS 'Detailed explanation of the feature';
      COMMENT ON COLUMN features.created_at IS 'Creation timestamp';
      COMMENT ON COLUMN features.updated_at IS 'Last update timestamp';
    `);

    await queryRunner.query(`
      CREATE TABLE feature_flags (
        id SERIAL PRIMARY KEY,
        tenant_id SERIAL NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        feature_id SERIAL NOT NULL REFERENCES features(id) ON DELETE CASCADE,
        env TEXT NOT NULL CHECK (env IN ('dev', 'staging', 'prod')),
        enabled BOOLEAN NOT NULL DEFAULT false,
        strategy JSONB,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
      )
    `);

    await queryRunner.query(`
      CREATE INDEX idx_feature_flags_tenant_env ON feature_flags(tenant_id, env)
    `);

    await queryRunner.query(`
      COMMENT ON COLUMN feature_flags.id IS 'Unique identifier for each feature flag';
      COMMENT ON COLUMN feature_flags.tenant_id IS 'Foreign key to the tenant';
      COMMENT ON COLUMN feature_flags.feature_id IS 'Foreign key to the feature';
      COMMENT ON COLUMN feature_flags.env IS 'Environment where the feature flag applies (dev, staging, prod)';
      COMMENT ON COLUMN feature_flags.enabled IS 'Flag to indicate if feature is enabled';
      COMMENT ON COLUMN feature_flags.strategy IS 'Optional custom strategy as JSON (e.g., % rollout)';
      COMMENT ON COLUMN feature_flags.created_at IS 'Creation timestamp';
      COMMENT ON COLUMN feature_flags.updated_at IS 'Last update timestamp';
    `);

    await queryRunner.query(`
      CREATE TABLE audit_logs (
        id SERIAL PRIMARY KEY,
        owner_id VARCHAR(255),
        action TEXT NOT NULL,
        entity TEXT NOT NULL,
        entity_id SERIAL NOT NULL,
        before JSONB,
        after JSONB,
        timestamp TIMESTAMP WITH TIME ZONE DEFAULT now()
      )
    `);

    await queryRunner.query(`
      CREATE INDEX idx_audit_logs_entity_ts ON audit_logs(entity, timestamp DESC)
    `);

    await queryRunner.query(`
      COMMENT ON COLUMN audit_logs.id IS 'Unique identifier for each audit log entry';
      COMMENT ON COLUMN audit_logs.owner_id IS 'User or system who performed the action';
      COMMENT ON COLUMN audit_logs.action IS 'Type of action performed (e.g., CREATE, UPDATE, DELETE)';
      COMMENT ON COLUMN audit_logs.entity IS 'Affected entity/table name';
      COMMENT ON COLUMN audit_logs.entity_id IS 'ID of the entity that was changed';
      COMMENT ON COLUMN audit_logs.before IS 'JSON snapshot of entity before the change';
      COMMENT ON COLUMN audit_logs.after IS 'JSON snapshot of entity after the change';
      COMMENT ON COLUMN audit_logs.timestamp IS 'Time of the logged action';
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS idx_audit_logs_entity_ts`);
    await queryRunner.query(`DROP TABLE IF EXISTS audit_logs`);
    await queryRunner.query(
      `DROP INDEX IF EXISTS idx_feature_flags_tenant_env`
    );
    await queryRunner.query(`DROP TABLE IF EXISTS feature_flags`);
    await queryRunner.query(
      `ALTER TABLE features DROP CONSTRAINT IF EXISTS features_key_unique`
    );
    await queryRunner.query(`DROP TABLE IF EXISTS features`);
    await queryRunner.query(`DROP TABLE IF EXISTS tenants`);
  }
}
