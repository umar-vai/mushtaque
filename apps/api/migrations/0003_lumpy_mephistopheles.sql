CREATE TABLE `team_members` (
	`email` text PRIMARY KEY NOT NULL,
	`role` text NOT NULL,
	`sections` text NOT NULL,
	`can_add` integer DEFAULT true NOT NULL,
	`can_edit` integer DEFAULT true NOT NULL,
	`can_remove` integer DEFAULT false NOT NULL,
	`added_by` text,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL
);
