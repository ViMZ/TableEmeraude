CREATE TABLE `systems` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`config` text DEFAULT '{}' NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `systems_slug_unique` ON `systems` (`slug`);
--> statement-breakpoint
INSERT INTO `systems` (`id`, `name`, `slug`, `config`, `created_at`)
	SELECT `id`, `name`, `slug`, `config`, `created_at` FROM `games`;
--> statement-breakpoint
ALTER TABLE `games` ADD `system_id` text REFERENCES systems(id) ON UPDATE no action ON DELETE cascade;
--> statement-breakpoint
UPDATE `games` SET `system_id` = `id`;
--> statement-breakpoint
CREATE TABLE `__new_maps` (
	`id` text PRIMARY KEY NOT NULL,
	`system_id` text NOT NULL,
	`name` text NOT NULL,
	`image_path` text NOT NULL,
	`is_unlocked` integer DEFAULT false NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`system_id`) REFERENCES `systems`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_maps`(`id`, `system_id`, `name`, `image_path`, `is_unlocked`, `sort_order`, `created_at`)
	SELECT `id`, `game_id`, `name`, `image_path`, `is_unlocked`, `sort_order`, `created_at` FROM `maps`;
--> statement-breakpoint
DROP TABLE `maps`;
--> statement-breakpoint
ALTER TABLE `__new_maps` RENAME TO `maps`;
--> statement-breakpoint
CREATE TABLE `__new_documents` (
	`id` text PRIMARY KEY NOT NULL,
	`system_id` text NOT NULL,
	`name` text NOT NULL,
	`file_name` text NOT NULL,
	`mime_type` text NOT NULL,
	`size` integer NOT NULL,
	`is_unlocked` integer DEFAULT false NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`system_id`) REFERENCES `systems`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_documents`(`id`, `system_id`, `name`, `file_name`, `mime_type`, `size`, `is_unlocked`, `sort_order`, `created_at`)
	SELECT `id`, `game_id`, `name`, `file_name`, `mime_type`, `size`, `is_unlocked`, `sort_order`, `created_at` FROM `documents`;
--> statement-breakpoint
DROP TABLE `documents`;
--> statement-breakpoint
ALTER TABLE `__new_documents` RENAME TO `documents`;
--> statement-breakpoint
CREATE INDEX `documents_system_sort_idx` ON `documents` (`system_id`,`sort_order`);
