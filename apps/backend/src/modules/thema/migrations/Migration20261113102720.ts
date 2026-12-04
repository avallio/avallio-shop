import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261113102720 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "thema_page" add column if not exists "handle" text not null default '', add column if not exists "meta_title" text not null default '', add column if not exists "meta_description" text not null default '';`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "thema_page" drop column if exists "handle", drop column if exists "meta_title", drop column if exists "meta_description";`);
  }

}
