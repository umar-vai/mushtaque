CREATE TABLE `bookmarks` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` text NOT NULL,
	`kind` text NOT NULL,
	`ref_id` text NOT NULL,
	`title` text NOT NULL,
	`removed` integer DEFAULT false NOT NULL,
	`changed_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `bookmarks_unique` ON `bookmarks` (`user_id`,`kind`,`ref_id`);--> statement-breakpoint
ALTER TABLE `zikr_definitions` ADD `ref_key` text;--> statement-breakpoint
CREATE UNIQUE INDEX `zikr_definitions_ref_key_unique` ON `zikr_definitions` (`ref_key`);--> statement-breakpoint
-- The six zikr the app shipped with, so the office edits them in the admin panel from now on.
INSERT OR IGNORE INTO `zikr_definitions` (`ref_key`, `title`, `arabic`, `meaning`, `daily_target`, `sort_order`) VALUES
	('subhanallah', 'সুবহানাল্লাহ', 'سُبْحَانَ اللّٰهِ', 'আল্লাহ পবিত্র', 100, 10),
	('alhamdulillah', 'আলহামদুলিল্লাহ', 'اَلْحَمْدُ لِلّٰهِ', 'সমস্ত প্রশংসা আল্লাহর', 100, 20),
	('allahuakbar', 'আল্লাহু আকবার', 'اَللّٰهُ أَكْبَرُ', 'আল্লাহ সবচেয়ে বড়', 100, 30),
	('istighfar', 'ইস্তিগফার', 'أَسْتَغْفِرُ اللّٰهَ', 'আমি আল্লাহর কাছে ক্ষমা চাই', 100, 40),
	('durood', 'দরূদ শরীফ', 'اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ', 'হে আল্লাহ, মুহাম্মদ ﷺ-এর উপর রহমত বর্ষণ করুন', 300, 50),
	('kalima', 'কালিমা তাইয়্যিবা', 'لَا إِلٰهَ إِلَّا اللّٰهُ', 'আল্লাহ ছাড়া কোনো উপাস্য নেই', 100, 60);
