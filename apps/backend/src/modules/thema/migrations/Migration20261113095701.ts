import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261113095701 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table if not exists "thema_page" ("id" text not null, "title" text not null, "visibility" text check ("visibility" in ('visible', 'hidden')) not null default 'visible', "content" text not null default '', "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "thema_page_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_thema_page_deleted_at" ON "thema_page" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "thema_page" cascade;`);
  }

}
