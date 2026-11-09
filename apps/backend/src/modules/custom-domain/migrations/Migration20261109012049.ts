import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261109012049 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "custom_domain" drop constraint if exists "custom_domain_custom_domain_unique";`);
    this.addSql(`alter table if exists "custom_domain" drop constraint if exists "custom_domain_store_id_unique";`);
    this.addSql(`create table if not exists "custom_domain" ("id" text not null, "store_id" text not null, "custom_domain" text null, "default_domain" text not null, "verification_token" text null, "status" text check ("status" in ('active', 'pending_verification', 'failed', 'fallback_default')) not null default 'fallback_default', "ssl_status" text check ("ssl_status" in ('pending', 'active', 'error')) null, "dns_records" jsonb null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "custom_domain_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_custom_domain_store_id_unique" ON "custom_domain" ("store_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_custom_domain_custom_domain_unique" ON "custom_domain" ("custom_domain") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_custom_domain_deleted_at" ON "custom_domain" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "custom_domain" cascade;`);
  }

}
