-- Second batch of legacy pages (দোয়া-দূরূদ, কুরআন, প্রবন্ধ সূচি, দৈনিক আমল, বয়ান hubs, লিখা). Each UPDATE only
-- matches while the page still holds the legacy markup, so office edits and re-runs are safe.
UPDATE `pages` SET `body` = '<p>দোয়া, মুনাজাত ও আমলের পুস্তিকা। নামে চাপ দিলে PDF খুলবে।</p>
<h2>দোয়া ও আমল</h2>
<ul>
<li><a href="/files/legacy/2024/05/منزل-ومنجيات.pdf">منزل ومنجيات</a></li>
<li><a href="/files/legacy/2024/05/গুনাহ-মাফ-চাওয়া-1.pdf">গুনাহ মাফের দোয়া</a></li>
<li><a href="/files/legacy/2024/05/শাজারা_পাঠ_সহ_দুআ_করার_পদ্ধতি.pdf">শাজারা পাঠ সহ দুআ করার পদ্ধতি</a></li>
<li><a href="/files/legacy/2024/05/মুনাজাতঃ-.pdf">মুনাজাত</a></li>
<li><a href="/files/legacy/2024/05/বদ_নজর_কিভাবে_দমন_করা_যায়.pdf">বদ নজর কিভাবে দমন করা যায়</a></li>
<li><a href="/files/legacy/2024/05/শাজারা_শরীফ__ফকীর_ড_মুশতাক_আহমদ.pdf">শাজারা শরীফ : ফকীর ড মুশতাক আহমদ</a></li>
<li><a href="/files/legacy/2024/05/অসুস্থতা_ও_বিপদের_সময়_করনীয়.pdf">অসুস্থতা ও বিপদের সময় করনীয়</a></li>
<li><a href="/files/legacy/2024/05/পুস্তক_দৈনন্দিন_জীবনের_নেক_আমল.pdf">পুস্তক দৈনন্দিন জীবনের নেক আমল</a></li>
</ul>
<h2>সবক ও তাসবীহ</h2>
<ul>
<li><a href="/files/legacy/2024/05/সবকের-কাগজ-.pdf">সবকের কাগজ</a></li>
<li><a href="/files/legacy/2024/05/সবক_দুই_ঃ_৬_তাসবীহ_উচ্চতর_পদ্ধতি.pdf">সবক দুই: ৬ তাসবীহ উচ্চতর পদ্ধতি</a></li>
<li><a href="/files/legacy/2024/05/সবক_তিন_ঃ_১২_তাসবীহ_আমলের_পদ্ধতি.pdf">সবক তিন: ১২ তাসবীহ আমলের পদ্ধতি</a></li>
</ul>', `updated_at` = (strftime('%Y-%m-%dT%H:%M:%fZ','now')) WHERE `slug` = 'দোয়া-দূরূদ' AND instr(`body`, 'ডাউনলোড') > 0;
--> statement-breakpoint
UPDATE `pages` SET `body` = '<p>বিভিন্ন ছাপার কুরআন মাজীদ। নামে চাপ দিলে PDF খুলবে (বাইরের সাইট থেকে নামে, ইন্টারনেট লাগবে)।</p>
<ul>
<li><a href="https://static.islamidars.com/uploads/store/quranbookqitab/fcfa03f7-83a5-44c8-a1cb-e28aca020237/document/42fc9049a3f1973938a779ac763e2a1e.pdf">কুরআন মাজীদ (সৌদি প্রিন্ট উর্দূ ফন্ট)</a></li>
<li><a href="https://static.islamidars.com/uploads/store/quranbookqitab/eab529c9-b3bf-4b8d-96ab-ed8c50ff9e1c/document/283d942effeead9cd8aad143b34c9b45.pdf">কুরআন মাজীদ (এমদাদিয়া হিফয ছাপা)​</a></li>
<li><a href="https://static.islamidars.com/uploads/store/quranbookqitab/53c2c09a-4b5f-4d7f-9c5b-1e3418b6527b/document/6906ff02b79c71f1a3a5c304636cf276.pdf">রঙ্গিন হাফেজী তাজবীদ কুরআন</a></li>
<li><a href="https://static.islamidars.com/uploads/store/quranbookqitab/0c9f7184-3906-44ea-84d7-664d5907e39a/document/cfe753c001fcef1f80bc9c4bc22fa164.pdf">কুরআন মাজীদ (এমদাদিয়া হিফয ছাপা-০২)</a></li>
<li><a href="https://static.islamidars.com/uploads/store/quranbookqitab/5d89ef2e-98d3-483f-859b-9263a2747fdb/document/8c8e3f7f6a78a36cec4cea359bd44593.pdf">কুরআন মাজীদ (১৫ লাইন ষ্টেন্ডার্ড)</a></li>
<li><a href="https://static.islamidars.com/uploads/store/quranbookqitab/e8c08f64-05f3-44e3-9cca-26ad3690ae65/document/fd2c74ada6869adcf5719d1ffc5bfac0.pdf">কুরআন মাজীদ (আরব ছাপা উর্দূ ফন্ট)</a></li>
<li><a href="https://static.islamidars.com/uploads/store/quranbookqitab/e9bd5010-f486-4519-b346-ae8caf34631c/document/bb3ee08d28c4f8bbf3e76fd53e3b9eb4.pdf">কুরআন মাজীদ (ইসলামী যিন্দেগী হিফয সাদা-কালো ছাপা)</a></li>
<li><a href="https://static.islamidars.com/uploads/store/quranbookqitab/b134d6e1-72e8-4779-b501-05ffe24f9c25/document/f483305df0d801784c931f37e20c930d.pdf">কুরআন মাজীদ (ইসলামী যিন্দেগী হিফয রঙ্গিন ছাপা)</a></li>
</ul>', `updated_at` = (strftime('%Y-%m-%dT%H:%M:%fZ','now')) WHERE `slug` = 'কুরআন' AND instr(`body`, '<img src=') > 0;
--> statement-breakpoint
UPDATE `pages` SET `body` = '<p>বিষয় বেছে নিন। প্রতিটি বিষয়ে হযরতের প্রবন্ধ পাবেন।</p>
<h2>১. ইসলাহ, তারবিয়াত ও আত্মশুদ্ধি</h2>
<ul>
<li><a href="/page/attoshuddhi">আত্মশুদ্ধি তথা মনকে তৈয়ার করা</a></li>
<li><a href="/page/mamulat">মুরীদ মুতাআল্লিকীনের জন্য নিয়মতান্ত্রিক মামূলাত ও আসবাক</a></li>
<li><a href="/page/zikr-morakaba">যিকির ও মোরাকাবা বিষয়ক প্রবন্ধ</a></li>
<li><a href="/page/akhlaq-adab">আখলাক ও আদাব গঠন বিষয়ক প্রবন্ধ</a></li>
<li><a href="/page/islahe-nafs">ইসলাহে নফস বিষয়ে সমকালীন বিভিন্ন বিষয়ক প্রবন্ধ</a></li>
</ul>
<h2>২. আকীদা, মারিফত ও তরীকা</h2>
<ul>
<li><a href="/page/allah-muhabbat">মহান আল্লাহ ও তাঁর হাবীবের মুহাব্বত বিষয়ক প্রবন্ধ</a></li>
<li><a href="/page/zat-sifat">মহান আল্লাহর যাত ও সিফাতের পরিচয় বিষয়ক প্রবন্ধ</a></li>
<li><a href="/page/iman-aqeeda">ঈমান ও আকীদা বিষয়ক প্রবন্ধ</a></li>
<li><a href="/page/shariat-marifat">শরীঅত তরীকত মারিফত হাকীকত বিষয়ক প্রবন্ধ</a></li>
<li><a href="/page/peer-muridi">পীর-মুরীদী বিষয়ক প্রবন্ধ</a></li>
<li><a href="/page/tariqah-silsila">তরীকতের বিভিন্ন সিলসিলা বিষয়ক প্রবন্ধ</a></li>
</ul>
<h2>৩. ইবাদাত ও শরীয়তের বিধান</h2>
<ul>
<li><a href="/page/namaz">নামাযকে তৈয়ার করা বিষয়ক প্রবন্ধ</a></li>
<li><a href="/page/ibadat">নামায রোযা হজ্জ যাকাত বিষয়ক প্রবন্ধ</a></li>
<li><a href="/page/masla-masail">আপনার জিজ্ঞাসা ও জবাব</a></li>
</ul>
<h2>৪. আকাবির, আসলাফ ও প্রতিষ্ঠান</h2>
<ul>
<li><a href="/page/madrasa-khanqah">মাদ্রাসা ও খানকা বিষয়ক প্রবন্ধ</a></li>
<li><a href="/page/haq-batil">হক ও বাতিল বিষয়ক প্রবন্ধ</a></li>
<li><a href="/page/deoband">দেওবন্দ ও দেওবন্দিয়্যাত বিষয়ক প্রবন্ধ</a></li>
<li><a href="/page/navi-sahaba">নবী ও সাহাবী বিষয়ক প্রবন্ধ</a></li>
<li><a href="/page/mashayekh-akabir">মাশায়েখ আকাবির আসলাফ বিষয়ক প্রবন্ধ</a></li>
</ul>
<h2>৫. আখিরাত, জান্নাত ও জাহান্নাম</h2>
<ul>
<li><a href="/page/mawt-akhirat">মওত কবর ও আখিরাত বিষয়ক প্রবন্ধ</a></li>
<li><a href="/page/jannat-jahannam">জান্নাত জাহান্নাম বিষয়ক প্রবন্ধ</a></li>
</ul>
<h2>৬. পরিবার ও সামাজিক জীবন</h2>
<ul>
<li><a href="/page/dampatya-jibon">আদর্শ দাম্পত্য জীবন কিভাবে গড়ে তোলা যায়</a></li>
<li><a href="/page/adarsho-poribar">আদর্শ পরিবার কিভাবে গঠন করা যায়</a></li>
</ul>
<p><a href="/articles">সব প্রবন্ধ একসাথে দেখুন</a></p>
<h2>পুস্তিকা ও লেখা (PDF)</h2>
<ul>
<li><a href="/files/legacy/2024/05/কাইফিয়্যাত_যিকরের_মধ্যে-1.pdf">কাইফিয়্যাত যিকরের মধ্যে</a></li>
<li><a href="/files/legacy/2024/05/গুনাহ-মাফ-চাওয়া-1.pdf">গুনাহ মাফ চাওয়া</a></li>
<li><a href="/files/legacy/2024/05/নসীহত_মাও_সাঈদ_আহমাদ_খান_-1.pdf">নসীহত: মাও: সাঈদ আহমাদ খান</a></li>
<li><a href="/files/legacy/2024/05/নারীগণের_প্রতি_নসীহত_০১-1.pdf">নারীগণের প্রতি নসীহত</a></li>
<li><a href="/files/legacy/2024/05/নারীদের_মুরীদ_হওয়া_প্রসঙ্গে_নীতিমালা.pdf">নারীদের মুরীদ হওয়া প্রসঙ্গে নীতিমালা</a></li>
<li><a href="/files/legacy/2024/05/নেক_আমলে_শয়তান_কখন_কিভাবে_বাধার_সৃষ্টি_করে_ও_উত্তরণের_পথ.pdf">নেক আমলে শয়তান কখন কিভাবে বাধা সৃষ্টি করে?</a></li>
<li><a href="/files/legacy/2024/05/পীরের_প্রতি_মুরীদের_আদব.pdf">পীরের প্রতি মুরিদের আদব</a></li>
<li><a href="/files/legacy/2024/05/পুস্তক_শরীঅতের_দৃষ্টিতে_বিদআত.pdf">শরীয়তের দৃষ্টিতে বিদআত্ : পুস্তক</a></li>
<li><a href="/files/legacy/2024/05/প্রবাসীদের_জন্য_আমার_মুরীদ_হওয়া_প্রসঙ্গে_পদ্ধতি_ও_নীতিমালা.pdf">প্রবাসীদের জন্য আমার মুরীদ হওয়া প্রসঙ্গে পদ্ধতি ও নীতিমালা</a></li>
<li><a href="/files/legacy/2024/05/বাইআতের_ওয়াদাসমুহ_ও_সবক_.pdf">বাইআতের ওয়াদাসমুহ ও সবক</a></li>
<li><a href="/files/legacy/2024/05/মন_ঠিক_সব_ঠিক_মন_বেঠিক_সব_বেঠিক.docx">মন ঠিক সব ঠিক মন বেঠিক সব বেঠিক</a></li>
<li><a href="/files/legacy/2024/05/শায়খে_তরীকত_থেকে_আত্মসংশোধনের_তালীম_গ্রহণের_আবশ্যকতা_কেন.pdf">শায়খে তরীকত থেকে আত্মসংশোধনের তালীম গ্রহণের আবশ্যকতা কেন?</a></li>
<li><a href="/files/legacy/2024/05/সবকের-কাগজ-.pdf">সবকের কাগজ</a></li>
<li><a href="/files/legacy/2024/05/সবক_দুই_ঃ_৬_তাসবীহ_উচ্চতর_পদ্ধতি.pdf">সবক দুই: ৬ তাসবীহ উচ্চতর পদ্ধতি</a></li>
<li><a href="/files/legacy/2024/05/সবক_তিন_ঃ_১২_তাসবীহ_আমলের_পদ্ধতি.pdf">সবক তিন: ১২ তাসবীহ আমলের পদ্ধতি</a></li>
<li><a href="/files/legacy/2024/05/হায়াতের-মোরাকাবা-.pdf">হায়াতের মোরাকাবা</a></li>
<li><a href="/files/legacy/2024/07/দারুল_উলূম_দেওবন্দ_কী_জামি_আউর_মুখতাসার_তারীখ.pdf">দারুল উলূম দেওবন্দ কী জামি আউর মুখতাসার তারীখ</a></li>
<li><a href="/files/legacy/2024/07/মাসলাকে_উলামায়ে_দেওবন্দ.pdf">মাসলাকে উলামায়ে দেওবন্দ</a></li>
</ul>', `updated_at` = (strftime('%Y-%m-%dT%H:%M:%fZ','now')) WHERE `slug` = 'essay' AND instr(`body`, '&rarr;') > 0;
--> statement-breakpoint
UPDATE `pages` SET `body` = '<h2>দৈনিক আমল</h2>
<p>তিন, ছয় ও বারো তাসবীহের গণনা এবং আজকের যিকির আমল পাতায় করতে পারবেন।</p>
<p><a href="/amal">আজকের আমল ও যিকির গণনা খুলুন</a></p>
<p><a href="/duas">দোয়া-দূরূদ</a></p>
<hr>
<h2>سُورَةُ يس</h2>
<h2>সূরা ইয়াসীন (মক্কী, ৮৩ আয়াত। এখানে প্রথম ১২ আয়াত)</h2>
<p>بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>
<h4>আয়াত ১</h4>
<p>يس ۝</p>
<p><strong>উচ্চারণ:</strong> ইয়া-সীন।</p>
<p><strong>অর্থ:</strong> ইয়া-সীন।</p>
<h4>আয়াত ২</h4>
<p>وَٱلْقُرْءَانِ ٱلْحَكِيمِ ۝</p>
<p><strong>উচ্চারণ:</strong> ওয়াল কুরআনিল হাকীম।</p>
<p><strong>অর্থ:</strong> প্রজ্ঞাময় কুরআনের শপথ।</p>
<h4>আয়াত ৩</h4>
<p>إِنَّكَ لَمِنَ ٱلْمُرْسَلِينَ ۝</p>
<p><strong>উচ্চারণ:</strong> ইন্নাকা লামিনাল মুরসালীন।</p>
<p><strong>অর্থ:</strong> নিশ্চয়ই আপনি রসূলগণের অন্তর্ভুক্ত।</p>
<h4>আয়াত ৪</h4>
<p>عَلَىٰ صِرَٰطٍ مُّسْتَقِيمٍ ۝</p>
<p><strong>উচ্চারণ:</strong> ''আলা সিরাতিম মুস্তাকীম।</p>
<p><strong>অর্থ:</strong> সরল সঠিক পথের ওপর প্রতিষ্ঠিত।</p>
<h4>আয়াত ৫</h4>
<p>تَنزِيلَ ٱلْعَزِيزِ ٱلرَّحِيمِ ۝</p>
<p><strong>উচ্চারণ:</strong> তানযীলাল ''আযীযির রাহীম।</p>
<p><strong>অর্থ:</strong> এটি পরাক্রমশালী, পরম দয়ালু আল্লাহর অবতীর্ণ।</p>
<h4>আয়াত ৬</h4>
<p>لِتُنذِرَ قَوْمًا مَّآ أُنذِرَ ءَابَآؤُهُمْ فَهُمْ غَٰفِلُونَ ۝</p>
<p><strong>উচ্চারণ:</strong> লিতুনযিরা ক্বাওমাম মা উনযিরা আবায়ুহুম ফাহুম গাফিলূন।</p>
<p><strong>অর্থ:</strong> যাতে আপনি এমন এক জাতিকে সতর্ক করেন, যাদের পিতৃপুরুষদের সতর্ক করা হয়নি, ফলে তারা গাফেল হয়ে আছে।</p>
<h4>আয়াত ৭-১২</h4>
<p>لَقَدْ حَقَّ ٱلْقَوْلُ عَلَىٰٓ أَكْثَرِهِمْ فَهُمْ لَا يُؤْمِنُونَ ۝</p>
<p>إِنَّا جَعَلْنَا فِىٓ أَعْنَٰقِهِمْ أَغْلَٰلًا فَهِيَ إِلَى ٱلْأَذْقَانِ فَهُم مُّقْمَحُونَ ۝</p>
<p>وَجَعَلْنَا مِنۢ بَيْنِ أَيْدِيهِمْ سَدًّا وَمِنْ خَلْفِهِمْ سَدًّا فَأَغْشَيْنَٰهُمْ فَهُمْ لَا يُبْصِرُونَ ۝</p>
<p><strong>সংক্ষিপ্ত অর্থ:</strong> নিশ্চয়ই তাদের অধিকাংশের জন্য শাস্তির বাণী বাস্তবায়িত হয়েছে, সুতরাং তারা ঈমান আনবে না। আমি তাদের ঘাড়ে বেড়ি পরিয়ে দিয়েছি, যা তাদের চিবুক পর্যন্ত পৌছে গেছে। ফলে তাদের মস্তকসমূহ ওপরের দিকে তুলে ধরা রয়েছে...</p>', `updated_at` = (strftime('%Y-%m-%dT%H:%M:%fZ','now')) WHERE `slug` = 'daily-amal' AND instr(`body`, '<!DOCTYPE') > 0;
--> statement-breakpoint
UPDATE `pages` SET `body` = '<p>হযরতের বাছাই করা বয়ান ভিডিও ও অডিওতে শুনুন।</p>
<p><a href="/bayan">সব বয়ান দেখুন ও শুনুন</a></p>
<p><a href="/page/audio-lectures">অডিও বয়ান (SoundCloud)</a></p>
<p><a href="/schedule">হযরতের মজলিসের সূচি</a></p>', `title` = 'বয়ান', `updated_at` = (strftime('%Y-%m-%dT%H:%M:%fZ','now')) WHERE `slug` = 'বয়ান' AND instr(`body`, 'drmushtaque.com/%e0%a6%ac') > 0;
--> statement-breakpoint
UPDATE `pages` SET `body` = '<p>এই অ্যাপেই অডিও বয়ান শুনতে পারবেন।</p>
<p><a href="/bayan">সব বয়ান (ভিডিও ও অডিও)</a></p>
<h2>SoundCloud-এ আরও</h2>
<p><a href="https://soundcloud.com/rifat-sarkar-389934273/dr-mushtaque-ahmad">আমাদের কেন নামাজে বুঝে শুনে কেরাত পড়তে হবে</a></p>
<p><a href="https://soundcloud.com/rifat-sarkar-389934273">SoundCloud-এ সব অডিও দেখুন</a></p>', `title` = 'অডিও বয়ান', `updated_at` = (strftime('%Y-%m-%dT%H:%M:%fZ','now')) WHERE `slug` = 'audio-lectures' AND instr(`body`, 'Rifat Sarkar</a>') > 0;
--> statement-breakpoint
UPDATE `pages` SET `body` = '<p>হযরতের বাছাই করা ভিডিও বয়ান বয়ান পাতায় আছে।</p>
<p><a href="/bayan">সব বয়ান দেখুন</a></p>', `title` = 'ভিডিও বয়ান', `updated_at` = (strftime('%Y-%m-%dT%H:%M:%fZ','now')) WHERE `slug` = 'ভিডিও-বয়ান' AND trim(`body`) = '';
--> statement-breakpoint
UPDATE `pages` SET `body` = `body` || '<h2>বই দুটি (PDF)</h2><p><a href="/files/legacy/2024/07/মাসলাকে_উলামায়ে_দেওবন্দ.pdf">মাসলাকে উলামায়ে দেওবন্দ</a></p><p><a href="/files/legacy/2024/07/দারুল_উলূম_দেওবন্দ_কী_জামি_আউর_মুখতাসার_তারীখ.pdf">দারুল উলূম দেওবন্দ কী জামি আউর মুখতাসার তারীখ</a></p>', `title` = 'হযরতের লেখা', `updated_at` = (strftime('%Y-%m-%dT%H:%M:%fZ','now')) WHERE `slug` = 'blog' AND instr(`body`, '/files/legacy/2024/07/') = 0;
