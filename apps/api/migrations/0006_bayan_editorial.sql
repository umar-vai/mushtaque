ALTER TABLE `bayans` ADD `topic` text;--> statement-breakpoint
ALTER TABLE `bayans` ADD `summary` text;--> statement-breakpoint
ALTER TABLE `bayans` ADD `featured` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `bayans` ADD `popular` integer DEFAULT false NOT NULL;