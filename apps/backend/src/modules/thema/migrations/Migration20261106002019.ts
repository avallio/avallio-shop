import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261106002019 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "thema_setting" drop constraint if exists "thema_setting_key_unique";`);
    this.addSql(`create table if not exists "thema_setting" ("id" text not null, "key" text not null, "value" jsonb not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "thema_setting_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_thema_setting_key_unique" ON "thema_setting" ("key") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_thema_setting_deleted_at" ON "thema_setting" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "thema_theme" ("id" text not null, "name" text not null, "role" text check ("role" in ('main', 'unpublished')) not null default 'unpublished', "version_label" text null, "source" text check ("source" in ('own', 'catalog')) not null default 'own', "saved_at" timestamptz not null, "content_version" integer not null default 1, "content" jsonb not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "thema_theme_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_thema_theme_deleted_at" ON "thema_theme" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_thema_theme_one_main" ON "thema_theme" ("role") WHERE role = 'main' AND deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "thema_setting" cascade;`);

    this.addSql(`drop table if exists "thema_theme" cascade;`);
  }

}
