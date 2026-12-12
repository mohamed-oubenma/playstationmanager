/**
 * Acquisition shortlist researched on 2026-12-12. Priority is editorial, not a
 * sales rank. Charts and community ratings are separate popularity signals;
 * neither measures requests at this shop. New catalog sizes are planning estimates.
 */
(function (global) {
  'use strict';

  const sources = {
    ps4Downloads: {
      label: 'PS Store · نونبر 2026 · أمريكا وأوروبا',
      url: 'https://blog.playstation.com/2026/12/07/playstation-store-november-2026s-top-downloads/'
    },
    ps4Annual: {
      label: 'PS Store · سنة 2025 · أمريكا وأوروبا',
      url: 'https://blog.playstation.com/2026/01/14/playstation-stores-top-downloads-of-2025/'
    },
    ps4StorePlayers: {
      label: 'تقييمات PS Store · PS4/PS5 · PlatPrices',
      url: 'https://platprices.com/charts/top-rated/'
    },
    ps4Fighting: {
      label: 'Push Square · أفضل ألعاب القتال على PS4',
      url: 'https://www.pushsquare.com/guides/best-fighting-games-on-ps4'
    },
    ps4Racing: {
      label: 'Push Square · أفضل ألعاب السباق على PS4',
      url: 'https://www.pushsquare.com/guides/best-racing-games-on-ps4?page=2'
    },
    ps4Multiplayer: {
      label: 'Push Square · أفضل اللعب الجماعي المحلي',
      url: 'https://www.pushsquare.com/guides/best-local-multiplayer-games-on-ps4?page=4'
    },
    ps4Editors: {
      label: 'GamesRadar · اختيارات محرري PS4',
      url: 'https://www.gamesradar.com/best-ps4-games/'
    },
    ps4StreetFighter: {
      label: 'Push Square · Street Fighter 6',
      url: 'https://www.pushsquare.com/games/ps4/street_fighter_6'
    },
    ps4WatchDogs: {
      label: 'Push Square · مراجعة Watch Dogs 2 على PS4',
      url: 'https://www.pushsquare.com/reviews/ps4/watch_dogs_2'
    },
    ps4FarCry: {
      label: 'Push Square · مراجعة Far Cry 5 على PS4',
      url: 'https://www.pushsquare.com/reviews/ps4/far_cry_5'
    },
    ps4Mafia: {
      label: 'Push Square · مراجعة Mafia على PS4',
      url: 'https://www.pushsquare.com/reviews/ps4/mafia-definitive-edition'
    },
    ps4Sifu: {
      label: 'Push Square · Sifu ضمن ألعاب السنة',
      url: 'https://www.pushsquare.com/features/game-of-the-year-6-sifu'
    },
    ps4Prince: {
      label: 'Push Square · مراجعة The Lost Crown',
      url: 'https://www.pushsquare.com/reviews/ps5/prince-of-persia-the-lost-crown'
    },
    ps4Hades: {
      label: 'Push Square · Hades على PS4',
      url: 'https://www.pushsquare.com/games/ps4/hades'
    },
    ps4Players: {
      label: 'Push Square · اختيارات لاعبي PS4',
      url: 'https://www.pushsquare.com/guides/best-ps4-games'
    },
    ps3Players: {
      label: 'Push Square · اختيارات لاعبي PS3',
      url: 'https://www.pushsquare.com/guides/best-ps3-games-of-all-time'
    },
    ps3Sales: {
      label: 'مبيعات PS3 التاريخية · تجميع Wikipedia',
      url: 'https://en.wikipedia.org/wiki/List_of_best-selling_PlayStation_3_video_games'
    },
    ps3Editors: {
      label: 'GamesRadar · اختيارات محرري PS3',
      url: 'https://www.gamesradar.com/best-ps3-games/'
    },
    ps3Driver: {
      label: 'Push Square · مراجعة Driver على PS3',
      url: 'https://www.pushsquare.com/reviews/ps3/driver_san_francisco'
    },
    ps3MW3: {
      label: 'Push Square · مراجعة Modern Warfare 3 على PS3',
      url: 'https://www.pushsquare.com/reviews/ps3/call_of_duty_modern_warfare_3'
    },
    ps3Tekken: {
      label: 'Metacritic · تقييمات Tekken Tag Tournament 2',
      url: 'https://www.metacritic.com/game/tekken-tag-tournament-2/?platform=playstation-3'
    },
    ps3Rivals: {
      label: 'Metacritic · Need for Speed Rivals على PS3',
      url: 'https://www.metacritic.com/game/need-for-speed-rivals/user-reviews/?platform=playstation-3'
    },
    ps3SleepingDogs: {
      label: 'Push Square · مراجعة Sleeping Dogs على PS3',
      url: 'https://www.pushsquare.com/reviews/ps3/sleeping_dogs'
    },
    ps3BlackFlag: {
      label: 'Push Square · مراجعة Black Flag على PS3',
      url: 'https://www.pushsquare.com/reviews/ps3/assassins_creed_iv_black_flag'
    },
    ps3Mafia: {
      label: 'Push Square · مراجعة Mafia II على PS3',
      url: 'https://www.pushsquare.com/reviews/ps3/mafia_ii'
    },
    ps3Borderlands: {
      label: 'Push Square · مراجعة Borderlands 2 على PS3',
      url: 'https://www.pushsquare.com/reviews/ps3/borderlands_2'
    },
    ps3Sonic: {
      label: 'Push Square · مراجعة Sonic Generations على PS3',
      url: 'https://www.pushsquare.com/reviews/ps3/sonic_generations'
    },
    ps3Skate: {
      label: 'Metacritic · آراء لاعبي Skate 3 على PS3',
      url: 'https://www.metacritic.com/game/skate-3/user-reviews/?platform=playstation-3'
    },
    ps3Rising: {
      label: 'Push Square · مراجعة Metal Gear Rising على PS3',
      url: 'https://www.pushsquare.com/reviews/ps3/metal_gear_rising_revengeance'
    }
  };

  // Ordered by suggested acquisition priority, balancing popularity, variety,
  // local play and gaps in the recorded inventory. No target count or quota:
  // inclusion depends on popularity/reputation evidence, not the previous list size.
  // No local-demand score is implied.
  const shortlists = {
    PS4: [
      ['ps4-gow-2018', 'ps4Players', 'قصة كريتوس قبل Ragnarök'],
      ['ps4-spiderman-2018', 'ps4Players', 'مغامرة Spider-Man الأصلية'],
      ['ps4-batman-arkham-knight', 'ps4Downloads', 'أكشن وعالم مفتوح'],
      ['ps4-minecraft', 'ps4Downloads', 'بناء وإبداع ولعب جماعي محلي'],
      ['ps4-nfs-heat', 'ps4Downloads', 'سباق وشوارع وتعديل السيارات'],
      ['ps4-mk11', 'ps4Fighting', 'قتال بين جوج لاعبين محليا'],
      ['ps4-tekken-7', 'ps4Fighting', 'قتال بين جوج لاعبين محليا'],
      ['ps4-sf6', 'ps4StreetFighter', 'قتال تنافسي ومحلي'],
      ['ps4-db-fighterz', 'ps4Fighting', 'قتال Dragon Ball بين جوج محليا'],
      ['ps4-naruto-storm4', 'ps4StorePlayers', 'قتال وأنمي Naruto'],
      ['ps4-cod-bo3', 'ps4Downloads', 'تصويب وزومبي ولعب محلي'],
      ['ps4-elden-ring', 'ps4Players', 'عالم مفتوح وتحدي'],
      ['ps4-hogwarts-legacy', 'ps4Downloads', 'مغامرة فالعالم ديال Harry Potter'],
      ['ps4-bloodborne', 'ps4Players', 'تحدي وأكشن ورعب'],
      ['ps4-sekiro', 'ps4Downloads', 'قتال ساموراي وتحدي'],
      ['ps4-horizon-zd', 'ps4Players', 'البداية ديال سلسلة Horizon'],
      ['ps4-days-gone', 'ps4Players', 'زومبي وعالم مفتوح'],
      ['ps4-ac-odyssey', 'ps4Downloads', 'مغامرة وعالم مفتوح'],
      ['ps4-re7', 'ps4Players', 'رعب وبقاء بمنظور الشخص الأول'],
      ['ps4-re-village', 'ps4StorePlayers', 'رعب وقصة Resident Evil Village'],
      ['ps4-gow-3-remastered', 'ps4Players', 'مغامرة كريتوس الكلاسيكية'],
      ['ps4-uncharted-collection', 'ps4Players', 'الأجزاء الثلاثة اللولة ديال Uncharted'],
      ['ps4-injustice-2', 'ps4Downloads', 'أبطال DC وقتال محلي'],
      ['ps4-crash-trilogy', 'ps4Players', 'ثلاث مغامرات Crash'],
      ['ps4-spyro-trilogy', 'ps4Downloads', 'ثلاث مغامرات Spyro'],
      ['ps4-rayman-legends', 'ps4Players', 'منصات ولعب جماعي محلي'],
      ['ps4-gang-beasts', 'ps4Downloads', 'لعب حفلات ومعارك محلية'],
      ['ps4-unravel-two', 'ps4Downloads', 'ألغاز وتعاون بين جوج محليا'],
      ['ps4-overcooked-2', 'ps4Annual', 'طبخ وتعاون جماعي محلي'],
      ['ps4-the-forest', 'ps4Downloads', 'رعب وبناء وبقاء', 'التعاون أونلاين؛ ما فيهاش تقسيم الشاشة.'],
      ['ps4-ac-origins', 'ps4Annual', 'مغامرة فمصر القديمة'],
      ['ps4-shadow-of-war', 'ps4Downloads', 'أكشن وعالم Middle-earth'],
      ['ps4-nier-automata', 'ps4Players', 'أكشن وقصة'],
      ['ps4-dark-souls-3', 'ps4Players', 'تحدي وقتال'],
      ['ps4-persona-5-royal', 'ps4Players', 'قصة طويلة وتقمص أدوار'],
      ['ps4-ff7-remake', 'ps4Players', 'أكشن وتقمص أدوار'],
      ['ps4-ratchet-clank', 'ps4Players', 'مغامرة ومنصات'],
      ['ps4-doom-eternal', 'ps4Players', 'تصويب سريع'],
      ['ps4-horizon-fw', 'ps4Players', 'تكملة مغامرة Horizon'],
      ['ps4-mkxl', 'ps4Downloads', 'نسخة XL من Mortal Kombat X', 'مؤشر التحميلات للعبة Mortal Kombat X، ماشي لنسخة XL بوحدها.'],
      ['ps4-titanfall-2', 'ps4Players', 'حملة تصويب وقصة'],
      ['ps4-stray', 'ps4Players', 'مغامرة قصيرة بالقطة'],
      ['ps4-rdr1', 'ps4StorePlayers', 'قصة John Marston والغرب الأمريكي'],
      ['ps4-sleeping-dogs', 'ps4StorePlayers', 'عالم مفتوح وقتال فهونغ كونغ'],
      ['ps4-mgsv', 'ps4Editors', 'تسلل ومهام بعالم مفتوح'],
      ['ps4-bf1', 'ps4Editors', 'حملة تصويب فالحرب العالمية الأولى'],
      ['ps4-bf5', 'ps4Annual', 'تصويب وحرب عالمية ثانية', 'اللعب الجماعي أونلاين؛ الحملة كتتلعب بوحدك.'],
      ['ps4-farcry-5', 'ps4FarCry', 'عالم مفتوح وتصويب'],
      ['ps4-farcry-3-classic', 'ps4StorePlayers', 'مغامرة Jason و Vaas الكلاسيكية'],
      ['ps4-watch-dogs-2', 'ps4WatchDogs', 'هاكينغ وعالم مفتوح'],
      ['ps4-mafia-definitive', 'ps4Mafia', 'قصة مافيا وسياقة'],
      ['ps4-sifu', 'ps4Sifu', 'كونغ فو وتحدي'],
      ['ps4-lies-of-p', 'ps4StorePlayers', 'أكشن وتحدي لمحبي Souls'],
      ['ps4-pop-lost-crown', 'ps4Prince', 'منصات وقتال واستكشاف', 'المراجعة للنسخة PS5؛ كاينة نسخة PS4 رسمية.'],
      ['ps4-kena', 'ps4StorePlayers', 'مغامرة واستكشاف'],
      ['ps4-star-wars-jedi', 'ps4StorePlayers', 'قصة Star Wars وقتال بالسيف'],
      ['ps4-gt7', 'ps4Racing', 'سباق ومحاكاة السيارات', 'التقدم ومعظم المحتوى كيحتاج اتصال بالإنترنت؛ تأكد من ملاءمتها للجهاز.'],
      ['ps4-little-nightmares-2', 'ps4StorePlayers', 'رعب وألغاز'],
      ['ps4-cuphead', 'ps4Multiplayer', 'تحدي وتعاون بين جوج محليا'],
      ['ps4-sackboy', 'ps4StorePlayers', 'منصات وتعاون عائلي محلي'],
      ['ps4-re3-remake', 'ps4StorePlayers', 'رعب Nemesis ومغامرة Jill'],
      ['ps4-metro-exodus', 'ps4StorePlayers', 'تصويب وبقاء وقصة'],
      ['ps4-cod-mw-2019', 'ps4StorePlayers', 'حملة Modern Warfare الحديثة', 'تأكد من وجود حزم الحملة المطلوبة والتحديثات؛ الأونلاين كيحتاج PSN.'],
      ['ps4-rocket-league', 'ps4Multiplayer', 'كرة وسيارات ولعب محلي', 'اللعبة مجانية؛ الأونلاين كيحتاج اتصال وحساب مناسب.'],
      ['ps4-mass-effect-legendary', 'ps4Players', 'ثلاثية خيال علمي وقصة'],
      ['ps4-skyrim', 'ps4Players', 'عالم مفتوح وتنانين'],
      ['ps4-dmc5', 'ps4Players', 'قتال كومبوهات وأكشن'],
      ['ps4-uncharted-lost-legacy', 'ps4Players', 'مغامرة Chloe و Nadine'],
      ['ps4-shadow-colossus', 'ps4Players', 'مغامرة وقتال العمالقة'],
      ['ps4-monster-hunter-world', 'ps4Players', 'صيد وحوش وتطوير العتاد', 'التعاون أونلاين؛ ما فيهاش تقسيم الشاشة.'],
      ['ps4-yakuza-0', 'ps4Players', 'قصة جريمة وقتال'],
      ['ps4-bioshock-collection', 'ps4StorePlayers', 'مجموعة قصص وتصويب BioShock'],
      ['ps4-alien-isolation', 'ps4Players', 'رعب وتسلل'],
      ['ps4-hollow-knight', 'ps4Players', 'استكشاف وقتال وتحدي'],
      ['ps4-stardew-valley', 'ps4Downloads', 'فلاحة وبناء وتعاون'],
      ['ps4-dying-light', 'ps4StorePlayers', 'باركور وزومبي وبقاء'],
      ['ps4-fallout-4', 'ps4Editors', 'عالم مفتوح وبقاء وقصة'],
      ['ps4-hades', 'ps4Hades', 'أكشن ومحاولات متجددة'],
      ['ps4-ghost-recon-wildlands', 'ps4Downloads', 'مهام تكتيكية بعالم مفتوح', 'التعاون أونلاين؛ ما فيهاش تقسيم الشاشة.'],
      ['ps4-borderlands-handsome', 'ps4StorePlayers', 'تصويب وغنائم وتعاون محلي'],
      ['ps4-doom-2016', 'ps4Editors', 'حملة تصويب سريعة'],
      ['ps4-infamous-second-son', 'ps4StorePlayers', 'قوى خارقة وعالم مفتوح'],
      ['ps4-until-dawn', 'ps4Players', 'رعب واختيارات كتبدل القصة'],
      ['ps4-bf4', 'ps4StorePlayers', 'حملة تصويب حديثة', 'اللعب الجماعي أونلاين؛ ما فيهاش تقسيم الشاشة.'],
      ['ps4-ac-black-flag', 'ps4Players', 'قراصنة ومغامرة بحرية'],
      ['ps4-dark-souls-remastered', 'ps4Players', 'مغامرة Souls الأصلية محسنة'],
      ['ps4-re-hd', 'ps4Players', 'رعب القصر الكلاسيكي'],
      ['ps4-life-is-strange', 'ps4StorePlayers', 'قصة واختيارات'],
      ['ps4-ff10-remaster', 'ps4Players', 'مغامرات Final Fantasy X و X-2'],
      ['ps4-dragon-age-inquisition', 'ps4StorePlayers', 'تقمص أدوار ومغامرة فانتازيا'],
      ['ps4-wolfenstein-2', 'ps4Editors', 'حملة تصويب وقصة'],
      ['ps4-dishonored-2', 'ps4Editors', 'تسلل وقدرات واختيارات'],
      ['ps4-wreckfest', 'ps4Racing', 'سباق واصطدامات'],
      ['ps4-dirt-rally-2', 'ps4Racing', 'رالي ومحاكاة السياقة', 'بعض أوضاع المسيرة كتحتاج الإنترنت.'],
      ['ps4-guardians-galaxy', 'ps4StorePlayers', 'مغامرة أبطال Marvel'],
      ['ps4-subnautica', 'ps4StorePlayers', 'استكشاف وبقاء تحت الماء'],
      ['ps4-control', 'ps4StorePlayers', 'قوى خارقة وقصة غامضة'],
      ['ps4-outlast', 'ps4StorePlayers', 'رعب وتخبي وهروب'],
      ['ps4-dbz-xenoverse-2', 'ps4Fighting', 'قتال ومهام Dragon Ball'],
      ['ps4-nioh-2', 'ps4StorePlayers', 'ساموراي وأكشن وتحدي'],
      ['ps4-tomb-raider-definitive', 'ps4Players', 'بداية مغامرات Lara الحديثة'],
      ['ps4-evil-within-2', 'ps4Players', 'رعب وبقاء']
    ],
    PS3: [
      ['ps3-gt5', 'ps3Sales', 'من أكثر ألعاب PS3 مبيعا', 'السيرفرات مسدودة؛ اللعب أوفلاين هو المقصود.'],
      ['ps3-gow-collection', 'ps3Players', 'God of War I و II فمجموعة وحدة'],
      ['ps3-dead-space', 'ps3Players', 'رعب وبقاء'],
      ['ps3-batman-arkham-asylum', 'ps3Players', 'بداية سلسلة Batman Arkham'],
      ['ps3-gt6', 'ps3Sales', 'من ألعاب PS3 بمبيعات بالملايين', 'السيرفرات مسدودة؛ اللعب أوفلاين هو المقصود.'],
      ['ps3-tekken-tag2', 'ps3Tekken', 'قتال فرق ولعب محلي'],
      ['ps3-portal-2', 'ps3Players', 'ألغاز وتعاون محلي'],
      ['ps3-bioshock', 'ps3Players', 'تصويب وقصة'],
      ['ps3-mass-effect-2', 'ps3Players', 'خيال علمي وقصة واختيارات'],
      ['ps3-demons-souls', 'ps3Players', 'أكشن وتحدي', 'السيرفرات الرسمية مسدودة؛ كاين اللعب أوفلاين.'],
      ['ps3-dark-souls', 'ps3Players', 'أكشن وتحدي'],
      ['ps3-ratchet-crack-in-time', 'ps3Players', 'مغامرة ومنصات'],
      ['ps3-dead-space-2', 'ps3Players', 'تكملة رعب Dead Space'],
      ['ps3-rayman-legends', 'ps3Players', 'منصات ولعب جماعي محلي'],
      ['ps3-lbp2', 'ps3Players', 'إبداع ومنصات ولعب محلي', 'السيرفرات مسدودة؛ ما كايناش مستويات المجتمع أونلاين.'],
      ['ps3-mgs-hd', 'ps3Players', 'مجموعة Metal Gear الكلاسيكية'],
      ['ps3-burnout-paradise', 'ps3Editors', 'سباق أركيد وعالم مفتوح', 'السيرفرات مسدودة؛ ما فيهاش سباق بتقسيم الشاشة.'],
      ['ps3-driver-sf', 'ps3Driver', 'مطاردات وسباق ولعب محلي'],
      ['ps3-ac2', 'ps3Players', 'مغامرة Ezio الكلاسيكية'],
      ['ps3-infamous', 'ps3Players', 'البداية ديال قصة inFAMOUS'],
      ['ps3-skyrim', 'ps3Players', 'عالم مفتوح وتقمص أدوار'],
      ['ps3-cod4', 'ps3Players', 'حملة Modern Warfare الأصلية'],
      ['ps3-cod-mw3', 'ps3MW3', 'تكملة Modern Warfare وطور Spec Ops'],
      ['ps3-killzone-2', 'ps3Players', 'حملة تصويب', 'السيرفرات الرسمية مسدودة.'],
      ['ps3-resistance-3', 'ps3Players', 'حملة تصويب وتعاون محلي', 'السيرفرات الرسمية مسدودة؛ التعاون المحلي باقي ممكن.'],
      ['ps3-rayman-origins', 'ps3Players', 'منصات وتعاون محلي'],
      ['ps3-bioshock-infinite', 'ps3Players', 'تصويب وقصة'],
      ['ps3-ico-shadow', 'ps3Players', 'ICO و Shadow of the Colossus'],
      ['ps3-gow-collection-2', 'ps3Players', 'Chains of Olympus و Ghost of Sparta'],
      ['ps3-persona-5', 'ps3Players', 'قصة وتقمص أدوار؛ النسخة الأصلية'],
      ['ps3-uncharted-1', 'ps3Sales', 'الجزء الأول من Uncharted'],
      ['ps3-gow-ascension', 'ps3Sales', 'مغامرة إضافية لكريتوس'],
      ['ps3-journey', 'ps3Players', 'استكشاف ومغامرة قصيرة'],
      ['ps3-sleeping-dogs', 'ps3SleepingDogs', 'عالم مفتوح وقتال فهونغ كونغ'],
      ['ps3-ac-black-flag', 'ps3BlackFlag', 'قراصنة ومغامرة بحرية'],
      ['ps3-mafia-2', 'ps3Mafia', 'قصة جريمة ومافيا'],
      ['ps3-nfs-rivals', 'ps3Rivals', 'سباق ومطاردات الشرطة'],
      ['ps3-heavy-rain', 'ps3Editors', 'قصة بوليسية واختيارات'],
      ['ps3-deus-ex-human-revolution', 'ps3Editors', 'تسلل وخيال علمي واختيارات'],
      ['ps3-walking-dead', 'ps3Players', 'قصة واختيارات بعالم الزومبي'],
      ['ps3-orange-box', 'ps3Players', 'Half-Life 2 و Portal ضمن مجموعة', 'الاختيار للحملات الفردية؛ ماشي وعد بخدمة Team Fortress 2 أونلاين.'],
      ['ps3-ratchet-tools', 'ps3Players', 'مغامرة Ratchet الكلاسيكية'],
      ['ps3-sly-collection', 'ps3Players', 'ثلاثية Sly Cooper'],
      ['ps3-kingdom-hearts-25', 'ps3Players', 'مغامرات Disney و Kingdom Hearts'],
      ['ps3-dragon-age-origins', 'ps3Players', 'تقمص أدوار وقصة واختيارات'],
      ['ps3-wolf-among-us', 'ps3Players', 'تحقيق وقصة واختيارات'],
      ['ps3-fallout-3', 'ps3Players', 'عالم مفتوح بعد الكارثة'],
      ['ps3-fallout-new-vegas', 'ps3Players', 'عالم مفتوح واختيارات وقصة'],
      ['ps3-ni-no-kuni', 'ps3Players', 'مغامرة فانتازيا وأنمي'],
      ['ps3-valkyria-chronicles', 'ps3Players', 'معارك تكتيكية وقصة'],
      ['ps3-ratchet-collection', 'ps3Players', 'ثلاثية Ratchet & Clank الأصلية'],
      ['ps3-yakuza-5', 'ps3Editors', 'قصة جريمة وقتال وأنشطة'],
      ['ps3-xcom-enemy-unknown', 'ps3Editors', 'استراتيجية ومعارك تكتيكية'],
      ['ps3-wolfenstein-new-order', 'ps3Editors', 'حملة تصويب وقصة'],
      ['ps3-super-street-fighter-4', 'ps3Editors', 'قتال تنافسي ومحلي'],
      ['ps3-borderlands-2', 'ps3Borderlands', 'تصويب وغنائم وتعاون محلي'],
      ['ps3-sonic-generations', 'ps3Sonic', 'مغامرات Sonic الكلاسيكية والحديثة'],
      ['ps3-skate-3', 'ps3Skate', 'تزلج وتحديات'],
      ['ps3-metal-gear-rising', 'ps3Rising', 'قتال سيوف وأكشن Raiden']
    ]
  };

  // Only genuinely missing catalog IDs are added. Sizes are approximate GB,
  // and these entries stay unavailable until the owner confirms possession.
  const additions = [
    ['ps4-gang-beasts', 'Gang Beasts', 'عصابات قانق بيست لعب جماعي حفلات', 'قتال وتحدي', 3],
    ['ps4-unravel-two', 'Unravel Two', 'انرافل 2 تعاون جوج خيط', 'أطفال وعائلة', 4],
    ['ps4-overcooked-2', 'Overcooked! 2', 'اوفر كوكد 2 طبخ مطبخ تعاون', 'أطفال وعائلة', 8],
    ['ps4-the-forest', 'The Forest', 'ذا فورست الغابة رعب بقاء', 'رعب وبقاء', 6],
    ['ps4-shadow-of-war', 'Middle-earth: Shadow of War', 'ميدل ايرث شادو اوف وار سيد الخواتم', 'أكشن وعالم مفتوح', 60],
    ['ps4-persona-5-royal', 'Persona 5 Royal', 'بيرسونا 5 رويال انمي', 'مغامرة وقصة', 40],
    ['ps4-ff7-remake', 'Final Fantasy VII Remake', 'فاينل فانتسي 7 ريميك', 'مغامرة وقصة', 90],
    ['ps4-ratchet-clank', 'Ratchet & Clank (2016)', 'راتشت اند كلانك روبوت', 'أطفال وعائلة', 28],
    ['ps4-titanfall-2', 'Titanfall 2', 'تايتن فول 2 روبوتات تصويب', 'حرب وتصويب', 35],
    ['ps3-gt5', 'Gran Turismo 5', 'جران توريزمو 5 سيارات', 'سباق السيارات', 20],
    ['ps3-dead-space', 'Dead Space', 'ديد سبيس 1 فضاء', 'رعب وبقاء', 11],
    ['ps3-batman-arkham-asylum', 'Batman: Arkham Asylum', 'باتمان اركام اسايلم', 'أكشن وعالم مفتوح', 8],
    ['ps3-portal-2', 'Portal 2', 'بورتال 2 ألغاز تعاون', 'مغامرة وقصة', 12],
    ['ps3-bioshock', 'BioShock', 'بيوشوك 1 رابتشر', 'حرب وتصويب', 8],
    ['ps3-mass-effect-2', 'Mass Effect 2', 'ماس ايفكت 2 فضاء', 'مغامرة وقصة', 13],
    ['ps3-demons-souls', "Demon's Souls (PS3)", 'ديمون سولز تحدي', 'مغامرة وقصة', 8],
    ['ps3-dark-souls', 'Dark Souls', 'دارك سولز 1 تحدي', 'مغامرة وقصة', 5],
    ['ps3-ratchet-crack-in-time', 'Ratchet & Clank: A Crack in Time', 'راتشت كلانك كراك ان تايم', 'أطفال وعائلة', 18],
    ['ps3-dead-space-2', 'Dead Space 2', 'ديد سبيس 2 فضاء', 'رعب وبقاء', 12],
    ['ps3-mgs-hd', 'Metal Gear Solid HD Collection', 'ميتال جير سوليد مجموعة 2 3 بيس ووكر', 'مغامرة وقصة', 22],
    ['ps3-burnout-paradise', 'Burnout Paradise', 'بيرناوت بارادايس سيارات', 'سباق السيارات', 4],
    ['ps3-ac2', "Assassin's Creed II", 'اساسنز كريد 2 ايزيو', 'أكشن وعالم مفتوح', 7],
    ['ps3-infamous', 'inFAMOUS', 'انفيموس 1 كهرباء كول', 'أكشن وعالم مفتوح', 7],
    ['ps3-skyrim', 'The Elder Scrolls V: Skyrim', 'سكاي ريم سكايرم تنانين', 'مغامرة وقصة', 6],
    ['ps3-cod4', 'Call of Duty 4: Modern Warfare', 'كول اوف ديوتي 4 مودرن وارفير', 'حرب وتصويب', 7],
    ['ps3-killzone-2', 'Killzone 2', 'كيل زون 2 حرب', 'حرب وتصويب', 13],
    ['ps3-resistance-3', 'Resistance 3', 'ريزيستانس 3 مقاومة تعاون', 'حرب وتصويب', 22],
    ['ps3-rayman-origins', 'Rayman Origins', 'رايمان اوريجنز تعاون', 'أطفال وعائلة', 3],
    ['ps3-bioshock-infinite', 'BioShock Infinite', 'بيوشوك انفنت', 'حرب وتصويب', 17],
    ['ps3-ico-shadow', 'ICO & Shadow of the Colossus Collection', 'ايكو شادو اوف ذا كولوسس العمالقة', 'مغامرة وقصة', 7],
    ['ps3-gow-collection-2', 'God of War Collection: Volume II (Origins Collection)', 'غاد اوف وار اوريجنز غوست سبارتا شاينز اوليمبوس', 'مغامرة وقصة', 19],
    ['ps3-persona-5', 'Persona 5 (PS3)', 'بيرسونا 5 انمي', 'مغامرة وقصة', 17],
    ['ps3-uncharted-1', "Uncharted: Drake's Fortune", 'انشارتد 1 دريك فورتشن', 'مغامرة وقصة', 21],
    ['ps3-journey', 'Journey', 'جورني رحلة صحراء', 'مغامرة وقصة', 2],
    ['ps4-mass-effect-legendary', 'Mass Effect Legendary Edition', 'ماس ايفكت ليجندري ثلاثية فضاء', 'مغامرة وقصة', 100],
    ['ps4-skyrim', 'The Elder Scrolls V: Skyrim Special Edition', 'سكاي ريم سكايرم تنانين', 'مغامرة وقصة', 25],
    ['ps4-dmc5', 'Devil May Cry 5', 'ديفل ماي كراي 5 دانتي نيرو', 'أكشن وعالم مفتوح', 35],
    ['ps4-uncharted-lost-legacy', 'Uncharted: The Lost Legacy', 'انشارتد لوست ليغاسي كلوي نادين', 'مغامرة وقصة', 45],
    ['ps4-shadow-colossus', 'Shadow of the Colossus (2018)', 'شادو اوف ذا كولوسس العمالقة', 'مغامرة وقصة', 14],
    ['ps4-monster-hunter-world', 'Monster Hunter: World', 'مونستر هنتر وورلد صيد وحوش', 'مغامرة وقصة', 35],
    ['ps4-yakuza-0', 'Yakuza 0', 'ياكوزا زيرو كيريو ماجيما', 'أكشن وعالم مفتوح', 26],
    ['ps4-bioshock-collection', 'BioShock: The Collection', 'بيوشوك كوليكشن مجموعة انفنت', 'حرب وتصويب', 70],
    ['ps4-alien-isolation', 'Alien: Isolation', 'اليان ايزوليشن فضائي', 'رعب وبقاء', 25],
    ['ps4-hollow-knight', 'Hollow Knight: Voidheart Edition', 'هولو نايت فارس', 'مغامرة وقصة', 9],
    ['ps4-stardew-valley', 'Stardew Valley', 'ستارديو فالي مزرعة فلاحة', 'أطفال وعائلة', 2],
    ['ps4-dying-light', 'Dying Light', 'داينغ لايت 1 زومبي باركور', 'رعب وبقاء', 30],
    ['ps4-fallout-4', 'Fallout 4', 'فولاوت 4 بقاء', 'أكشن وعالم مفتوح', 35],
    ['ps4-hades', 'Hades', 'هيدز هاديس اساطير', 'أكشن وعالم مفتوح', 9],
    ['ps4-ghost-recon-wildlands', "Tom Clancy's Ghost Recon: Wildlands", 'غوست ريكون وايلد لاندز جنود', 'حرب وتصويب', 60],
    ['ps4-borderlands-handsome', 'Borderlands: The Handsome Collection', 'بوردرلاندز 2 هاندسم مجموعة تعاون', 'حرب وتصويب', 35],
    ['ps4-doom-2016', 'DOOM (2016)', 'دوم 2016 شياطين', 'حرب وتصويب', 50],
    ['ps4-infamous-second-son', 'inFAMOUS Second Son', 'انفيموس سيكند سون دخان', 'أكشن وعالم مفتوح', 24],
    ['ps4-until-dawn', 'Until Dawn (PS4)', 'انتل دون ان تيل داون رعب قصة', 'رعب وبقاء', 45],
    ['ps4-bf4', 'Battlefield 4', 'باتلفيلد 4 حرب', 'حرب وتصويب', 35],
    ['ps4-ac-black-flag', "Assassin's Creed IV: Black Flag", 'اساسنز كريد 4 بلاك فلاغ قراصنة', 'أكشن وعالم مفتوح', 25],
    ['ps4-dark-souls-remastered', 'Dark Souls Remastered', 'دارك سولز 1 ريماستر', 'مغامرة وقصة', 8],
    ['ps4-re-hd', 'Resident Evil HD Remaster', 'ريزيدنت ايفل 1 القصر', 'رعب وبقاء', 16],
    ['ps4-life-is-strange', 'Life Is Strange: Complete Season', 'لايف از سترينج ماكس كلوي', 'مغامرة وقصة', 15],
    ['ps4-ff10-remaster', 'Final Fantasy X/X-2 HD Remaster', 'فاينل فانتسي 10 تيدوس يونا', 'مغامرة وقصة', 35],
    ['ps4-dragon-age-inquisition', 'Dragon Age: Inquisition', 'دراغون ايج انكويزيشن تنانين', 'مغامرة وقصة', 45],
    ['ps4-wolfenstein-2', 'Wolfenstein II: The New Colossus', 'وولفنشتاين 2 نيو كولوسس', 'حرب وتصويب', 55],
    ['ps4-dishonored-2', 'Dishonored 2', 'ديسونرد 2 كورفو ايميلي', 'مغامرة وقصة', 50],
    ['ps4-wreckfest', 'Wreckfest', 'ريك فيست تصادم سيارات', 'سباق السيارات', 25],
    ['ps4-dirt-rally-2', 'DiRT Rally 2.0', 'ديرت رالي 2 سيارات', 'سباق السيارات', 45],
    ['ps4-guardians-galaxy', "Marvel's Guardians of the Galaxy", 'غارديانز حراس المجرة مارفل', 'مغامرة وقصة', 45],
    ['ps4-subnautica', 'Subnautica', 'سبنوتيكا غواص بحر بقاء', 'مغامرة وقصة', 15],
    ['ps4-control', 'Control', 'كنترول جيسي قوى خارقة', 'مغامرة وقصة', 35],
    ['ps4-outlast', 'Outlast', 'اوتلاست 1 رعب', 'رعب وبقاء', 6],
    ['ps4-dbz-xenoverse-2', 'Dragon Ball Xenoverse 2', 'دراغون بول زينوفيرس 2', 'قتال وتحدي', 20],
    ['ps4-nioh-2', 'Nioh 2', 'نيوه 2 ساموراي', 'مغامرة وقصة', 40],
    ['ps4-tomb-raider-definitive', 'Tomb Raider: Definitive Edition', 'تومب رايدر 2013 لارا', 'مغامرة وقصة', 22],
    ['ps4-evil-within-2', 'The Evil Within 2', 'ايفل ويذن 2 رعب', 'رعب وبقاء', 35],
    ['ps3-heavy-rain', 'Heavy Rain', 'هيفي رين مطر تحقيق', 'مغامرة وقصة', 25],
    ['ps3-deus-ex-human-revolution', 'Deus Ex: Human Revolution', 'ديوس اكس هيومن ريفولوشن جنسن', 'مغامرة وقصة', 9],
    ['ps3-walking-dead', 'The Walking Dead: Season One', 'واكينغ ديد 1 لي كليمنتين', 'مغامرة وقصة', 5],
    ['ps3-orange-box', 'The Orange Box', 'اورنج بوكس هاف لايف 2 بورتال', 'حرب وتصويب', 10],
    ['ps3-ratchet-tools', 'Ratchet & Clank: Tools of Destruction', 'راتشت كلانك تولز ديستراكشن', 'أطفال وعائلة', 18],
    ['ps3-sly-collection', 'The Sly Collection', 'سلاي كوبر مجموعة ثلاثية', 'أطفال وعائلة', 22],
    ['ps3-kingdom-hearts-25', 'Kingdom Hearts HD 2.5 ReMIX', 'كينغدوم هارتس 2 ديزني سورا', 'مغامرة وقصة', 25],
    ['ps3-dragon-age-origins', 'Dragon Age: Origins', 'دراغون ايج اوريجنز تنانين', 'مغامرة وقصة', 10],
    ['ps3-wolf-among-us', 'The Wolf Among Us', 'ولف امونغ اس بيغبي تحقيق', 'مغامرة وقصة', 5],
    ['ps3-fallout-3', 'Fallout 3', 'فولاوت 3 بقاء', 'مغامرة وقصة', 8],
    ['ps3-fallout-new-vegas', 'Fallout: New Vegas', 'فولاوت نيو فيغاس', 'مغامرة وقصة', 9],
    ['ps3-ni-no-kuni', 'Ni no Kuni: Wrath of the White Witch', 'نينو كوني انمي ساحرة', 'مغامرة وقصة', 22],
    ['ps3-valkyria-chronicles', 'Valkyria Chronicles', 'فالكيريا كرونيكلز حرب تكتيك', 'مغامرة وقصة', 18],
    ['ps3-ratchet-collection', 'Ratchet & Clank Collection', 'راتشت كلانك مجموعة ثلاثية', 'أطفال وعائلة', 12],
    ['ps3-yakuza-5', 'Yakuza 5', 'ياكوزا 5 كيريو', 'أكشن وعالم مفتوح', 24],
    ['ps3-xcom-enemy-unknown', 'XCOM: Enemy Unknown', 'اكس كوم استراتيجية تكتيك', 'حرب وتصويب', 8],
    ['ps3-wolfenstein-new-order', 'Wolfenstein: The New Order', 'وولفنشتاين نيو اوردر', 'حرب وتصويب', 20],
    ['ps3-super-street-fighter-4', 'Super Street Fighter IV: Arcade Edition', 'سوبر ستريت فايتر 4 اركيد', 'قتال وتحدي', 12],
    ['ps3-borderlands-2', 'Borderlands 2', 'بوردرلاندز 2 تعاون تصويب', 'حرب وتصويب', 8],
    ['ps3-sonic-generations', 'Sonic Generations', 'سونيك جينيريشنز الاجيال', 'أطفال وعائلة', 9],
    ['ps3-skate-3', 'Skate 3', 'سكايت 3 سكيت بورد تزلج', 'كرة القدم والرياضة', 7],
    ['ps3-metal-gear-rising', 'Metal Gear Rising: Revengeance', 'ميتال جير رايزينغ رايدن', 'أكشن وعالم مفتوح', 20]
  ];

  additions.forEach(function (row) {
    if (global.PSData.STARTER_GAMES.some(function (game) { return game.id === row[0]; })) return;
    global.PSData.STARTER_GAMES.push({
      id: row[0], title: row[1], aliases: row[2],
      platform: row[0].startsWith('ps4-') ? 'PS4' : 'PS3',
      genre: row[3], sizeGb: row[4], defaultAvailable: false
    });
  });

  const games = {};
  Object.keys(shortlists).forEach(function (platform) {
    shortlists[platform].forEach(function (row, index) {
      games[row[0]] = {
        platform: platform, priority: index + 1, sourceId: row[1],
        reason: row[2], note: row[3] || ''
      };
    });
  });

  // This researched edition replaces the historical seed recommendation flags.
  global.PSData.STARTER_GAMES.forEach(function (game) {
    game.recommended = Boolean(games[game.id]);
  });
  global.PSData.RECOMMENDATIONS = {
    revision: '2026-12-12.2', reviewedAt: '12/12/2026', sources: sources, games: games
  };
})(window);
