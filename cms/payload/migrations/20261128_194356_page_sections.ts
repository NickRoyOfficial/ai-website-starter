import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`website_pages_blocks_cards_items\` (
    \`_order\` integer NOT NULL,
    \`_parent_id\` text NOT NULL,
    \`id\` text PRIMARY KEY NOT NULL,
    \`title\` text,
    \`summary\` text,
    \`link_label\` text,
    \`link_path\` text,
    FOREIGN KEY (\`_parent_id\`) REFERENCES \`website_pages_blocks_cards\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`website_pages_blocks_cards_items_order_idx\` ON \`website_pages_blocks_cards_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`website_pages_blocks_cards_items_parent_id_idx\` ON \`website_pages_blocks_cards_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`website_pages_blocks_cards\` (
    \`_order\` integer NOT NULL,
    \`_parent_id\` integer NOT NULL,
    \`_path\` text NOT NULL,
    \`id\` text PRIMARY KEY NOT NULL,
    \`section_id\` text,
    \`heading\` text,
    \`block_name\` text,
    FOREIGN KEY (\`_parent_id\`) REFERENCES \`website_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`website_pages_blocks_cards_order_idx\` ON \`website_pages_blocks_cards\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`website_pages_blocks_cards_parent_id_idx\` ON \`website_pages_blocks_cards\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`website_pages_blocks_cards_path_idx\` ON \`website_pages_blocks_cards\` (\`_path\`);`)
  await db.run(sql`CREATE TABLE \`website_pages_blocks_faq_items\` (
    \`_order\` integer NOT NULL,
    \`_parent_id\` text NOT NULL,
    \`id\` text PRIMARY KEY NOT NULL,
    \`question\` text,
    \`answer\` text,
    FOREIGN KEY (\`_parent_id\`) REFERENCES \`website_pages_blocks_faq\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`website_pages_blocks_faq_items_order_idx\` ON \`website_pages_blocks_faq_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`website_pages_blocks_faq_items_parent_id_idx\` ON \`website_pages_blocks_faq_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`website_pages_blocks_faq\` (
    \`_order\` integer NOT NULL,
    \`_parent_id\` integer NOT NULL,
    \`_path\` text NOT NULL,
    \`id\` text PRIMARY KEY NOT NULL,
    \`section_id\` text,
    \`heading\` text,
    \`block_name\` text,
    FOREIGN KEY (\`_parent_id\`) REFERENCES \`website_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`website_pages_blocks_faq_order_idx\` ON \`website_pages_blocks_faq\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`website_pages_blocks_faq_parent_id_idx\` ON \`website_pages_blocks_faq\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`website_pages_blocks_faq_path_idx\` ON \`website_pages_blocks_faq\` (\`_path\`);`)
  await db.run(sql`CREATE TABLE \`website_pages_blocks_cta\` (
    \`_order\` integer NOT NULL,
    \`_parent_id\` integer NOT NULL,
    \`_path\` text NOT NULL,
    \`id\` text PRIMARY KEY NOT NULL,
    \`section_id\` text,
    \`heading\` text,
    \`body\` text,
    \`action_label\` text,
    \`action_path\` text,
    \`block_name\` text,
    FOREIGN KEY (\`_parent_id\`) REFERENCES \`website_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`website_pages_blocks_cta_order_idx\` ON \`website_pages_blocks_cta\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`website_pages_blocks_cta_parent_id_idx\` ON \`website_pages_blocks_cta\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`website_pages_blocks_cta_path_idx\` ON \`website_pages_blocks_cta\` (\`_path\`);`)
  await db.run(sql`CREATE TABLE \`_website_pages_v_blocks_cards_items\` (
    \`_order\` integer NOT NULL,
    \`_parent_id\` integer NOT NULL,
    \`id\` integer PRIMARY KEY NOT NULL,
    \`title\` text,
    \`summary\` text,
    \`link_label\` text,
    \`link_path\` text,
    \`_uuid\` text,
    FOREIGN KEY (\`_parent_id\`) REFERENCES \`_website_pages_v_blocks_cards\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_website_pages_v_blocks_cards_items_order_idx\` ON \`_website_pages_v_blocks_cards_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_website_pages_v_blocks_cards_items_parent_id_idx\` ON \`_website_pages_v_blocks_cards_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_website_pages_v_blocks_cards\` (
    \`_order\` integer NOT NULL,
    \`_parent_id\` integer NOT NULL,
    \`_path\` text NOT NULL,
    \`id\` integer PRIMARY KEY NOT NULL,
    \`section_id\` text,
    \`heading\` text,
    \`_uuid\` text,
    \`block_name\` text,
    FOREIGN KEY (\`_parent_id\`) REFERENCES \`_website_pages_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_website_pages_v_blocks_cards_order_idx\` ON \`_website_pages_v_blocks_cards\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_website_pages_v_blocks_cards_parent_id_idx\` ON \`_website_pages_v_blocks_cards\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_website_pages_v_blocks_cards_path_idx\` ON \`_website_pages_v_blocks_cards\` (\`_path\`);`)
  await db.run(sql`CREATE TABLE \`_website_pages_v_blocks_faq_items\` (
    \`_order\` integer NOT NULL,
    \`_parent_id\` integer NOT NULL,
    \`id\` integer PRIMARY KEY NOT NULL,
    \`question\` text,
    \`answer\` text,
    \`_uuid\` text,
    FOREIGN KEY (\`_parent_id\`) REFERENCES \`_website_pages_v_blocks_faq\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_website_pages_v_blocks_faq_items_order_idx\` ON \`_website_pages_v_blocks_faq_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_website_pages_v_blocks_faq_items_parent_id_idx\` ON \`_website_pages_v_blocks_faq_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_website_pages_v_blocks_faq\` (
    \`_order\` integer NOT NULL,
    \`_parent_id\` integer NOT NULL,
    \`_path\` text NOT NULL,
    \`id\` integer PRIMARY KEY NOT NULL,
    \`section_id\` text,
    \`heading\` text,
    \`_uuid\` text,
    \`block_name\` text,
    FOREIGN KEY (\`_parent_id\`) REFERENCES \`_website_pages_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_website_pages_v_blocks_faq_order_idx\` ON \`_website_pages_v_blocks_faq\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_website_pages_v_blocks_faq_parent_id_idx\` ON \`_website_pages_v_blocks_faq\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_website_pages_v_blocks_faq_path_idx\` ON \`_website_pages_v_blocks_faq\` (\`_path\`);`)
  await db.run(sql`CREATE TABLE \`_website_pages_v_blocks_cta\` (
    \`_order\` integer NOT NULL,
    \`_parent_id\` integer NOT NULL,
    \`_path\` text NOT NULL,
    \`id\` integer PRIMARY KEY NOT NULL,
    \`section_id\` text,
    \`heading\` text,
    \`body\` text,
    \`action_label\` text,
    \`action_path\` text,
    \`_uuid\` text,
    \`block_name\` text,
    FOREIGN KEY (\`_parent_id\`) REFERENCES \`_website_pages_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_website_pages_v_blocks_cta_order_idx\` ON \`_website_pages_v_blocks_cta\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_website_pages_v_blocks_cta_parent_id_idx\` ON \`_website_pages_v_blocks_cta\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_website_pages_v_blocks_cta_path_idx\` ON \`_website_pages_v_blocks_cta\` (\`_path\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`website_pages_blocks_cards_items\`;`)
  await db.run(sql`DROP TABLE \`website_pages_blocks_cards\`;`)
  await db.run(sql`DROP TABLE \`website_pages_blocks_faq_items\`;`)
  await db.run(sql`DROP TABLE \`website_pages_blocks_faq\`;`)
  await db.run(sql`DROP TABLE \`website_pages_blocks_cta\`;`)
  await db.run(sql`DROP TABLE \`_website_pages_v_blocks_cards_items\`;`)
  await db.run(sql`DROP TABLE \`_website_pages_v_blocks_cards\`;`)
  await db.run(sql`DROP TABLE \`_website_pages_v_blocks_faq_items\`;`)
  await db.run(sql`DROP TABLE \`_website_pages_v_blocks_faq\`;`)
  await db.run(sql`DROP TABLE \`_website_pages_v_blocks_cta\`;`)
}
