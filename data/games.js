/**
 * Curated catalog of 104 PS4 games and 71 PS3 games,
 * pre-synced with the shop owner's real external drives (E:, F:, Drive 3) and D:\GAMES PS3 / D:\GAMES PS4.
 */
(function (global) {
  'use strict';

  const CONSOLE_MODELS = [
    {
      id: 'ps4-fat',
      name: 'PS4 Fat',
      platform: 'PS4',
      subtitle: 'النسخة اللولة (السميكة)',
      defaultDiskGb: 500,
      diskOptions: [500, 1000, 2000]
    },
    {
      id: 'ps4-slim',
      name: 'PS4 Slim',
      platform: 'PS4',
      subtitle: 'سليم (النسخة الرقيقة)',
      defaultDiskGb: 500,
      diskOptions: [500, 1000, 2000]
    },
    {
      id: 'ps4-pro',
      name: 'PS4 Pro',
      platform: 'PS4',
      subtitle: 'برو (4K)',
      defaultDiskGb: 1000,
      diskOptions: [1000, 2000]
    },
    {
      id: 'ps3-fat',
      name: 'PS3 Fat',
      platform: 'PS3',
      subtitle: 'النسخة اللولة (الكبيرة)',
      defaultDiskGb: 160,
      diskOptions: [80, 160, 320, 500]
    },
    {
      id: 'ps3-slim',
      name: 'PS3 Slim',
      platform: 'PS3',
      subtitle: 'سليم (CFW / HEN)',
      defaultDiskGb: 320,
      diskOptions: [120, 160, 250, 320, 500, 1000]
    },
    {
      id: 'ps3-super-slim',
      name: 'PS3 Super Slim',
      platform: 'PS3',
      subtitle: 'سوبر سليم (HEN)',
      defaultDiskGb: 500,
      diskOptions: [12, 250, 500, 1000]
    }
  ];

  const GENRES = [
    'كرة القدم والرياضة',
    'أكشن وعالم مفتوح',
    'حرب وتصويب',
    'قتال وتحدي',
    'سباق السيارات',
    'مغامرة وقصة',
    'رعب وبقاء',
    'أطفال وعائلة'
  ];

  function getUsableDiskGb(nominalGb, platform) {
    const mapPs4 = {
      500: 408,
      1000: 860,
      2000: 1750
    };
    const mapPs3 = {
      12: 9,
      80: 64,
      120: 97,
      160: 130,
      250: 205,
      320: 265,
      500: 413,
      1000: 828
    };
    const map = platform === 'PS4' ? mapPs4 : mapPs3;
    if (map[nominalGb]) return map[nominalGb];
    return Math.max(5, Math.round(nominalGb * 0.82));
  }

  const STARTER_GAMES = [
    // =========================================================================
    // PS4 — AVAILABLE IN SHOP (38 verified games from E:, F:, Drive 3, D:)
    // =========================================================================
    {
      id: 'ps4-pes-2027-monster',
      title: 'eFootball PES 2027 (Monster Patch 7.05)',
      aliases: 'pes 27 بيس 2027 باتش كرة قدم',
      platform: 'PS4',
      genre: 'كرة القدم والرياضة',
      sizeGb: 88,
      defaultAvailable: true,
      defaultDriveTag: 'Disque 3',
      recommended: true
    },
    {
      id: 'ps4-fc-27',
      title: 'EA Sports FC 27 (Patch / Mod)',
      aliases: 'fifa 27 fc27 فيفا 27 كرة قدم',
      platform: 'PS4',
      genre: 'كرة القدم والرياضة',
      sizeGb: 63,
      defaultAvailable: true,
      defaultDriveTag: 'Disque F:',
      recommended: true
    },
    {
      id: 'ps4-fc-26',
      title: 'EA Sports FC 26 (CUSA52342)',
      aliases: 'fifa 26 fc26 فيفا 26 كرة قدم',
      platform: 'PS4',
      genre: 'كرة القدم والرياضة',
      sizeGb: 44,
      defaultAvailable: true,
      defaultDriveTag: 'Disque F:',
      recommended: true
    },
    {
      id: 'ps4-ufc-3',
      title: 'EA Sports UFC 3',
      aliases: 'ufc 3 مصارعة قتال',
      platform: 'PS4',
      genre: 'كرة القدم والرياضة',
      sizeGb: 18,
      defaultAvailable: true,
      defaultDriveTag: 'Disque F:',
      recommended: false
    },
    {
      id: 'ps4-wwe-2k25',
      title: 'WWE 2K25',
      aliases: 'مصارعة حرة كاتش wwe 25',
      platform: 'PS4',
      genre: 'كرة القدم والرياضة',
      sizeGb: 87,
      defaultAvailable: true,
      defaultDriveTag: 'Disque F:',
      recommended: true
    },
    {
      id: 'ps4-gta-v',
      title: 'Grand Theft Auto V (GTA V)',
      aliases: 'gta 5 جي تي ا حرامي السيارات',
      platform: 'PS4',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 44,
      defaultAvailable: true,
      defaultDriveTag: 'Disque F: / D:',
      recommended: true
    },
    {
      id: 'ps4-rdr2',
      title: 'Red Dead Redemption 2',
      aliases: 'rdr2 ريد ديد 2 كاوبوي',
      platform: 'PS4',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 101,
      defaultAvailable: true,
      defaultDriveTag: 'Disque E:',
      recommended: true
    },
    {
      id: 'ps4-ac-mirage',
      title: "Assassin's Creed Mirage",
      aliases: 'اساسنز كريد السراب بغداد',
      platform: 'PS4',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 38,
      defaultAvailable: true,
      defaultDriveTag: 'Disque E:',
      recommended: true
    },
    {
      id: 'ps4-witcher-3',
      title: 'The Witcher 3: Wild Hunt',
      aliases: 'ويتشر 3 الساحر',
      platform: 'PS4',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 36,
      defaultAvailable: true,
      defaultDriveTag: 'Disque F:',
      recommended: false
    },
    {
      id: 'ps4-gow-ragnarok',
      title: 'God of War Ragnarök',
      aliases: 'غاد اوف وار راغناروك كريتوس',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 108,
      defaultAvailable: true,
      defaultDriveTag: 'Disque 3',
      recommended: true
    },
    {
      id: 'ps4-spiderman-miles',
      title: "Marvel's Spider-Man: Miles Morales",
      aliases: 'سبايدر مان مايلز موراليس الرجل العنكبوت',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 50,
      defaultAvailable: true,
      defaultDriveTag: 'Disque E: / F:',
      recommended: true
    },
    {
      id: 'ps4-tlou2',
      title: 'The Last of Us Part II',
      aliases: 'ذا لاست اوف اس 2',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 91,
      defaultAvailable: true,
      defaultDriveTag: 'Disque E:',
      recommended: true
    },
    {
      id: 'ps4-tlou-remastered',
      title: 'The Last of Us Remastered (Arabic)',
      aliases: 'ذا لاست اوف اس 1 معربة عربية',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 45,
      defaultAvailable: true,
      defaultDriveTag: 'Disque F:',
      recommended: true
    },
    {
      id: 'ps4-uncharted-4',
      title: "Uncharted 4: A Thief's End",
      aliases: 'انشارتد 4',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 58,
      defaultAvailable: true,
      defaultDriveTag: 'Disque F:',
      recommended: true
    },
    {
      id: 'ps4-ghost-tsushima',
      title: 'Ghost of Tsushima',
      aliases: 'شبح تسوشيما الساموراي',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 45,
      defaultAvailable: true,
      defaultDriveTag: 'Disque E:',
      recommended: true
    },
    {
      id: 'ps4-detroit',
      title: 'Detroit: Become Human',
      aliases: 'ديترويت روبوت',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 40,
      defaultAvailable: true,
      defaultDriveTag: 'Disque E:',
      recommended: false
    },
    {
      id: 'ps4-a-plague-tale',
      title: 'A Plague Tale: Innocence',
      aliases: 'بليغ تيل الطاعون',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 35,
      defaultAvailable: true,
      defaultDriveTag: 'Disque E:',
      recommended: false
    },
    {
      id: 'ps4-rise-tomb-raider',
      title: 'Rise of the Tomb Raider',
      aliases: 'تومب رايدر لارا كروفت',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 17,
      defaultAvailable: true,
      defaultDriveTag: 'Disque E:',
      recommended: false
    },
    {
      id: 'ps4-shadow-tomb-raider',
      title: 'Shadow of the Tomb Raider',
      aliases: 'شادو اوف تومب رايدر لارا كروفت',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 25,
      defaultAvailable: true,
      defaultDriveTag: 'Disque E:',
      recommended: false
    },
    {
      id: 'ps4-hellblade',
      title: "Hellblade: Senua's Sacrifice",
      aliases: 'هيل بليد سينوا',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 21,
      defaultAvailable: true,
      defaultDriveTag: 'Disque F:',
      recommended: false
    },
    {
      id: 'ps4-it-takes-two',
      title: 'It Takes Two (2 Players)',
      aliases: 'ات تيكس تو زوج لاعبين',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 35,
      defaultAvailable: true,
      defaultDriveTag: 'Disque F:',
      recommended: true
    },
    {
      id: 'ps4-a-way-out',
      title: 'A Way Out (2 Players)',
      aliases: 'الهروب من السجن زوج لاعبين',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 16,
      defaultAvailable: true,
      defaultDriveTag: 'Disque F:',
      recommended: true
    },
    {
      id: 'ps4-cod-bo6',
      title: 'Call of Duty: Black Ops 6 (Arabic)',
      aliases: 'cod bo6 كول اوف ديوتي بلاك اوبس 6 معربة حرب',
      platform: 'PS4',
      genre: 'حرب وتصويب',
      sizeGb: 57,
      defaultAvailable: true,
      defaultDriveTag: 'Disque E:',
      recommended: true
    },
    {
      id: 'ps4-demon-slayer',
      title: 'Demon Slayer: Kimetsu no Yaiba - The Hinokami Chronicles',
      aliases: 'ديمون سلاير قاتل الشياطين انمي قتال',
      platform: 'PS4',
      genre: 'قتال وتحدي',
      sizeGb: 45,
      defaultAvailable: true,
      defaultDriveTag: 'Disque E: / F:',
      recommended: false
    },
    {
      id: 'ps4-dbz-kakarot',
      title: 'Dragon Ball Z: Kakarot',
      aliases: 'دراغون بول كاكاروت غوكو',
      platform: 'PS4',
      genre: 'قتال وتحدي',
      sizeGb: 31,
      defaultAvailable: true,
      defaultDriveTag: 'Disque F: / D:',
      recommended: true
    },
    {
      id: 'ps4-gt-sport',
      title: 'Gran Turismo Sport',
      aliases: 'غران توريزمو سبورت سيارات سباق',
      platform: 'PS4',
      genre: 'سباق السيارات',
      sizeGb: 102,
      defaultAvailable: true,
      defaultDriveTag: 'Disque F:',
      recommended: false
    },
    {
      id: 'ps4-nfs-hot-pursuit',
      title: 'Need for Speed: Hot Pursuit Remastered',
      aliases: 'نيد فور سبيد بوليس سيارات سباق',
      platform: 'PS4',
      genre: 'سباق السيارات',
      sizeGb: 21,
      defaultAvailable: true,
      defaultDriveTag: 'Disque F:',
      recommended: false
    },
    {
      id: 'ps4-dirt-5',
      title: 'DIRT 5',
      aliases: 'ديرت 5 رالي سباق',
      platform: 'PS4',
      genre: 'سباق السيارات',
      sizeGb: 25,
      defaultAvailable: true,
      defaultDriveTag: 'Disque E:',
      recommended: false
    },
    {
      id: 'ps4-motogp-24',
      title: 'MotoGP 24',
      aliases: 'موطور موطو جي بي سباق دراجات',
      platform: 'PS4',
      genre: 'سباق السيارات',
      sizeGb: 19,
      defaultAvailable: true,
      defaultDriveTag: 'Disque F:',
      recommended: false
    },
    {
      id: 'ps4-snowrunner',
      title: 'SnowRunner (مع التعريب)',
      aliases: 'سنو رانر شاحنات كاميو معربة',
      platform: 'PS4',
      genre: 'سباق السيارات',
      sizeGb: 34,
      defaultAvailable: true,
      defaultDriveTag: 'Disque E:',
      recommended: false
    },
    {
      id: 'ps4-ctr-nitro',
      title: 'Crash Team Racing Nitro-Fueled',
      aliases: 'كراش سيارات سباق زوج لاعبين',
      platform: 'PS4',
      genre: 'سباق السيارات',
      sizeGb: 21,
      defaultAvailable: true,
      defaultDriveTag: 'Disque F:',
      recommended: true
    },
    {
      id: 'ps4-blur-launcher',
      title: 'Blur Launcher (PS4 Mod)',
      aliases: 'بلور سباق سيارات 4 لاعبين',
      platform: 'PS4',
      genre: 'سباق السيارات',
      sizeGb: 1,
      defaultAvailable: true,
      defaultDriveTag: 'Disque E:',
      recommended: false
    },
    {
      id: 'ps4-re4-remake',
      title: 'Resident Evil 4 Remake',
      aliases: 'رزدنت ايفل 4 ريميك ليون',
      platform: 'PS4',
      genre: 'رعب وبقاء',
      sizeGb: 31,
      defaultAvailable: true,
      defaultDriveTag: 'Disque F:',
      recommended: true
    },
    {
      id: 'ps4-re2-remake',
      title: 'Resident Evil 2 Remake',
      aliases: 'رزدنت ايفل 2 ريميك',
      platform: 'PS4',
      genre: 'رعب وبقاء',
      sizeGb: 23,
      defaultAvailable: true,
      defaultDriveTag: 'Disque E:',
      recommended: false
    },
    {
      id: 'ps4-re6',
      title: 'Resident Evil 6',
      aliases: 'رزدنت ايفل 6 زومبي زوج لاعبين',
      platform: 'PS4',
      genre: 'رعب وبقاء',
      sizeGb: 15,
      defaultAvailable: true,
      defaultDriveTag: 'Disque E:',
      recommended: false
    },
    {
      id: 'ps4-crash-4',
      title: "Crash Bandicoot 4: It's About Time",
      aliases: 'كراش 4 اطفال',
      platform: 'PS4',
      genre: 'أطفال وعائلة',
      sizeGb: 21,
      defaultAvailable: true,
      defaultDriveTag: 'Disque F:',
      recommended: false
    },
    {
      id: 'ps4-minecraft-story-2',
      title: 'Minecraft: Story Mode - Season Two',
      aliases: 'ماين كرافت ستوري مود اطفال',
      platform: 'PS4',
      genre: 'أطفال وعائلة',
      sizeGb: 7,
      defaultAvailable: true,
      defaultDriveTag: 'Disque F:',
      recommended: false
    },
    {
      id: 'ps4-sonic-mania-plus',
      title: 'Sonic Mania Plus',
      aliases: 'سونيك مانيا اطفال',
      platform: 'PS4',
      genre: 'أطفال وعائلة',
      sizeGb: 1,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },

    // =========================================================================
    // PS4 — TOP REQUESTED GAMES TO DOWNLOAD LATER (66 games, total 104 PS4 games)
    // =========================================================================
    // كرة القدم والرياضة
    {
      id: 'ps4-efootball-pes2021',
      title: 'eFootball PES 2021 (Season Update)',
      aliases: 'pes 21 بيس 2021 كرة قدم',
      platform: 'PS4',
      genre: 'كرة القدم والرياضة',
      sizeGb: 42,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-fc-25',
      title: 'EA Sports FC 25',
      aliases: 'fifa 25 fc25 فيفا 25',
      platform: 'PS4',
      genre: 'كرة القدم والرياضة',
      sizeGb: 48,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-fc-24',
      title: 'EA Sports FC 24',
      aliases: 'fifa 24 fc24 فيفا 24',
      platform: 'PS4',
      genre: 'كرة القدم والرياضة',
      sizeGb: 45,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-fifa-23',
      title: 'FIFA 23',
      aliases: 'فيفا 23',
      platform: 'PS4',
      genre: 'كرة القدم والرياضة',
      sizeGb: 44,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-fifa-19',
      title: 'FIFA 19',
      aliases: 'فيفا 19',
      platform: 'PS4',
      genre: 'كرة القدم والرياضة',
      sizeGb: 38,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-ufc-4',
      title: 'EA Sports UFC 4',
      aliases: 'ufc 4 قتال مصارعة',
      platform: 'PS4',
      genre: 'كرة القدم والرياضة',
      sizeGb: 26,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-nba-2k24',
      title: 'NBA 2K24',
      aliases: 'باسكيط كرة السلة',
      platform: 'PS4',
      genre: 'كرة القدم والرياضة',
      sizeGb: 62,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-rocket-league',
      title: 'Rocket League',
      aliases: 'روكيت ليغ كرة سيارات',
      platform: 'PS4',
      genre: 'كرة القدم والرياضة',
      sizeGb: 18,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-riders-republic',
      title: 'Riders Republic',
      aliases: 'بيكالات تزلج رياضة',
      platform: 'PS4',
      genre: 'كرة القدم والرياضة',
      sizeGb: 28,
      defaultAvailable: false,
      recommended: false
    },

    // أكشن وعالم مفتوح
    {
      id: 'ps4-gta-trilogy',
      title: 'GTA: The Trilogy (San Andreas / Vice City / III)',
      aliases: 'gta san andreas فايس سيتي',
      platform: 'PS4',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 22,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-rdr1',
      title: 'Red Dead Redemption (PS4)',
      aliases: 'rdr1 ريد ديد 1 كاوبوي',
      platform: 'PS4',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 11,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-ac-valhalla',
      title: "Assassin's Creed Valhalla",
      aliases: 'اساسنز كريد فالهالا',
      platform: 'PS4',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 68,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-ac-odyssey',
      title: "Assassin's Creed Odyssey",
      aliases: 'اساسنز كريد اوديسي',
      platform: 'PS4',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 55,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-ac-origins',
      title: "Assassin's Creed Origins",
      aliases: 'اساسنز كريد اوريجنز مصر',
      platform: 'PS4',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 48,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-ac-unity',
      title: "Assassin's Creed Unity",
      aliases: 'اساسنز كريد يونيتي باريس',
      platform: 'PS4',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 44,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-watch-dogs-2',
      title: 'Watch Dogs 2',
      aliases: 'واتش دوغز 2 هاكر',
      platform: 'PS4',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 34,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-watch-dogs-legion',
      title: 'Watch Dogs: Legion',
      aliases: 'واتش دوغز ليجيون',
      platform: 'PS4',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 45,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-mafia-definitive',
      title: 'Mafia: Definitive Edition',
      aliases: 'مافيا 1 ريميك',
      platform: 'PS4',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 38,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-mafia-2-definitive',
      title: 'Mafia II: Definitive Edition',
      aliases: 'مافيا 2',
      platform: 'PS4',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 43,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-cyberpunk-2077',
      title: 'Cyberpunk 2077',
      aliases: 'سايبربانك',
      platform: 'PS4',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 75,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-sleeping-dogs',
      title: 'Sleeping Dogs: Definitive Edition',
      aliases: 'سليبينغ دوغز',
      platform: 'PS4',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 18,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-batman-arkham-knight',
      title: 'Batman: Arkham Knight',
      aliases: 'باتمان اركام نايت',
      platform: 'PS4',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 52,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-mad-max',
      title: 'Mad Max',
      aliases: 'ماد ماكس',
      platform: 'PS4',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 34,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-just-cause-4',
      title: 'Just Cause 4',
      aliases: 'جاست كوز 4',
      platform: 'PS4',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 46,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-sifu',
      title: 'Sifu',
      aliases: 'سيفو كونغ فو قتال',
      platform: 'PS4',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 10,
      defaultAvailable: false,
      recommended: true
    },

    // مغامرة وقصة
    {
      id: 'ps4-gow-2018',
      title: 'God of War (2018)',
      aliases: 'غاد اوف وار 2018 كريتوس',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 46,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-gow-3-remastered',
      title: 'God of War III Remastered',
      aliases: 'غاد اوف وار 3 كريتوس',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 42,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-spiderman-2018',
      title: "Marvel's Spider-Man (2018)",
      aliases: 'سبايدر مان 1 الرجل العنكبوت',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 52,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-uncharted-collection',
      title: 'Uncharted: The Nathan Drake Collection (1, 2, 3)',
      aliases: 'انشارتد كولكشن 1 2 3',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 46,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-horizon-zd',
      title: 'Horizon Zero Dawn Complete Edition',
      aliases: 'هورايزن زيرو داون',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 48,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-horizon-fw',
      title: 'Horizon Forbidden West',
      aliases: 'هورايزن الغرب المحظور',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 86,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-days-gone',
      title: 'Days Gone',
      aliases: 'دايز غون زومبي موطور',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 46,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-elden-ring',
      title: 'Elden Ring',
      aliases: 'الدن رينغ سولز',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 50,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-sekiro',
      title: 'Sekiro: Shadows Die Twice',
      aliases: 'سيكيرو ساموراي',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 16,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-bloodborne',
      title: 'Bloodborne',
      aliases: 'بلودبورن',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 36,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-dark-souls-3',
      title: 'Dark Souls III',
      aliases: 'دارك سولز 3',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 25,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-lies-of-p',
      title: 'Lies of P',
      aliases: 'لايز اوف بي بينوكيو',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 36,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-hogwarts-legacy',
      title: 'Hogwarts Legacy',
      aliases: 'هاري بوتر هوغوارتس سحر',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 56,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-star-wars-jedi',
      title: 'Star Wars Jedi: Fallen Order',
      aliases: 'ستار وورز جيدي',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 46,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-pop-lost-crown',
      title: 'Prince of Persia: The Lost Crown',
      aliases: 'برنس اوف بيرشيا امير بلاد فارس',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 18,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-stray',
      title: 'Stray (لعبة القطة)',
      aliases: 'ستراي المش القطة',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 8,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-kena',
      title: 'Kena: Bridge of Spirits',
      aliases: 'كينا',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 17,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-nier-automata',
      title: 'NieR:Automata',
      aliases: 'نير اوتوماتا',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 46,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-mgsv',
      title: 'Metal Gear Solid V: The Phantom Pain',
      aliases: 'ميتال غير سوليد 5',
      platform: 'PS4',
      genre: 'مغامرة وقصة',
      sizeGb: 32,
      defaultAvailable: false,
      recommended: false
    },

    // حرب وتصويب
    {
      id: 'ps4-cod-mw-2019',
      title: 'Call of Duty: Modern Warfare (2019)',
      aliases: 'cod كول اوف ديوتي مودرن وارفير حرب',
      platform: 'PS4',
      genre: 'حرب وتصويب',
      sizeGb: 95,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-cod-mw2-2022',
      title: 'Call of Duty: Modern Warfare II',
      aliases: 'cod mw2 كول اوف ديوتي',
      platform: 'PS4',
      genre: 'حرب وتصويب',
      sizeGb: 88,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-cod-bo3',
      title: 'Call of Duty: Black Ops III',
      aliases: 'بلاك اوبس 3 زومبي cod',
      platform: 'PS4',
      genre: 'حرب وتصويب',
      sizeGb: 72,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-cod-cold-war',
      title: 'Call of Duty: Black Ops Cold War',
      aliases: 'كولد وار كول اوف ديوتي',
      platform: 'PS4',
      genre: 'حرب وتصويب',
      sizeGb: 112,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-cod-ww2',
      title: 'Call of Duty: WWII',
      aliases: 'الحرب العالمية الثانية cod',
      platform: 'PS4',
      genre: 'حرب وتصويب',
      sizeGb: 56,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-bf1',
      title: 'Battlefield 1',
      aliases: 'باتلفيلد 1 حرب',
      platform: 'PS4',
      genre: 'حرب وتصويب',
      sizeGb: 52,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-bf5',
      title: 'Battlefield V',
      aliases: 'باتلفيلد 5 حرب',
      platform: 'PS4',
      genre: 'حرب وتصويب',
      sizeGb: 58,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-farcry-6',
      title: 'Far Cry 6',
      aliases: 'فار كراي 6',
      platform: 'PS4',
      genre: 'حرب وتصويب',
      sizeGb: 52,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-farcry-5',
      title: 'Far Cry 5',
      aliases: 'فار كراي 5',
      platform: 'PS4',
      genre: 'حرب وتصويب',
      sizeGb: 40,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-farcry-3-classic',
      title: 'Far Cry 3 Classic Edition',
      aliases: 'فار كراي 3',
      platform: 'PS4',
      genre: 'حرب وتصويب',
      sizeGb: 11,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-sniper-elite-5',
      title: 'Sniper Elite 5',
      aliases: 'سنايبر 5 قناص',
      platform: 'PS4',
      genre: 'حرب وتصويب',
      sizeGb: 58,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-doom-eternal',
      title: 'DOOM Eternal',
      aliases: 'دوم ايتيرنال',
      platform: 'PS4',
      genre: 'حرب وتصويب',
      sizeGb: 45,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-metro-exodus',
      title: 'Metro Exodus',
      aliases: 'ميترو',
      platform: 'PS4',
      genre: 'حرب وتصويب',
      sizeGb: 55,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-atomic-heart',
      title: 'Atomic Heart',
      aliases: 'اتوميك هارت',
      platform: 'PS4',
      genre: 'حرب وتصويب',
      sizeGb: 48,
      defaultAvailable: false,
      recommended: false
    },

    // قتال وتحدي
    {
      id: 'ps4-mk11',
      title: 'Mortal Kombat 11 Ultimate',
      aliases: 'mk11 مورتال كومبات قتال زوج لاعبين',
      platform: 'PS4',
      genre: 'قتال وتحدي',
      sizeGb: 62,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-mkxl',
      title: 'Mortal Kombat XL',
      aliases: 'mkx مورتال كومبات',
      platform: 'PS4',
      genre: 'قتال وتحدي',
      sizeGb: 42,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-tekken-7',
      title: 'Tekken 7',
      aliases: 'تيكن 7 قتال زوج لاعبين',
      platform: 'PS4',
      genre: 'قتال وتحدي',
      sizeGb: 48,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-naruto-storm4',
      title: 'Naruto Shippuden: Ultimate Ninja Storm 4',
      aliases: 'ناروتو ستورم 4 انمي',
      platform: 'PS4',
      genre: 'قتال وتحدي',
      sizeGb: 38,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-naruto-connections',
      title: 'Naruto x Boruto: Ultimate Ninja Storm Connections',
      aliases: 'ناروتو بوروتو ستورم كونكشنز',
      platform: 'PS4',
      genre: 'قتال وتحدي',
      sizeGb: 26,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-db-fighterz',
      title: 'Dragon Ball FighterZ',
      aliases: 'دراغون بول فايترز',
      platform: 'PS4',
      genre: 'قتال وتحدي',
      sizeGb: 12,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-injustice-2',
      title: 'Injustice 2 Legendary Edition',
      aliases: 'انجاستيس باتمان سوبرمان قتال',
      platform: 'PS4',
      genre: 'قتال وتحدي',
      sizeGb: 35,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-sf6',
      title: 'Street Fighter 6',
      aliases: 'ستريت فايتر 6',
      platform: 'PS4',
      genre: 'قتال وتحدي',
      sizeGb: 52,
      defaultAvailable: false,
      recommended: true
    },

    // سباق السيارات
    {
      id: 'ps4-gt7',
      title: 'Gran Turismo 7',
      aliases: 'غران توريزمو 7 سيارات سباق',
      platform: 'PS4',
      genre: 'سباق السيارات',
      sizeGb: 96,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-nfs-heat',
      title: 'Need for Speed Heat',
      aliases: 'nfs نيد فور سبيد هيت طوموبيلات',
      platform: 'PS4',
      genre: 'سباق السيارات',
      sizeGb: 32,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-nfs-payback',
      title: 'Need for Speed Payback',
      aliases: 'نيد فور سبيد بايباك',
      platform: 'PS4',
      genre: 'سباق السيارات',
      sizeGb: 24,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-crew-2',
      title: 'The Crew 2',
      aliases: 'ذا كرو 2 سيارات طوموبيلات',
      platform: 'PS4',
      genre: 'سباق السيارات',
      sizeGb: 45,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-f1-24',
      title: 'F1 24',
      aliases: 'فورمولا وان سباق',
      platform: 'PS4',
      genre: 'سباق السيارات',
      sizeGb: 48,
      defaultAvailable: false,
      recommended: false
    },

    // رعب وبقاء
    {
      id: 'ps4-re-village',
      title: 'Resident Evil Village',
      aliases: 'رزدنت ايفل 8 القرية',
      platform: 'PS4',
      genre: 'رعب وبقاء',
      sizeGb: 32,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-re3-remake',
      title: 'Resident Evil 3 Remake',
      aliases: 'رزدنت ايفل 3 ريميك',
      platform: 'PS4',
      genre: 'رعب وبقاء',
      sizeGb: 23,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-re7',
      title: 'Resident Evil 7: Biohazard',
      aliases: 'رزدنت ايفل 7',
      platform: 'PS4',
      genre: 'رعب وبقاء',
      sizeGb: 24,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-dying-light-2',
      title: 'Dying Light 2 Stay Human',
      aliases: 'دايينغ لايت 2 زومبي باركور',
      platform: 'PS4',
      genre: 'رعب وبقاء',
      sizeGb: 45,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-outlast-2',
      title: 'Outlast 2',
      aliases: 'اوتلاست رعب',
      platform: 'PS4',
      genre: 'رعب وبقاء',
      sizeGb: 22,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-little-nightmares-2',
      title: 'Little Nightmares II',
      aliases: 'ليتل نايتميرز 2',
      platform: 'PS4',
      genre: 'رعب وبقاء',
      sizeGb: 9,
      defaultAvailable: false,
      recommended: true
    },

    // أطفال وعائلة
    {
      id: 'ps4-minecraft',
      title: 'Minecraft',
      aliases: 'ماين كرافت الدراري الصغار',
      platform: 'PS4',
      genre: 'أطفال وعائلة',
      sizeGb: 4,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-crash-trilogy',
      title: 'Crash Bandicoot N. Sane Trilogy',
      aliases: 'كراش بانديكوت 1 2 3',
      platform: 'PS4',
      genre: 'أطفال وعائلة',
      sizeGb: 24,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps4-spyro-trilogy',
      title: 'Spyro Reignited Trilogy',
      aliases: 'سبايرو تنين اطفال',
      platform: 'PS4',
      genre: 'أطفال وعائلة',
      sizeGb: 36,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-sonic-frontiers',
      title: 'Sonic Frontiers',
      aliases: 'سونيك فرونتيرز',
      platform: 'PS4',
      genre: 'أطفال وعائلة',
      sizeGb: 25,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-rayman-legends',
      title: 'Rayman Legends',
      aliases: 'رايمان ليجندز',
      platform: 'PS4',
      genre: 'أطفال وعائلة',
      sizeGb: 8,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-lego-marvel-2',
      title: 'LEGO Marvel Super Heroes 2',
      aliases: 'ليغو مارفل اطفال',
      platform: 'PS4',
      genre: 'أطفال وعائلة',
      sizeGb: 18,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-cuphead',
      title: 'Cuphead',
      aliases: 'كاب هيد زوج لاعبين',
      platform: 'PS4',
      genre: 'أطفال وعائلة',
      sizeGb: 5,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-overcooked-ayce',
      title: 'Overcooked! All You Can Eat',
      aliases: 'اوفر كوكد طبخ عائلة',
      platform: 'PS4',
      genre: 'أطفال وعائلة',
      sizeGb: 10,
      defaultAvailable: false,
      recommended: false
    },
    {
      id: 'ps4-sackboy',
      title: 'Sackboy: A Big Adventure',
      aliases: 'ساك بوي اطفال عائلة',
      platform: 'PS4',
      genre: 'أطفال وعائلة',
      sizeGb: 32,
      defaultAvailable: false,
      recommended: true
    },

    // =========================================================================
    // PS3 — AVAILABLE IN SHOP (51 verified games directly from D:\GAMES PS3)
    // =========================================================================
    {
      id: 'ps3-efootball-2027',
      title: 'eFootball PES 2027 (VR Patch)',
      aliases: 'بيس 2027 باتش كرة قدم',
      platform: 'PS3',
      genre: 'كرة القدم والرياضة',
      sizeGb: 14,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: true
    },
    {
      id: 'ps3-efootball-2026',
      title: 'eFootball PES 2026 (VR Patch)',
      aliases: 'بيس 2026 باتش كرة قدم',
      platform: 'PS3',
      genre: 'كرة القدم والرياضة',
      sizeGb: 13,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-fc-26',
      title: 'EA Sports FC 26 (Mod PS3)',
      aliases: 'fc 26 fifa 26 فيفا 26 كرة قدم',
      platform: 'PS3',
      genre: 'كرة القدم والرياضة',
      sizeGb: 28,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: true
    },
    {
      id: 'ps3-fifa-19',
      title: 'FIFA 19',
      aliases: 'فيفا 19 كرة قدم',
      platform: 'PS3',
      genre: 'كرة القدم والرياضة',
      sizeGb: 9,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-pes-2017',
      title: 'PES 2017 (Espacy Patch)',
      aliases: 'بيس 2017 كرة قدم',
      platform: 'PS3',
      genre: 'كرة القدم والرياضة',
      sizeGb: 7,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-wwe-2k17',
      title: 'WWE 2K17',
      aliases: 'مصارعة حرة كاتش wwe',
      platform: 'PS3',
      genre: 'كرة القدم والرياضة',
      sizeGb: 9,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-top-spin-4',
      title: 'Top Spin 4',
      aliases: 'تنس طوب سبين 4',
      platform: 'PS3',
      genre: 'كرة القدم والرياضة',
      sizeGb: 5,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-gta-v',
      title: 'Grand Theft Auto V (GTA V)',
      aliases: 'gta 5 جي تي ا 5 حرامي السيارات',
      platform: 'PS3',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 19,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: true
    },
    {
      id: 'ps3-gta-iv',
      title: 'GTA IV (GTA 4)',
      aliases: 'gta 4 نيكو بيليك',
      platform: 'PS3',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 14,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-gta-sa',
      title: 'GTA: San Andreas',
      aliases: 'سان اندرياس cj',
      platform: 'PS3',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 2,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-rdr1',
      title: 'Red Dead Redemption: GOTY Edition',
      aliases: 'ريد ديد كاوبوي',
      platform: 'PS3',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 9,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: true
    },
    {
      id: 'ps3-watch-dogs',
      title: 'Watch Dogs (+ All DLC)',
      aliases: 'واتش دوغز',
      platform: 'PS3',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 19,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-ac-3',
      title: "Assassin's Creed III",
      aliases: 'اساسنز كريد 3',
      platform: 'PS3',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 12,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-batman-arkham-city',
      title: 'Batman: Arkham City',
      aliases: 'باتمان اركام سيتي',
      platform: 'PS3',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 8,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-infamous-2',
      title: 'inFAMOUS 2',
      aliases: 'انفيموس 2 كهرباء',
      platform: 'PS3',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 14,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-hitman-absolution',
      title: 'Hitman: Absolution (+ All DLC)',
      aliases: 'هيتمان 47 قاتل ماجور',
      platform: 'PS3',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 16,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-gow-3',
      title: 'God of War III',
      aliases: 'غاد اوف وار 3 كريتوس',
      platform: 'PS3',
      genre: 'مغامرة وقصة',
      sizeGb: 40,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: true
    },
    {
      id: 'ps3-tlou',
      title: 'The Last of Us',
      aliases: 'ذا لاست اوف اس',
      platform: 'PS3',
      genre: 'مغامرة وقصة',
      sizeGb: 33,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: true
    },
    {
      id: 'ps3-uncharted-3',
      title: "Uncharted 3: Drake's Deception",
      aliases: 'انشارتد 3',
      platform: 'PS3',
      genre: 'مغامرة وقصة',
      sizeGb: 39,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-uncharted-2',
      title: 'Uncharted 2: Among Thieves',
      aliases: 'انشارتد 2',
      platform: 'PS3',
      genre: 'مغامرة وقصة',
      sizeGb: 22,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-tomb-raider',
      title: 'Tomb Raider (2013)',
      aliases: 'تومب رايدر لارا كروفت',
      platform: 'PS3',
      genre: 'مغامرة وقصة',
      sizeGb: 6,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-mgs-4',
      title: 'Metal Gear Solid 4: Guns of the Patriots',
      aliases: 'ميتال غير سوليد 4 سنيك',
      platform: 'PS3',
      genre: 'مغامرة وقصة',
      sizeGb: 30,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-mgs-v',
      title: 'Metal Gear Solid V: The Phantom Pain (+ All DLC)',
      aliases: 'ميتال غير سوليد 5',
      platform: 'PS3',
      genre: 'مغامرة وقصة',
      sizeGb: 14,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-cod-bo2',
      title: 'Call of Duty: Black Ops II',
      aliases: 'بلاك اوبس 2 زومبي زوج لاعبين cod',
      platform: 'PS3',
      genre: 'حرب وتصويب',
      sizeGb: 27,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: true
    },
    {
      id: 'ps3-cod-bo1',
      title: 'Call of Duty: Black Ops',
      aliases: 'بلاك اوبس 1 cod',
      platform: 'PS3',
      genre: 'حرب وتصويب',
      sizeGb: 18,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-cod-bo3',
      title: 'Call of Duty: Black Ops III',
      aliases: 'بلاك اوبس 3 cod',
      platform: 'PS3',
      genre: 'حرب وتصويب',
      sizeGb: 4,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-cod-mw2',
      title: 'Call of Duty: Modern Warfare 2',
      aliases: 'mw2 مودرن وارفير 2 cod',
      platform: 'PS3',
      genre: 'حرب وتصويب',
      sizeGb: 7,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-farcry-3',
      title: 'Far Cry 3',
      aliases: 'فار كراي 3',
      platform: 'PS3',
      genre: 'حرب وتصويب',
      sizeGb: 7,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-max-payne-3',
      title: 'Max Payne 3',
      aliases: 'ماكس باين 3',
      platform: 'PS3',
      genre: 'حرب وتصويب',
      sizeGb: 15,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-mk9',
      title: 'Mortal Kombat Komplete Edition (MK9)',
      aliases: 'مورتال كومبات 9 قتال زوج لاعبين',
      platform: 'PS3',
      genre: 'قتال وتحدي',
      sizeGb: 10,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: true
    },
    {
      id: 'ps3-tekken-6',
      title: 'Tekken 6',
      aliases: 'تيكن 6 قتال',
      platform: 'PS3',
      genre: 'قتال وتحدي',
      sizeGb: 11,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-sf-x-tekken',
      title: 'Street Fighter X Tekken',
      aliases: 'ستريت فايتر تيكن قتال',
      platform: 'PS3',
      genre: 'قتال وتحدي',
      sizeGb: 13,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-naruto-storm3',
      title: 'Naruto Shippuden: Ultimate Ninja Storm 3',
      aliases: 'ناروتو ستورم 3 انمي',
      platform: 'PS3',
      genre: 'قتال وتحدي',
      sizeGb: 7,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-naruto-rev',
      title: 'Naruto Shippuden: Ultimate Ninja Storm Revolution',
      aliases: 'ناروتو ريفولوشن انمي',
      platform: 'PS3',
      genre: 'قتال وتحدي',
      sizeGb: 8,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-dbz-battle-z',
      title: 'Dragon Ball Z: Battle of Z (+ All DLC)',
      aliases: 'دراغون بول باتل اوف زيد غوكو',
      platform: 'PS3',
      genre: 'قتال وتحدي',
      sizeGb: 2,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-blur',
      title: 'Blur (4 Players Split Screen)',
      aliases: 'بلور سباق طوموبيلات 4 لاعبين',
      platform: 'PS3',
      genre: 'سباق السيارات',
      sizeGb: 6,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: true
    },
    {
      id: 'ps3-nfs-mw',
      title: 'Need for Speed: Most Wanted (2012)',
      aliases: 'نيد فور سبيد موست وانتد',
      platform: 'PS3',
      genre: 'سباق السيارات',
      sizeGb: 6,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: true
    },
    {
      id: 'ps3-formula-one',
      title: 'Formula One Championship Edition',
      aliases: 'فورمولا وان سباق',
      platform: 'PS3',
      genre: 'سباق السيارات',
      sizeGb: 11,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-motogp-15',
      title: 'MotoGP 15',
      aliases: 'موطو جي بي موطور دراجات',
      platform: 'PS3',
      genre: 'سباق السيارات',
      sizeGb: 10,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-mud-motocross',
      title: 'MUD: FIM Motocross World Championship',
      aliases: 'موطوكروس دراجات',
      platform: 'PS3',
      genre: 'سباق السيارات',
      sizeGb: 2,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-mx-atv-alive',
      title: 'MX vs. ATV Alive',
      aliases: 'كواد موطور دراجات',
      platform: 'PS3',
      genre: 'سباق السيارات',
      sizeGb: 3,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-truck-racer',
      title: 'Truck Racer',
      aliases: 'تراك ريسر سباق شاحنات',
      platform: 'PS3',
      genre: 'سباق السيارات',
      sizeGb: 1,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-sonic-allstars-racing',
      title: 'Sonic & Sega All-Stars Racing',
      aliases: 'سونيك سباق سيارات اطفال',
      platform: 'PS3',
      genre: 'سباق السيارات',
      sizeGb: 1,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-cars-3',
      title: 'Cars 3: Driven to Win',
      aliases: 'كارز 3 ماكوين اطفال سيارات',
      platform: 'PS3',
      genre: 'أطفال وعائلة',
      sizeGb: 3,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-crash-tag-team',
      title: 'Crash Tag Team Racing (PS2 Classics)',
      aliases: 'كراش سباق سيارات اطفال',
      platform: 'PS3',
      genre: 'أطفال وعائلة',
      sizeGb: 4,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-re5',
      title: 'Resident Evil 5: Gold Edition',
      aliases: 'رزدنت ايفل 5 زومبي زوج لاعبين',
      platform: 'PS3',
      genre: 'رعب وبقاء',
      sizeGb: 13,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-minecraft',
      title: 'Minecraft: PlayStation 3 Edition',
      aliases: 'ماين كرافت الدراري',
      platform: 'PS3',
      genre: 'أطفال وعائلة',
      sizeGb: 2,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: true
    },
    {
      id: 'ps3-toy-story-3',
      title: 'Toy Story 3',
      aliases: 'توي ستوري 3 اطفال',
      platform: 'PS3',
      genre: 'أطفال وعائلة',
      sizeGb: 7,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-turbo',
      title: 'Turbo: Super Stunt Squad',
      aliases: 'تيربو الحلزون اطفال',
      platform: 'PS3',
      genre: 'أطفال وعائلة',
      sizeGb: 2,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-sonic-2006',
      title: 'Sonic the Hedgehog',
      aliases: 'سونيك اطفال',
      platform: 'PS3',
      genre: 'أطفال وعائلة',
      sizeGb: 7,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },
    {
      id: 'ps3-sonic-genesis',
      title: "Sonic's Ultimate Genesis Collection",
      aliases: 'سونيك سيجا كولكشن اطفال',
      platform: 'PS3',
      genre: 'أطفال وعائلة',
      sizeGb: 1,
      defaultAvailable: true,
      defaultDriveTag: 'Disque D:',
      recommended: false
    },

    // =========================================================================
    // PS3 — RECOMMENDED MISSING GAMES TO DOWNLOAD LATER (20 high-demand hits)
    // =========================================================================
    {
      id: 'ps3-fifa-street',
      title: 'FIFA Street',
      aliases: 'فيفا ستريت فوتسال كرة قدم',
      platform: 'PS3',
      genre: 'كرة القدم والرياضة',
      sizeGb: 5,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps3-pes-2013',
      title: 'PES 2013',
      aliases: 'بيس 2013 كرة قدم',
      platform: 'PS3',
      genre: 'كرة القدم والرياضة',
      sizeGb: 7,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps3-nba-2k18',
      title: 'NBA 2K18',
      aliases: 'باسكيط كرة السلة',
      platform: 'PS3',
      genre: 'كرة القدم والرياضة',
      sizeGb: 8,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps3-tekken-tag2',
      title: 'Tekken Tag Tournament 2',
      aliases: 'تيكن تاغ 2 قتال زوج لاعبين',
      platform: 'PS3',
      genre: 'قتال وتحدي',
      sizeGb: 17,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps3-dbz-raging2',
      title: 'Dragon Ball: Raging Blast 2',
      aliases: 'دراغون بول ريجينغ بلاست 2',
      platform: 'PS3',
      genre: 'قتال وتحدي',
      sizeGb: 7,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps3-gt6',
      title: 'Gran Turismo 6',
      aliases: 'غران توريزمو 6 سباق سيارات',
      platform: 'PS3',
      genre: 'سباق السيارات',
      sizeGb: 16,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps3-nfs-rivals',
      title: 'Need for Speed: Rivals',
      aliases: 'نيد فور سبيد رايفلز',
      platform: 'PS3',
      genre: 'سباق السيارات',
      sizeGb: 7,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps3-driver-sf',
      title: 'Driver: San Francisco',
      aliases: 'درايفر سان فرانسيسكو سيارات',
      platform: 'PS3',
      genre: 'سباق السيارات',
      sizeGb: 8,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps3-gow-ascension',
      title: 'God of War: Ascension',
      aliases: 'غاد اوف وار اسينشن كريتوس',
      platform: 'PS3',
      genre: 'مغامرة وقصة',
      sizeGb: 35,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps3-gow-collection',
      title: 'God of War Collection (I & II)',
      aliases: 'غاد اوف وار 1 2 كريتوس',
      platform: 'PS3',
      genre: 'مغامرة وقصة',
      sizeGb: 18,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps3-cod-mw3',
      title: 'Call of Duty: Modern Warfare 3',
      aliases: 'mw3 مودرن وارفير 3 cod',
      platform: 'PS3',
      genre: 'حرب وتصويب',
      sizeGb: 10,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps3-cod-ghosts',
      title: 'Call of Duty: Ghosts',
      aliases: 'غوستس cod',
      platform: 'PS3',
      genre: 'حرب وتصويب',
      sizeGb: 12,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps3-bf4',
      title: 'Battlefield 4',
      aliases: 'باتلفيلد 4 حرب',
      platform: 'PS3',
      genre: 'حرب وتصويب',
      sizeGb: 12,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps3-farcry-4',
      title: 'Far Cry 4',
      aliases: 'فار كراي 4',
      platform: 'PS3',
      genre: 'حرب وتصويب',
      sizeGb: 10,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps3-ac-black-flag',
      title: "Assassin's Creed IV: Black Flag",
      aliases: 'اساسنز كريد بلاك فلاغ قراصنة',
      platform: 'PS3',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 11,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps3-mafia-2',
      title: 'Mafia II',
      aliases: 'مافيا 2',
      platform: 'PS3',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 8,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps3-sleeping-dogs',
      title: 'Sleeping Dogs',
      aliases: 'سليبينغ دوغز',
      platform: 'PS3',
      genre: 'أكشن وعالم مفتوح',
      sizeGb: 8,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps3-re6',
      title: 'Resident Evil 6',
      aliases: 'رزدنت ايفل 6 زومبي زوج لاعبين',
      platform: 'PS3',
      genre: 'رعب وبقاء',
      sizeGb: 10,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps3-rayman-legends',
      title: 'Rayman Legends',
      aliases: 'رايمان ليجندز اطفال',
      platform: 'PS3',
      genre: 'أطفال وعائلة',
      sizeGb: 7,
      defaultAvailable: false,
      recommended: true
    },
    {
      id: 'ps3-lbp2',
      title: 'LittleBigPlanet 2',
      aliases: 'ليتل بيغ بلانيت 2 اطفال',
      platform: 'PS3',
      genre: 'أطفال وعائلة',
      sizeGb: 14,
      defaultAvailable: false,
      recommended: true
    }
  ];

  global.PSData = {
    CONSOLE_MODELS: CONSOLE_MODELS,
    GENRES: GENRES,
    STARTER_GAMES: STARTER_GAMES,
    getUsableDiskGb: getUsableDiskGb
  };
})(window);
