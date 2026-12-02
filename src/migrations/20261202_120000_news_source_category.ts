import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * News: structured source (`source.name`, `source.url`) and a `category`
 * select. Existing articles get their category from the tag that already
 * carried it (first matching tag wins), on both the live row and the version
 * rows so the admin editor does not open with it empty. Their source stays in
 * the body and is read from there at render until an editor fills the fields.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TYPE "payload"."enum_news_category" AS ENUM(
      'producto', 'startups', 'ecosistema', 'talento', 'comunidad', 'gobierno'
    );
    CREATE TYPE "payload"."enum__news_v_version_category" AS ENUM(
      'producto', 'startups', 'ecosistema', 'talento', 'comunidad', 'gobierno'
    );

    ALTER TABLE "payload"."news"
      ADD COLUMN IF NOT EXISTS "category" "payload"."enum_news_category",
      ADD COLUMN IF NOT EXISTS "source_name" varchar,
      ADD COLUMN IF NOT EXISTS "source_url" varchar;

    ALTER TABLE "payload"."_news_v"
      ADD COLUMN IF NOT EXISTS "version_category" "payload"."enum__news_v_version_category",
      ADD COLUMN IF NOT EXISTS "version_source_name" varchar,
      ADD COLUMN IF NOT EXISTS "version_source_url" varchar;

    UPDATE "payload"."news" AS n
    SET "category" = picked.category::"payload"."enum_news_category"
    FROM (
      SELECT DISTINCT ON (t."_parent_id")
        t."_parent_id" AS id,
        CASE t."tag"
          WHEN 'Producto' THEN 'producto'
          WHEN 'Startups' THEN 'startups'
          WHEN 'Ecosistema' THEN 'ecosistema'
          WHEN 'Talento y educación' THEN 'talento'
          WHEN 'Comunidad y eventos' THEN 'comunidad'
          WHEN 'Gobierno digital' THEN 'gobierno'
          WHEN 'Política pública' THEN 'gobierno'
        END AS category
      FROM "payload"."news_tags" AS t
      WHERE t."tag" IN (
        'Producto', 'Startups', 'Ecosistema', 'Talento y educación',
        'Comunidad y eventos', 'Gobierno digital', 'Política pública'
      )
      ORDER BY t."_parent_id", t."_order"
    ) AS picked
    WHERE n."id" = picked.id AND n."category" IS NULL;

    UPDATE "payload"."_news_v" AS v
    SET "version_category" = picked.category::"payload"."enum__news_v_version_category"
    FROM (
      SELECT DISTINCT ON (t."_parent_id")
        t."_parent_id" AS id,
        CASE t."tag"
          WHEN 'Producto' THEN 'producto'
          WHEN 'Startups' THEN 'startups'
          WHEN 'Ecosistema' THEN 'ecosistema'
          WHEN 'Talento y educación' THEN 'talento'
          WHEN 'Comunidad y eventos' THEN 'comunidad'
          WHEN 'Gobierno digital' THEN 'gobierno'
          WHEN 'Política pública' THEN 'gobierno'
        END AS category
      FROM "payload"."_news_v_version_tags" AS t
      WHERE t."tag" IN (
        'Producto', 'Startups', 'Ecosistema', 'Talento y educación',
        'Comunidad y eventos', 'Gobierno digital', 'Política pública'
      )
      ORDER BY t."_parent_id", t."_order"
    ) AS picked
    WHERE v."id" = picked.id AND v."version_category" IS NULL;

    CREATE INDEX IF NOT EXISTS "news_category_idx"
      ON "payload"."news" USING btree ("category");
    CREATE INDEX IF NOT EXISTS "_news_v_version_version_category_idx"
      ON "payload"."_news_v" USING btree ("version_category");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP INDEX IF EXISTS "payload"."_news_v_version_version_category_idx";
    DROP INDEX IF EXISTS "payload"."news_category_idx";

    ALTER TABLE "payload"."_news_v"
      DROP COLUMN IF EXISTS "version_category",
      DROP COLUMN IF EXISTS "version_source_name",
      DROP COLUMN IF EXISTS "version_source_url";

    ALTER TABLE "payload"."news"
      DROP COLUMN IF EXISTS "category",
      DROP COLUMN IF EXISTS "source_name",
      DROP COLUMN IF EXISTS "source_url";

    DROP TYPE IF EXISTS "payload"."enum__news_v_version_category";
    DROP TYPE IF EXISTS "payload"."enum_news_category";
  `)
}
