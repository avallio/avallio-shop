import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261113104212 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "thema_page" add column if not exists "publish_at" timestamptz null, add column if not exists "template" text not null default 'default';`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "thema_page" drop column if exists "publish_at", drop column if exists "template";`);
  }

}
