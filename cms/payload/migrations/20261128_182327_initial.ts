import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`users_sessions\` (
    \`_order\` integer NOT NULL,
    \`_parent_id\` integer NOT NULL,
    \`id\` text PRIMARY KEY NOT NULL,
    \`created_at\` text,
    \`expires_at\` text NOT NULL,
    FOREIGN KEY (\`_parent_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`users_sessions_order_idx\` ON \`users_sessions\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`users_sessions_parent_id_idx\` ON \`users_sessions\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`users\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`role\` text DEFAULT 'editor' NOT NULL,
    \`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`enable_a_p_i_key\` integer,
    \`api_key\` text,
    \`api_key_index\` text,
    \`email\` text NOT NULL,
    \`reset_password_token\` text,
    \`reset_password_expiration\` text,
    \`salt\` text,
    \`hash\` text,
    \`reset_password_requested_at\` text,
    \`login_attempts\` numeric DEFAULT 0,
    \`lock_until\` text
  );
  `)
  await db.run(sql`CREATE INDEX \`users_updated_at_idx\` ON \`users\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`users_created_at_idx\` ON \`users\` (\`created_at\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`users_email_idx\` ON \`users\` (\`email\`);`)
  await db.run(sql`CREATE TABLE \`website_pages\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`portable_id\` text,
    \`title\` text,
    \`heading\` text,
    \`summary\` text,
    \`path\` text,
    \`kind\` text,
    \`collection\` text,
    \`body\` text,
    \`image_upload_id\` integer,
    \`image_src\` text,
    \`image_alt\` text,
    \`image_width\` numeric,
    \`image_height\` numeric,
    \`cta_label\` text,
    \`cta_path\` text,
    \`published_at\` text,
    \`content_updated_at\` text,
    \`author\` text,
    \`index\` integer DEFAULT true,
    \`sample\` integer DEFAULT false,
    \`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`_status\` text DEFAULT 'draft',
    FOREIGN KEY (\`image_upload_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`website_pages_portable_id_idx\` ON \`website_pages\` (\`portable_id\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`website_pages_path_idx\` ON \`website_pages\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`website_pages_image_image_upload_idx\` ON \`website_pages\` (\`image_upload_id\`);`)
  await db.run(sql`CREATE INDEX \`website_pages_updated_at_idx\` ON \`website_pages\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`website_pages_created_at_idx\` ON \`website_pages\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`website_pages__status_idx\` ON \`website_pages\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_website_pages_v\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`parent_id\` integer,
    \`version_portable_id\` text,
    \`version_title\` text,
    \`version_heading\` text,
    \`version_summary\` text,
    \`version_path\` text,
    \`version_kind\` text,
    \`version_collection\` text,
    \`version_body\` text,
    \`version_image_upload_id\` integer,
    \`version_image_src\` text,
    \`version_image_alt\` text,
    \`version_image_width\` numeric,
    \`version_image_height\` numeric,
    \`version_cta_label\` text,
    \`version_cta_path\` text,
    \`version_published_at\` text,
    \`version_content_updated_at\` text,
    \`version_author\` text,
    \`version_index\` integer DEFAULT true,
    \`version_sample\` integer DEFAULT false,
    \`version_updated_at\` text,
    \`version_created_at\` text,
    \`version__status\` text DEFAULT 'draft',
    \`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`latest\` integer,
    FOREIGN KEY (\`parent_id\`) REFERENCES \`website_pages\`(\`id\`) ON UPDATE no action ON DELETE set null,
    FOREIGN KEY (\`version_image_upload_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_website_pages_v_parent_idx\` ON \`_website_pages_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_website_pages_v_version_version_portable_id_idx\` ON \`_website_pages_v\` (\`version_portable_id\`);`)
  await db.run(sql`CREATE INDEX \`_website_pages_v_version_version_path_idx\` ON \`_website_pages_v\` (\`version_path\`);`)
  await db.run(sql`CREATE INDEX \`_website_pages_v_version_image_version_image_upload_idx\` ON \`_website_pages_v\` (\`version_image_upload_id\`);`)
  await db.run(sql`CREATE INDEX \`_website_pages_v_version_version_updated_at_idx\` ON \`_website_pages_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_website_pages_v_version_version_created_at_idx\` ON \`_website_pages_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_website_pages_v_version_version__status_idx\` ON \`_website_pages_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_website_pages_v_created_at_idx\` ON \`_website_pages_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_website_pages_v_updated_at_idx\` ON \`_website_pages_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_website_pages_v_latest_idx\` ON \`_website_pages_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`site_policies\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`policy_id\` text,
    \`title\` text,
    \`body\` text,
    \`status\` text DEFAULT 'draft',
    \`effective_date\` text,
    \`reviewed_by\` text,
    \`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`_status\` text DEFAULT 'draft'
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`site_policies_policy_id_idx\` ON \`site_policies\` (\`policy_id\`);`)
  await db.run(sql`CREATE INDEX \`site_policies_updated_at_idx\` ON \`site_policies\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`site_policies_created_at_idx\` ON \`site_policies\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`site_policies__status_idx\` ON \`site_policies\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_site_policies_v\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`parent_id\` integer,
    \`version_policy_id\` text,
    \`version_title\` text,
    \`version_body\` text,
    \`version_status\` text DEFAULT 'draft',
    \`version_effective_date\` text,
    \`version_reviewed_by\` text,
    \`version_updated_at\` text,
    \`version_created_at\` text,
    \`version__status\` text DEFAULT 'draft',
    \`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`latest\` integer,
    FOREIGN KEY (\`parent_id\`) REFERENCES \`site_policies\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_site_policies_v_parent_idx\` ON \`_site_policies_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_site_policies_v_version_version_policy_id_idx\` ON \`_site_policies_v\` (\`version_policy_id\`);`)
  await db.run(sql`CREATE INDEX \`_site_policies_v_version_version_updated_at_idx\` ON \`_site_policies_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_site_policies_v_version_version_created_at_idx\` ON \`_site_policies_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_site_policies_v_version_version__status_idx\` ON \`_site_policies_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_site_policies_v_created_at_idx\` ON \`_site_policies_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_site_policies_v_updated_at_idx\` ON \`_site_policies_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_site_policies_v_latest_idx\` ON \`_site_policies_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`site_redirects\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`from\` text NOT NULL,
    \`to\` text NOT NULL,
    \`status\` text DEFAULT '301' NOT NULL,
    \`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`site_redirects_from_idx\` ON \`site_redirects\` (\`from\`);`)
  await db.run(sql`CREATE INDEX \`site_redirects_updated_at_idx\` ON \`site_redirects\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`site_redirects_created_at_idx\` ON \`site_redirects\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`media\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`alt\` text NOT NULL,
    \`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`url\` text,
    \`thumbnail_u_r_l\` text,
    \`filename\` text,
    \`mime_type\` text,
    \`filesize\` numeric,
    \`width\` numeric,
    \`height\` numeric,
    \`focal_x\` numeric,
    \`focal_y\` numeric
  );
  `)
  await db.run(sql`CREATE INDEX \`media_updated_at_idx\` ON \`media\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`media_created_at_idx\` ON \`media\` (\`created_at\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`media_filename_idx\` ON \`media\` (\`filename\`);`)
  await db.run(sql`CREATE TABLE \`payload_kv\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`key\` text NOT NULL,
    \`data\` text NOT NULL
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`payload_kv_key_idx\` ON \`payload_kv\` (\`key\`);`)
  await db.run(sql`CREATE TABLE \`payload_locked_documents\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`global_slug\` text,
    \`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_global_slug_idx\` ON \`payload_locked_documents\` (\`global_slug\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_updated_at_idx\` ON \`payload_locked_documents\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_created_at_idx\` ON \`payload_locked_documents\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`payload_locked_documents_rels\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`order\` integer,
    \`parent_id\` integer NOT NULL,
    \`path\` text NOT NULL,
    \`users_id\` integer,
    \`website_pages_id\` integer,
    \`site_policies_id\` integer,
    \`site_redirects_id\` integer,
    \`media_id\` integer,
    FOREIGN KEY (\`parent_id\`) REFERENCES \`payload_locked_documents\`(\`id\`) ON UPDATE no action ON DELETE cascade,
    FOREIGN KEY (\`users_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade,
    FOREIGN KEY (\`website_pages_id\`) REFERENCES \`website_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade,
    FOREIGN KEY (\`site_policies_id\`) REFERENCES \`site_policies\`(\`id\`) ON UPDATE no action ON DELETE cascade,
    FOREIGN KEY (\`site_redirects_id\`) REFERENCES \`site_redirects\`(\`id\`) ON UPDATE no action ON DELETE cascade,
    FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_order_idx\` ON \`payload_locked_documents_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_parent_idx\` ON \`payload_locked_documents_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_path_idx\` ON \`payload_locked_documents_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_users_id_idx\` ON \`payload_locked_documents_rels\` (\`users_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_website_pages_id_idx\` ON \`payload_locked_documents_rels\` (\`website_pages_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_site_policies_id_idx\` ON \`payload_locked_documents_rels\` (\`site_policies_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_site_redirects_id_idx\` ON \`payload_locked_documents_rels\` (\`site_redirects_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_media_id_idx\` ON \`payload_locked_documents_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE TABLE \`payload_preferences\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`key\` text,
    \`value\` text,
    \`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_preferences_key_idx\` ON \`payload_preferences\` (\`key\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_updated_at_idx\` ON \`payload_preferences\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_created_at_idx\` ON \`payload_preferences\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`payload_preferences_rels\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`order\` integer,
    \`parent_id\` integer NOT NULL,
    \`path\` text NOT NULL,
    \`users_id\` integer,
    FOREIGN KEY (\`parent_id\`) REFERENCES \`payload_preferences\`(\`id\`) ON UPDATE no action ON DELETE cascade,
    FOREIGN KEY (\`users_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_order_idx\` ON \`payload_preferences_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_parent_idx\` ON \`payload_preferences_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_path_idx\` ON \`payload_preferences_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_users_id_idx\` ON \`payload_preferences_rels\` (\`users_id\`);`)
  await db.run(sql`CREATE TABLE \`payload_migrations\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`name\` text,
    \`batch\` numeric,
    \`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_migrations_updated_at_idx\` ON \`payload_migrations\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`payload_migrations_created_at_idx\` ON \`payload_migrations\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`site_settings_nav\` (
    \`_order\` integer NOT NULL,
    \`_parent_id\` integer NOT NULL,
    \`id\` text PRIMARY KEY NOT NULL,
    \`label\` text NOT NULL,
    \`path\` text NOT NULL,
    FOREIGN KEY (\`_parent_id\`) REFERENCES \`site_settings\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`site_settings_nav_order_idx\` ON \`site_settings_nav\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`site_settings_nav_parent_id_idx\` ON \`site_settings_nav\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`site_settings\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`name\` text NOT NULL,
    \`description\` text NOT NULL,
    \`contact_email\` text,
    \`logo_upload_id\` integer,
    \`logo_src\` text,
    \`logo_alt\` text,
    \`logo_width\` numeric,
    \`logo_height\` numeric,
    \`share_image_upload_id\` integer,
    \`share_image_src\` text,
    \`share_image_alt\` text,
    \`share_image_width\` numeric,
    \`share_image_height\` numeric,
    \`business_type\` text DEFAULT 'Organization',
    \`sample\` integer DEFAULT false,
    \`updated_at\` text,
    \`created_at\` text,
    FOREIGN KEY (\`logo_upload_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
    FOREIGN KEY (\`share_image_upload_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`site_settings_logo_logo_upload_idx\` ON \`site_settings\` (\`logo_upload_id\`);`)
  await db.run(sql`CREATE INDEX \`site_settings_share_image_share_image_upload_idx\` ON \`site_settings\` (\`share_image_upload_id\`);`)
  await db.run(sql`CREATE TABLE \`_site_settings_v_version_nav\` (
    \`_order\` integer NOT NULL,
    \`_parent_id\` integer NOT NULL,
    \`id\` integer PRIMARY KEY NOT NULL,
    \`label\` text NOT NULL,
    \`path\` text NOT NULL,
    \`_uuid\` text,
    FOREIGN KEY (\`_parent_id\`) REFERENCES \`_site_settings_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_site_settings_v_version_nav_order_idx\` ON \`_site_settings_v_version_nav\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_site_settings_v_version_nav_parent_id_idx\` ON \`_site_settings_v_version_nav\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_site_settings_v\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`version_name\` text NOT NULL,
    \`version_description\` text NOT NULL,
    \`version_contact_email\` text,
    \`version_logo_upload_id\` integer,
    \`version_logo_src\` text,
    \`version_logo_alt\` text,
    \`version_logo_width\` numeric,
    \`version_logo_height\` numeric,
    \`version_share_image_upload_id\` integer,
    \`version_share_image_src\` text,
    \`version_share_image_alt\` text,
    \`version_share_image_width\` numeric,
    \`version_share_image_height\` numeric,
    \`version_business_type\` text DEFAULT 'Organization',
    \`version_sample\` integer DEFAULT false,
    \`version_updated_at\` text,
    \`version_created_at\` text,
    \`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    FOREIGN KEY (\`version_logo_upload_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
    FOREIGN KEY (\`version_share_image_upload_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_site_settings_v_version_logo_version_logo_upload_idx\` ON \`_site_settings_v\` (\`version_logo_upload_id\`);`)
  await db.run(sql`CREATE INDEX \`_site_settings_v_version_share_image_version_share_image_idx\` ON \`_site_settings_v\` (\`version_share_image_upload_id\`);`)
  await db.run(sql`CREATE INDEX \`_site_settings_v_created_at_idx\` ON \`_site_settings_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_site_settings_v_updated_at_idx\` ON \`_site_settings_v\` (\`updated_at\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`users_sessions\`;`)
  await db.run(sql`DROP TABLE \`users\`;`)
  await db.run(sql`DROP TABLE \`website_pages\`;`)
  await db.run(sql`DROP TABLE \`_website_pages_v\`;`)
  await db.run(sql`DROP TABLE \`site_policies\`;`)
  await db.run(sql`DROP TABLE \`_site_policies_v\`;`)
  await db.run(sql`DROP TABLE \`site_redirects\`;`)
  await db.run(sql`DROP TABLE \`media\`;`)
  await db.run(sql`DROP TABLE \`payload_kv\`;`)
  await db.run(sql`DROP TABLE \`payload_locked_documents\`;`)
  await db.run(sql`DROP TABLE \`payload_locked_documents_rels\`;`)
  await db.run(sql`DROP TABLE \`payload_preferences\`;`)
  await db.run(sql`DROP TABLE \`payload_preferences_rels\`;`)
  await db.run(sql`DROP TABLE \`payload_migrations\`;`)
  await db.run(sql`DROP TABLE \`site_settings_nav\`;`)
  await db.run(sql`DROP TABLE \`site_settings\`;`)
  await db.run(sql`DROP TABLE \`_site_settings_v_version_nav\`;`)
  await db.run(sql`DROP TABLE \`_site_settings_v\`;`)
}
