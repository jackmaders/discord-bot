CREATE TABLE `notes` (
	`created_at` integer NOT NULL,
	`guild_id` text NOT NULL,
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`note_text` text NOT NULL,
	`user_id` text NOT NULL
);
