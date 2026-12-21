(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __typeError = (msg) => {
    throw TypeError(msg);
  };
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg);
  var __privateGet = (obj, member, getter) => (__accessCheck(obj, member, "read from private field"), getter ? getter.call(obj) : member.get(obj));
  var __privateAdd = (obj, member, value) => member.has(obj) ? __typeError("Cannot add the same private member more than once") : member instanceof WeakSet ? member.add(obj) : member.set(obj, value);
  var __privateSet = (obj, member, value, setter) => (__accessCheck(obj, member, "write to private field"), setter ? setter.call(obj, value) : member.set(obj, value), value);
  var __privateMethod = (obj, member, method) => (__accessCheck(obj, member, "access private method"), method);
  var __privateWrapper = (obj, member, setter, getter) => ({
    set _(value) {
      __privateSet(obj, member, value, setter);
    },
    get _() {
      return __privateGet(obj, member, getter);
    }
  });

  // vendor/bafia/common/constants.ts
  var SERVER_URL, SERVER_URLS, PHOTO_BASE;
  var init_constants = __esm({
    "vendor/bafia/common/constants.ts"() {
      SERVER_URL = "wss://dottap.com:7091";
      SERVER_URLS = [SERVER_URL, "wss://dottap.ru:7091", "wss://wap-engine.ru:7091"];
      PHOTO_BASE = "https://dottap.com/mafia/profile_photo";
    }
  });

  // src/chat.js
  function photoUrl(photo) {
    if (typeof photo !== "string" || !photo.trim()) return "";
    let raw = photo.trim();
    if (/^http:\/\/(dottap\.com|dottap\.ru|wap-engine\.ru)\//i.test(raw)) {
      raw = "https://" + raw.slice(7);
    }
    const root = PHOTO_BASE + "/";
    try {
      const url = new URL(raw, root);
      if (/%2f|%5c/i.test(url.pathname)) return "";
      if (!PHOTO_ROOTS.some((r) => url.href.startsWith(r) && url.href !== r)) return "";
      return url.href;
    } catch {
      return "";
    }
  }
  function taggedText(text, me, escape) {
    return text.split(/(\[[^\[\]\n]{1,48}\])/g).map((part, i) => {
      if (i % 2 === 0) return escape(part);
      const name = part.slice(1, -1);
      return `<button type="button" class="tag ${me === name ? "mine" : ""}" data-mention="${escape(name)}">${escape(part)}</button>`;
    }).join("");
  }
  function mention(input, name) {
    if (!input || !name || /[\[\]\r\n]/.test(name)) return;
    const tag2 = "[" + name + "]";
    const at = input.value.indexOf(tag2);
    if (at !== -1) {
      const end = at + tag2.length;
      input.setRangeText("", at, end + (input.value[end] === " " ? 1 : 0), "end");
    } else {
      const head = input.value.slice(0, input.selectionStart);
      const insert = (head && !/\s$/.test(head) ? " " : "") + tag2 + " ";
      if (input.value.length - (input.selectionEnd - input.selectionStart) + insert.length > input.maxLength)
        return;
      input.setRangeText(insert, input.selectionStart, input.selectionEnd, "end");
    }
    input.focus();
  }
  function tag(name) {
    return name ? "[" + name + "]" : "игрок";
  }
  function event(type, tone, text) {
    return { type, tone, text, system: true };
  }
  function chatEntry(m, author, playerName) {
    const type = m.type;
    const text = m.sticker ? "Стикер" : m.text || "";
    const actor = tag(author?.name);
    const target = m.targets?.[0];
    const targetName = typeof target === "string" ? target : typeof target?.u === "string" ? target.u : playerName(target?.puo);
    const subject = tag(targetName || text.replace(/^\[([^\]]+)\]$/, "$1"));
    switch (type) {
      case 2:
        return event(type, "join", actor + " входит в комнату");
      case 3:
        return event(type, "exit", actor + " покидает комнату");
      case 4:
        return event(type, "start", "Игра началась");
      case 6:
        return event(type, "night", "Наступила ночь. В чате общается мафия.");
      case 7:
        return event(type, "night", "Мафия выбирает жертву");
      case 8:
        return event(type, "day", "Наступил день. Обсуждение открыто.");
      case 9:
        return event(type, "vote", "Голосование началось. Выбери игрока за столом.");
      case 10:
      case 14:
      case 27:
        return event(type, "vote", actor + " голосует за " + subject);
      case 13:
        return event(type, "danger", (author ? actor : subject) + " убит");
      case 15:
        return event(type, "day", "Этой ночью никто не погиб");
      case 16:
        return event(type, "win", "Победа мирных жителей");
      case 17:
        if (!author) return event(type, "win", "Победа мафии");
        break;
      case 19:
        return event(type, "danger", actor + " взорвал " + subject);
      case 20:
      case 21: {
        const [a, , b] = text.split("#");
        if (!a || !b) return event(type, "info", text || "Журналист закончил проверку");
        return event(
          type,
          "info",
          "Журналист выяснил, что " + tag(a) + " и " + tag(b) + (type === 20 ? " в одной команде" : " в разных командах")
        );
      }
      case 22:
        return author ? event(type, "danger", actor + " пытался взорвать " + subject + ". Телохранитель спас игрока.") : event(type, "win", "Партия завершилась вничью");
      case 24:
        return event(type, "vote", actor + " предлагает исключить " + subject);
      case 25: {
        const [yes, no] = text.split("|");
        return event(
          type,
          "vote",
          no != null ? "Исключение игрока · За " + yes + " · Против " + no : text || "Голосование завершено"
        );
      }
      case 28:
        return event(type, "exit", actor + " сдаётся");
    }
    if (!text) return null;
    if (!author && !speakers[type]) return event(type, "info", text);
    const user = author ?? { name: speakers[type], i: 15 };
    return { ...user, text, type, label: type === 12 ? "Последнее слово" : type === 17 ? "Чат выбывших" : "" };
  }
  var PHOTO_ROOTS, speakers;
  var init_chat = __esm({
    "src/chat.js"() {
      init_constants();
      PHOTO_ROOTS = [
        "https://dottap.com/",
        "https://dottap.ru/",
        "https://wap-engine.ru/"
      ];
      speakers = { 11: "Мафия", 26: "Информатор", 29: "Бармен" };
    }
  });

  // vendor/bafia/common/protocol/define.ts
  function encodeShape(shape, value) {
    const wire = {};
    for (const [name, { key, codec }] of Object.entries(shape)) {
      const encoded = codec.encode(value[name]);
      if (encoded !== void 0) wire[key] = encoded;
    }
    return wire;
  }
  function decodeShape(shape, wire, path) {
    const data = {};
    for (const [name, { key, codec }] of Object.entries(shape)) {
      const decoded = codec.decode(wire[key], `${path}.${name}`);
      if (decoded !== void 0) data[name] = decoded;
    }
    return data;
  }
  var ProtocolError, primitive, t, field, isObject, clientPacket, serverPacket, optionalField;
  var init_define = __esm({
    "vendor/bafia/common/protocol/define.ts"() {
      ProtocolError = class extends Error {
        constructor(path, expected, received) {
          super(`${path}: ожидалось ${expected}, получено ${received === null ? "null" : typeof received}`);
          this.name = "ProtocolError";
        }
      };
      primitive = (kind) => ({
        encode: (value) => value,
        decode(wire, path) {
          if (typeof wire != kind) throw new ProtocolError(path, kind, wire);
          return wire;
        }
      });
      t = {
        string: primitive("string"),
        number: primitive("number"),
        boolean: primitive("boolean"),
        /** сервер местами присылает числа строкой ("12"): принимаем оба вида */
        numeric: {
          encode: (value) => value,
          decode(wire, path) {
            if (typeof wire == "number") return wire;
            if (typeof wire == "string" && wire.trim() != "" && !Number.isNaN(Number(wire))) return Number(wire);
            throw new ProtocolError(path, "number", wire);
          }
        },
        /** признак «да/нет»: сервер присылает то числом 0/1, то true/false; на выходе число */
        flag: {
          encode: (value) => value,
          decode(wire, path) {
            if (typeof wire == "boolean") return wire ? 1 : 0;
            if (typeof wire == "number") return wire;
            throw new ProtocolError(path, "number или boolean", wire);
          }
        },
        /** содержимое не описано схемой, отдаётся как есть */
        any: { encode: (value) => value, decode: (wire) => wire },
        optional(codec) {
          return {
            optional: true,
            encode: (value) => value === void 0 ? void 0 : codec.encode(value),
            decode: (wire, path) => wire === void 0 || wire === null ? void 0 : codec.decode(wire, path)
          };
        },
        array(item) {
          return {
            encode: (value) => value.map(item.encode),
            decode(wire, path) {
              if (!Array.isArray(wire)) throw new ProtocolError(path, "array", wire);
              return wire.map((element, i) => item.decode(element, `${path}[${i}]`));
            }
          };
        },
        /** объект с произвольными строковыми ключами, одинаковые значения */
        record(value) {
          return {
            encode: (record) => Object.fromEntries(Object.entries(record).map(([k, v]) => [k, value.encode(v)])),
            decode(wire, path) {
              if (!isObject(wire)) throw new ProtocolError(path, "object", wire);
              return Object.fromEntries(Object.entries(wire).map(([k, v]) => [k, value.decode(v, `${path}.${k}`)]));
            }
          };
        },
        object(shape) {
          return {
            encode: (value) => encodeShape(shape, value),
            decode(wire, path) {
              if (!isObject(wire)) throw new ProtocolError(path, "object", wire);
              return decodeShape(shape, wire, path);
            }
          };
        }
      };
      field = (key, codec) => ({ key, codec });
      isObject = (value) => typeof value == "object" && value !== null && !Array.isArray(value);
      clientPacket = (type, shape, options = {}) => ({ side: "client", type, auth: options.auth ?? false, shape });
      serverPacket = (type, shape) => ({ side: "server", type, shape });
      optionalField = (key, codec) => field(key, t.optional(codec));
    }
  });

  // vendor/bafia/common/protocol/keys.ts
  var K;
  var init_keys = __esm({
    "vendor/bafia/common/protocol/keys.ts"() {
      K = {
        ACCEPTED: "a",
        ACCEPT_MESSAGES: "ac",
        ACTIVE: "ac",
        ACTIVITY: "ac",
        ADD_CLIENT_TO_CHAT: "acc",
        ADD_CLIENT_TO_DASHBOARD: "acd",
        ADD_CLIENT_TO_FRIENDSHIP_LIST: "acfl",
        ADD_CLIENT_TO_PRIVATE_CHAT: "acpc",
        ADD_CLIENT_TO_ROOMS_LIST: "acrl",
        ADD_FRIEND: "af",
        ADD: "add",
        ADD_PLAYER: "ap",
        ADMIN_BLOCK_USER: "abu",
        ADMIN_CONTROL_USER: "acu",
        ADMIN: "adm",
        ADMIN_KICK_USER: "aku",
        ADMIN_UNBLOCK_USER: "auu",
        AFFECTED_BY_ROLES: "abr",
        ALIVE: "a",
        APP_LANGUAGE: "alc",
        ASPIRIN: "a",
        BACKPACK: "bp",
        BILLING_APP_PACKAGE: "bapckg",
        BILLING_PRODUCT_ID: "bpid",
        BILLING_PURCHASE_PENDING: "bppndng",
        BILLING_PURCHASE_TOKEN: "bptkn",
        BLOCKED_USERS: "bus",
        BLOCK_DEVICE: "bdv",
        BLOCK_IP: "bi",
        BONUSES_ENABLED: "bns",
        BONUS_PRICE: "bp",
        BRIBE: "b",
        BUY_BILLING_MARKET_ITEM: "mrktgg",
        BUY_BILLING_MARKET_SUCCESS_ITEM: "bbmrktis",
        BUY_MARKET_ITEM: "bmrkti",
        BUY_MARKET_ITEM_SUCCESS: "bmrktis",
        CHAT_MESSAGE_CREATE: "cmc",
        CHECK_PLAYER_IS_IN_ROOM: "cpir",
        CIVILIAN_ALIVE: "c",
        CIVILIAN_ALL: "ca",
        CLEAN_VOTES_HISTORY: "cv",
        CLOUD_MESSAGING_TOKEN_IS_SAVED: "cmts",
        COMPLAINTS: "cmps",
        COMPLAINT: "cmp",
        CONDOM: "cm",
        CONFESSION: "cn",
        CONNECTION_CHECKER_PERIOD: "ccp",
        CONNECTION_INACTIVE_TIMEOUT: "cit",
        CREATED: "c",
        CREATE_PLAYER: "cp",
        CREATOR_BLOCKED: "crb",
        DATA: "data",
        DAYTIME: "d",
        DESCRIPTION: "dsc",
        DEVICE_ID: "d",
        EMAIL: "e",
        EMAIL_NOT_VERIFIED: "env",
        EMAIL_NOT_VERIFIED_MESSAGE_CREATE_TIMEOUT: "envmct",
        ERROR_FLOOD_DETECTED: "erfd",
        ERROR: "e",
        ERROR_OCCUR: "ero",
        EXPERIENCE: "ex",
        FILE: "f",
        FIRST_AID_KIT: "f",
        FIRST_NAME: "fn",
        FRIENDSHIP_FLAG: "fpf",
        FRIENDSHIP: "fp",
        FRIENDSHIP_LIST: "frl",
        FRIENDSHIP_LIST_LIMIT: "fll",
        FRIENDSHIP_LIST_LIMIT_FOR_VIP: "fllfv",
        FRIENDSHIP_REQUESTS: "fr",
        FRIENDS_IN_INVITE_LIST: "fiil",
        FRIEND_IN_ROOM: "fir",
        FRIEND_IS_INVITED: "fiinvtd",
        FRIEND: "ff",
        FRIEND_USER_OBJECT_ID: "f",
        GAME_DAYTIME: "gd",
        GAME_FINISHED: "gf",
        GAME_STARTED: "gsd",
        GAME_STATUS_IN_ROOMS_LIST: "gsrl",
        GAME_STATUS: "gs",
        GET_BLOCKED_USERS: "gbus",
        GET_COMPLAINTS: "gcmps",
        GET_FRIENDS_IN_INVITE_LIST: "gfiil",
        GET_PLAYERS: "gp",
        GET_RATING: "gr",
        GET_SENT_FRIEND_REQUESTS_LIST: "gsfrl",
        GET_USER_PROFILE: "gup",
        GET_MATCH_MAKING_USERS_IN_QUEUE_INTERVAL: "mmguiabk",
        GIVE_UP: "agu",
        GIFT_MARKET_ITEMS: "gmrkti",
        GOLD: "g",
        GOOGLE_SIGN_IN: "gsin",
        GOOGLE_TOKEN: "gt",
        GOOGLE_USER_ID: "gui",
        HIS_FRIENDSHIP_LIST_FULL: "hflf",
        INFO_MESSAGE: "imsg",
        INVITATION_SENDER_USERNAME: "isun",
        IP_ADDRESS: "ip",
        IS_BILLING_ITEM: "ibi",
        IS_DAY_ACTION_USED: "idau",
        IS_INVITED: "iinvtd",
        IS_NIGHT_ACTION_ALTERNATIVE: "inaa",
        IS_NIGHT_ACTION_USED: "inau",
        IS_ONLINE: "on",
        ITEM_PRICE_TEXT: "iprct",
        KICK_TIMER: "kt",
        KICK_USER_AUTHORITY_LESS_THAN_USER: "kualtu",
        KICK_USER_GAME_STARTED: "kugs",
        KICK_USER: "ku",
        KICK_USER_NOT_IN_ROOM: "kunir",
        KICK_USER_OBJECT_ID: "k",
        KICK_USER_PRICE: "kup",
        KICK_USER_RANK: "kur",
        KICK_USER_STARTED: "kus",
        KICK_USER_VOTE: "kuv",
        LAST_NAME: "ln",
        LEVEL: "l",
        LIE_DETECTOR: "l",
        MAFIA_ALIVE: "m",
        MAFIA_ALL: "ma",
        MAKE_COMPLAINT: "mc",
        MATCH_MAKING_MATCH_STATUS: "mmms",
        MATCH_MAKING_BASE_PLAYERS_AMOUNT: "mmbpa",
        MATCH_MAKING_GET_STATUS: "mmgsk",
        MATH_MAKING_ADD_USER: "mmauk",
        MARKET_ITEMS: "mrkti",
        MAXIMUM_PLAYERS: "mxmp",
        MAX_PLAYERS: "mxp",
        MESSAGES: "ms",
        MESSAGE: "m",
        MESSAGE_STYLE: "mstl",
        MESSAGE_TYPE: "t",
        MESSAGE_STICKER: "mstk",
        MIN_LEVEL: "mnl",
        MIN_PLAYERS: "mnp",
        MONEY: "mo",
        NEW_CLOUD_MESSAGING_TOKEN: "ncmt",
        NEW_MESSAGES: "nm",
        NEXT_LEVEL_EXPERIENCE: "nle",
        NOT_ENOUGH_AUTHORITY_ERROR: "neae",
        NO_CHANGES: "noch",
        NUM: "n",
        NUM_MAFIA: "m",
        NUM_PLAYERS: "p",
        OBJECT_ID: "o",
        PASSWORD: "pw",
        PHOTO: "ph",
        PLAYED_GAMES: "pg",
        PLAYERS_IN_ROOM: "pin",
        PLAYERS: "pls",
        PLAYERS_NUM: "pn",
        PLAYERS_STAT: "ps",
        PLAYER: "p",
        PLAYER_ROLE_STATISTICS: "prst",
        PREVIOUS_LEVEL_EXPERIENCE: "ple",
        PRICE_USERNAME_SET: "pus",
        PRIVATE_CHAT_MESSAGE_CREATE: "pmc",
        RANKS: "r",
        RATING: "rtg",
        RATING_MODE: "rmd",
        RATING_TYPE: "rt",
        RATING_USERS_LIST: "rul",
        RATING_VALUE: "rv",
        REASON: "r",
        REMOVE_COMPLAINT: "rcmp",
        REMOVE_FRIEND: "rf",
        REMOVE_INVITATION_TO_ROOM: "ritr",
        REMOVE: "rm",
        REMOVE_MESSAGES: "rmm",
        REMOVE_PHOTO: "rph",
        REMOVE_PLAYER: "rp",
        REMOVE_USER: "rmu",
        ROLES: "roles",
        ROLE_ACTION: "ra",
        ROLE: "r",
        ROOMS: "rs",
        ROOM_CREATED: "rcd",
        ROOM_CREATE: "rc",
        ROOM_ENTER: "re",
        ROOM_MODEL_TYPE: "rmt",
        ROOM_STATISTICS: "rst",
        ROOM_IN_LOBBY_STATE: "rils",
        ROOM: "rr",
        ROOM_MESSAGE_CREATE: "rmc",
        ROOM_OBJECT_ID: "ro",
        ROOM_PASSWORD_IS_WRONG_ERROR: "rpiw",
        ROOM_PASS: "psw",
        ROOM_STATUS: "rs",
        SCORE: "sc",
        SCREENSHOT: "sc",
        SEARCH_TEXT: "st",
        SEARCH_USER: "su",
        SELECTED_ROLES: "sr",
        SEND_FRIEND_INVITE_TO_ROOM: "sfitr",
        SERVER_CONFIG: "scfg",
        SERVER_LANGUAGE_CHANGE_TIME: "slct",
        SERVER_LANGUAGE: "slc",
        SERVER_ROOM_TITLE_MINIMAL_LEVEL: "srtml",
        SERVER_ROOM_PASSWORD_MINIMAL_LEVEL: "srpml",
        SET_ROOM_PASSWORD_MIN_AUTHORITY: "srpma",
        SET_PROFILE_PHOTO_MINIMAL_LEVEL: "sppml",
        SET_SERVER_LANGUAGE_TIME_ERROR: "sslte",
        SEX: "s",
        SHOW_PASSWORD_ROOM_INFO_BUTTON: "sprib",
        SIGN_IN_ERROR: "siner",
        SIGN_IN: "sin",
        SIGN_OUT_USER: "soutu",
        STATUS: "s",
        TEAM: "t",
        TEXT: "tx",
        TIMER: "t",
        TIME: "t",
        TIME_SEC_REMAINING: "tsr",
        TIME_UNTIL: "tu",
        TITLE: "tt",
        TOKEN: "t",
        TYPE_ERROR: "err",
        TYPE: "ty",
        UPDATED: "up",
        UPLOAD_PHOTO: "upp",
        UPLOAD_SCREENSHOT: "ups",
        USED_LAST_MESSAGE: "um",
        USERNAME_HAS_WRONG_SYMBOLS: "unws",
        USERNAME_IS_EMPTY: "unie",
        USERNAME_IS_EXISTS: "unex",
        USERNAME_IS_OUT_OF_BOUNDS: "unob",
        USERNAME: "u",
        USERNAME_SET: "uns",
        USERNAME_TRANSLIT: "ut",
        USERS: "u",
        USER_BLOCKED: "ublk",
        USER_CHANGE_SEX: "ucs",
        USER_DASHBOARD: "uud",
        USER_DATA: "ud",
        USER_INACTIVE_BLOCKED: "uib",
        USER_IN_ANOTHER_ROOM: "uiar",
        USER_IN_A_ROOM: "uir",
        USER_IS_NOT_VIP: "uinv",
        USER_IS_NOT_VIP_TO_INVITE_FRIENDS_IN_ROOM: "uinvtifr",
        USER: "uu",
        USER_KICKED: "ukd",
        USER_LEVEL_NOT_ENOUGH: "ulne",
        USER_NOT_IN_A_ROOM: "unir",
        USER_OBJECT_ID: "uo",
        USER_PROFILE: "uup",
        USER_RANK_FOR_KICK: "ur",
        USER_RANK: "r",
        USER_RECEIVER: "ur",
        USER_ROLE_ERROR: "ure",
        USER_SENDER: "us",
        USER_SENDER_OBJECT_ID: "uso",
        USER_SET_SERVER_LANGUAGE: "usls",
        USER_SET_USERNAME_ERROR: "ueue",
        USER_ENERGY: "ue",
        USER_SIGN_IN: "usi",
        USER_USING_DOUBLE_ACCOUNT: "uuda",
        VEST: "v",
        VIP_ENABLED: "venb",
        VIP: "v",
        VIP_ACCOUNT: "vip_account",
        VIP_UPDATED: "vupd",
        VOTES: "v",
        VOTE: "v",
        WHO_WON: "w",
        WINS_AS_KILLER: "wik",
        WINS_AS_MAFIA: "wim",
        WINS_AS_PEACEFUL: "wip",
        WRONG_FILE_SIZE: "wfs",
        WRONG_FILE_TYPE: "wft",
        YOUR_FRIENDSHIP_LIST_FULL: "yflf",
        ID: "i",
        MATCH_MAKING_SCORE: "mmscr",
        MATCH_MAKING_ADD_USER: "mmauk",
        MATCH_MAKING_REMOVE_USER: "mmruk",
        MATCH_MAKING_LIST_KEY: "mmblk",
        MATCH_MAKING_USER_IN_ROOM: "mmuir",
        MATCH_MAKING_BUCKET_RESPONSE_PLAYERS_AMOUNT: "mmbpa",
        VOTE_PLAYER_LIST: "vpl",
        PRIVATE_CHAT_LIST_MESSAGES: "pclms",
        PROFILE_USER_DATA: "pud",
        USER_ACCOUNT_COINS: "uac",
        SILVER_COINS: "scns",
        GOLD_COINS: "gcns",
        DECORATIONS: "dcrs",
        SAME_ROOM: "isr",
        BLOCKED_USER_INFO: "bui",
        DECORATION_ID: "did",
        DECORATION_TYPE: "dt",
        DECORAION_PARARAMETER: "dp",
        USER_CURRENET_ENERGY_AMOUNT: "ucea",
        USER_MAX_FREE_ENERGY_AMOUNT: "umfea",
        USER_ENERGY_AMOUNT_FIRST_TIMER: "ueaft",
        USER_ENERGY_AMOUNT_NEXT_TIMERS: "ueant",
        CREATOR_OBJECT_ID: "rco",
        VIP_REMANING_MILLISECONDS: "vrms",
        DASHBOARD_USER: "du",
        BACKPACK_SIZE: "bps",
        BACKPACK_VIP_SIZE: "bpsv",
        AVAILABLE_DECORATIONS: "bids",
        ACTIVATED_DECORATIONS: "aids",
        BACKPACK_ITEM_ID: "bio",
        WHO_BLOCKED_USER_ID: "wbuo",
        IS_USER_ID_MATCHED: "iuoim",
        IS_DEVICE_ID_MATHED: "idim",
        IS_IP_ADDRESS_MATCHED: "iipam",
        ACTIVATED_ITEM_OBJECT_ID: "aio",
        ITEM_EXPIRE_AFTER: "iea",
        MARKET_PRODUCT_ID: "mpid",
        MARKET_OFFER_COIN_TYPE: "moct",
        MARKET_OFFER_PRICE: "mop",
        MARKET_OFFER_DURATION: "mod",
        MARKET_COINS_AMOUNT: "mca",
        MARKET_COIN_TYPE: "mct",
        PAYMENT_URL: "puk",
        ITEM_PRISE_TESXT: "iprct",
        BILLING_PURCHASE_ACCOUNT_ID: "bpaid",
        MARKET_ITEM_DECORATION: "mid",
        MARKET_ITEM_OFFERS: "mio",
        PHOTO_FILENAME: "ph",
        MARKET_ITEM_DECORATIONS: "mids",
        MARKET_BILLING_ITEM: "mbi",
        MARKET_VIP_ITEMS: "mivs",
        MARKET_SILVER_COIN_ITEMS: "misc",
        MARKET_OFFER_ID: "moid",
        SELECTED_PARAMETERS_IDS: "dp",
        CACHE_KEY: "cchk",
        USER_DEFAULT_PHOTOS_IDS: "usdphi",
        IS_MATCH_MAKING_ENABLED: "is_match_making_enabled",
        IS_BACKPACK_ENABLED: "is_backpack_enabled",
        MATCH_MAKING_MINIMUM_LEVEL: "match_making_minimum_level",
        PUBLIC_CHAT_MINIMUM_LEVEL: "public_chat_minimum_level",
        PLAYERS_DATA: "data",
        VERSION_CODE: "vc",
        MATCH_MAKING_FINDED_USERS_NUMBER: "mmfun",
        PRIVATE_CHAT_LAST_MESSAGE: "pclm",
        USER_GET_DEFAULT_PHOTOS: "usgdph",
        USER_DEFAULT_PHOTOS: "usdph",
        DASHBOARD: "db",
        BACKPACK_GET: "bpg",
        MARKET_BILLING_TYPE: "mbt",
        MARKET_GET: "mrktg",
        MARKET: "mr",
        BUY_BILLING_VIP_ITEM: "bbvi",
        BUY_SILVER_COINS_ITEM: "bsci",
        BUY_DECORATION: "bd",
        BUY_DECORATION_REQUEST: "bdr",
        MATCH_MAKING_ADD_GAME: "mmag",
        MATCH_MAKING_USER_ADD_GAME: "mmcuag",
        MATCH_MAKING_USER_SELECT_ROLE: "mmusr",
        MATCH_MAKING_COUNT_USER_SELECTED_ROLES: "mmcusr",
        MATCH_MAKING_ROOM: "mmrr",
        MATCH_MAKING_ROLES_COUNT: "mmrc",
        NEED_MINIMUM_LEVEL_CHAT: "nelfpc",
        NEED_MINIMUM_LEVEL_MM: "nelfmm",
        USER_CHANGE_EMAIL: "uche",
        USER_RESET_PASSWORD: "usrp",
        USER_RESET_PASSWORD_SENDED: "usrps",
        USER_WITH_EMAIL_NOT_EXISTS: "uwene",
        USTMR: "ustmr",
        USRSFR: "usrsfr",
        USER_ID: "usid",
        PLAYER_USER: "pu",
        PLAYER_OBJECT_ID: "puo",
        /** роли, известные мафии: `rls` (`pls` - список игроков комнаты) */
        PLAYER_ROLES: "rls"
      };
    }
  });

  // vendor/bafia/common/protocol/client/auth.ts
  var authPackets;
  var init_auth = __esm({
    "vendor/bafia/common/protocol/client/auth.ts"() {
      init_define();
      init_keys();
      authPackets = {
        /** password - уже MD5, хеширует вызывающий */
        signInWithPassword: clientPacket(K.SIGN_IN, {
          email: field(K.EMAIL, t.string),
          password: field(K.PASSWORD, t.string),
          captcha: field("cpt", t.string),
          source: field("ds", t.string),
          deviceId: field(K.DEVICE_ID, t.string)
        }),
        resetPassword: clientPacket(K.USER_RESET_PASSWORD, {
          email: field(K.EMAIL, t.string),
          language: field(K.APP_LANGUAGE, t.string)
        })
      };
    }
  });

  // vendor/bafia/common/protocol/client/chat.ts
  var message, chatPackets;
  var init_chat2 = __esm({
    "vendor/bafia/common/protocol/client/chat.ts"() {
      init_define();
      init_keys();
      message = t.object({
        text: field(K.TEXT, t.string),
        style: field(K.MESSAGE_STYLE, t.number),
        sticker: field(K.MESSAGE_STICKER, t.boolean)
      });
      chatPackets = {
        sendChatMessage: clientPacket(K.CHAT_MESSAGE_CREATE, {
          message: field(K.MESSAGE, message)
        }),
        sendRoomMessage: clientPacket(K.ROOM_MESSAGE_CREATE, {
          message: field(K.MESSAGE, message),
          roomId: field(K.ROOM_OBJECT_ID, t.string),
          modelType: field(K.ROOM_MODEL_TYPE, t.number)
        }),
        openPrivateChat: clientPacket(K.ADD_CLIENT_TO_PRIVATE_CHAT, {
          friendshipId: field(K.FRIENDSHIP, t.string)
        }, { auth: true }),
        acceptPrivateMessages: clientPacket(K.ACCEPT_MESSAGES, {
          friendshipId: field(K.FRIENDSHIP, t.string)
        }),
        sendPrivateMessage: clientPacket(K.PRIVATE_CHAT_MESSAGE_CREATE, {
          friendshipId: field(K.FRIENDSHIP, t.string),
          message: field(K.MESSAGE, message)
        }),
        /** удалить своё личное сообщение у обоих (в официальном приложении только свои; без токена, как отправка); сервер отвечает событием `privateMessageRemoved` */
        removePrivateMessage: clientPacket("prmd", {
          friendshipId: field(K.FRIENDSHIP, t.string),
          messageId: field(K.OBJECT_ID, t.string)
        })
      };
    }
  });

  // vendor/bafia/common/protocol/client/friends.ts
  var friendsPackets;
  var init_friends = __esm({
    "vendor/bafia/common/protocol/client/friends.ts"() {
      init_define();
      init_keys();
      friendsPackets = {
        searchUser: clientPacket(K.SEARCH_USER, {
          text: field(K.SEARCH_TEXT, t.string)
        }),
        addFriend: clientPacket(K.ADD_FRIEND, {
          userObjectId: field(K.FRIEND_USER_OBJECT_ID, t.string)
        }),
        removeFriend: clientPacket(K.REMOVE_FRIEND, {
          userObjectId: field(K.FRIEND_USER_OBJECT_ID, t.string)
        }),
        /** список друзей для приглашения в комнату, где ты сейчас (в официальном клиенте без `uo`/`t`) */
        getInviteList: clientPacket(K.GET_FRIENDS_IN_INVITE_LIST, {}),
        /** пригласить друга в свою комнату */
        inviteFriend: clientPacket(K.SEND_FRIEND_INVITE_TO_ROOM, {
          playerObjectId: field(K.PLAYER_OBJECT_ID, t.string)
        })
      };
    }
  });

  // vendor/bafia/common/protocol/client/lobby.ts
  var lobbyPackets;
  var init_lobby = __esm({
    "vendor/bafia/common/protocol/client/lobby.ts"() {
      init_define();
      init_keys();
      lobbyPackets = {
        addClientToDashboard: clientPacket(K.ADD_CLIENT_TO_DASHBOARD, {}, { auth: true }),
        addClientToChat: clientPacket(K.ADD_CLIENT_TO_CHAT, {}, { auth: true }),
        addClientToRoomsList: clientPacket(K.ADD_CLIENT_TO_ROOMS_LIST, {}, { auth: true }),
        addClientToFriendsList: clientPacket(K.ADD_CLIENT_TO_FRIENDSHIP_LIST, {}, { auth: true }),
        getSentFriendRequests: clientPacket(K.GET_SENT_FRIEND_REQUESTS_LIST, {}, { auth: true }),
        getPlayersInRoom: clientPacket(K.GET_PLAYERS, {
          roomId: field(K.ROOM_OBJECT_ID, t.string)
        })
      };
    }
  });

  // vendor/bafia/common/protocol/client/market.ts
  var marketPackets;
  var init_market = __esm({
    "vendor/bafia/common/protocol/client/market.ts"() {
      init_define();
      marketPackets = {
        /** магазин для себя. language - ISO3 заглавными ("RUS") */
        getMarket: clientPacket("mrktg", {
          billingType: field("mbt", t.number),
          language: field("alc", t.string)
        }, { auth: true }),
        /** магазин для другого игрока (покупка за деньги «через ник»): ссылки на оплату привязаны к его аккаунту */
        getMarketFor: clientPacket("mrktgg", {
          billingType: field("mbt", t.number),
          user: field("ur", t.string),
          language: field("alc", t.string)
        }, { auth: true }),
        /** купить предмет за внутриигровые монеты. params: тип параметра → выбранный вариант */
        buyMarketItem: clientPacket("mbuyi", {
          purchase: field("mbuyir", t.object({
            itemId: field("itmid", t.number),
            offerId: field("moid", t.number),
            params: field("itmps", t.record(t.number))
          }))
        }),
        /** купить украшение за монеты. params: тип параметра → номер выбранного варианта */
        buyMarketDecoration: clientPacket("bd", {
          purchase: field("bdr", t.object({
            decorationId: field("did", t.number),
            offerId: field("moid", t.number),
            params: field("dp", t.record(t.number))
          }))
        }),
        /** купить пакет серебра за золото (`mpid` из списка пакетов магазина) */
        buySilverPack: clientPacket("bsci", {
          productId: field("mpid", t.string)
        }, { auth: true })
      };
    }
  });

  // vendor/bafia/common/protocol/client/matchmaking.ts
  var playersAmount, ratingPackets, matchmakingPackets;
  var init_matchmaking = __esm({
    "vendor/bafia/common/protocol/client/matchmaking.ts"() {
      init_define();
      init_keys();
      playersAmount = { playersAmount: field(K.MATCH_MAKING_BASE_PLAYERS_AMOUNT, t.number) };
      ratingPackets = {
        getRating: clientPacket("gr", {
          type: field("rt", t.string),
          mode: field("rmd", t.string)
        })
      };
      matchmakingPackets = {
        getMatchmakingStatus: clientPacket(K.MATCH_MAKING_GET_STATUS, {}, { auth: true }),
        getMatchmakingOnline: clientPacket(K.GET_MATCH_MAKING_USERS_IN_QUEUE_INTERVAL, playersAmount),
        startMatchmakingSearch: clientPacket(K.MATCH_MAKING_ADD_USER, playersAmount),
        stopMatchmakingSearch: clientPacket(K.MATCH_MAKING_REMOVE_USER, {}),
        acceptMatchmakingGame: clientPacket(K.MATCH_MAKING_ADD_GAME, {}),
        /** wire: "mmrtr" */
        returnToMatchmakingRoom: clientPacket("mmrtr", {}),
        /** wire: "mmsr" */
        selectMatchmakingRole: clientPacket("mmsr", { role: field(K.ROLE, t.number) }),
        /** wire: "mmusr" */
        unselectMatchmakingRole: clientPacket(K.MATCH_MAKING_USER_SELECT_ROLE, { role: field(K.ROLE, t.number) })
      };
    }
  });

  // vendor/bafia/common/protocol/client/profile.ts
  var profilePackets;
  var init_profile = __esm({
    "vendor/bafia/common/protocol/client/profile.ts"() {
      init_define();
      init_keys();
      profilePackets = {
        getUserProfile: clientPacket(K.GET_USER_PROFILE, {
          playerObjectId: field(K.USER_RECEIVER, t.string)
        }, { auth: true }),
        setUsername: clientPacket(K.USERNAME_SET, {
          username: field(K.USERNAME, t.string)
        }, { auth: true }),
        setServerLanguage: clientPacket(K.USER_SET_SERVER_LANGUAGE, {
          language: field(K.SERVER_LANGUAGE, t.string)
        }, { auth: true }),
        /** сменить пол: 0 - мужской, 1 - женский; ответа нет, профиль перечитывается */
        setSex: clientPacket(K.USER_CHANGE_SEX, {
          sex: field(K.SEX, t.number)
        }, { auth: true }),
        getDefaultPhotos: clientPacket(K.USER_GET_DEFAULT_PHOTOS, {}),
        setDefaultPhoto: clientPacket("ussdph", {
          photo: field(K.PHOTO, t.string),
          playerObjectId: field(K.PLAYER_OBJECT_ID, t.string)
        }, { auth: true }),
        /** file - base64 */
        uploadPhoto: clientPacket(K.UPLOAD_PHOTO, {
          file: field(K.FILE, t.string)
        }, { auth: true }),
        removePhoto: clientPacket(K.REMOVE_PHOTO, {}, { auth: true }),
        getBackpack: clientPacket(K.BACKPACK_GET, {}, { auth: true }),
        /** применить предмет: id внутри `bia`, как у украшений */
        activateBackpackItem: clientPacket("bia", {
          item: field("bia", t.object({ itemId: field("bio", t.string) }))
        }),
        /** params: номер параметра предмета → значение, например { 0: 1 } показать иконку VIP */
        updateBackpackItem: clientPacket("baied", {
          item: field("bied", t.object({
            itemId: field("bio", t.string),
            params: field("itmps", t.record(t.number))
          }))
        }),
        /** надеть украшение из рюкзака */
        activateBackpackDecoration: clientPacket("bda", {
          item: field("bia", t.object({ itemId: field("bio", t.string) }))
        }),
        /** выбросить украшение из рюкзака */
        removeBackpackDecoration: clientPacket("bdrm", {
          item: field("birm", t.object({ itemId: field("bio", t.string) }))
        }),
        /** снять надетое украшение */
        removeActiveDecoration: clientPacket("badrm", {
          item: field("birm", t.object({ itemId: field("bio", t.string) }))
        }),
        removeBackpackItem: clientPacket("bairm", {
          item: field("birm", t.object({
            itemId: field("bio", t.string)
          }))
        })
      };
    }
  });

  // vendor/bafia/common/protocol/client/room.ts
  var roomPackets;
  var init_room = __esm({
    "vendor/bafia/common/protocol/client/room.ts"() {
      init_define();
      init_keys();
      roomPackets = {
        createRoom: clientPacket(K.ROOM_CREATE, {
          room: field(K.ROOM, t.object({
            title: field(K.TITLE, t.string),
            daytime: field(K.DAYTIME, t.number),
            minPlayers: field(K.MIN_PLAYERS, t.number),
            maxPlayers: field(K.MAX_PLAYERS, t.number),
            minLevel: field(K.MIN_LEVEL, t.number),
            selectedRoles: field(K.SELECTED_ROLES, t.array(t.number)),
            /** md5salt от пароля или "" */
            password: field(K.PASSWORD, t.string),
            vip: field(K.VIP_ENABLED, t.boolean)
          }))
        }, { auth: true }),
        /** password - md5salt или "" */
        enterRoom: clientPacket(K.ROOM_ENTER, {
          password: field(K.ROOM_PASS, t.string),
          roomId: field(K.ROOM_OBJECT_ID, t.string)
        }),
        createPlayer: clientPacket(K.CREATE_PLAYER, {
          roomId: field(K.ROOM_OBJECT_ID, t.string),
          modelType: field(K.ROOM_MODEL_TYPE, t.number)
        }, { auth: true }),
        leaveRoom: clientPacket(K.REMOVE_PLAYER, {
          roomId: field(K.ROOM_OBJECT_ID, t.string)
        }),
        giveUp: clientPacket(K.GIVE_UP, {
          roomId: field(K.ROOM_OBJECT_ID, t.string)
        }),
        roleAction: clientPacket(K.ROLE_ACTION, {
          playerObjectId: field(K.PLAYER_OBJECT_ID, t.string),
          roomId: field(K.ROOM_OBJECT_ID, t.string),
          modelType: field(K.ROOM_MODEL_TYPE, t.number)
        }),
        /** убрать приглашение в комнату (крестик на карточке); в официальном клиенте без `uo`/`t` */
        removeInvite: clientPacket(K.REMOVE_INVITATION_TO_ROOM, {
          roomId: field(K.ROOM_OBJECT_ID, t.string)
        }),
        kickUser: clientPacket(K.KICK_USER, {
          roomId: field(K.ROOM_OBJECT_ID, t.string),
          playerObjectId: field(K.PLAYER_OBJECT_ID, t.string)
        }),
        voteKick: clientPacket(K.KICK_USER_VOTE, {
          roomId: field(K.ROOM_OBJECT_ID, t.string),
          vote: field(K.VOTE, t.boolean)
        })
      };
    }
  });

  // vendor/bafia/common/protocol/client/index.ts
  var clientPackets;
  var init_client = __esm({
    "vendor/bafia/common/protocol/client/index.ts"() {
      init_auth();
      init_chat2();
      init_friends();
      init_lobby();
      init_market();
      init_matchmaking();
      init_profile();
      init_room();
      clientPackets = {
        ...authPackets,
        ...profilePackets,
        ...marketPackets,
        ...ratingPackets,
        ...lobbyPackets,
        ...friendsPackets,
        ...chatPackets,
        ...roomPackets,
        ...matchmakingPackets
      };
    }
  });

  // vendor/bafia/common/protocol/server/auth.ts
  var authMessages;
  var init_auth2 = __esm({
    "vendor/bafia/common/protocol/server/auth.ts"() {
      init_define();
      init_keys();
      authMessages = {
        signedIn: serverPacket(K.USER_SIGN_IN, {
          user: field(K.USER_ID, t.object({
            username: optionalField(K.USERNAME, t.string),
            token: field(K.TOKEN, t.string),
            objectId: optionalField(K.OBJECT_ID, t.string),
            userObjectId: field(K.USER_OBJECT_ID, t.string)
          }))
        }),
        /** error: -9 капча, -8 нет данных, -7 позже, -4 неактивна, -3 пароль, -1 не зарегистрирован */
        signInError: serverPacket(K.SIGN_IN_ERROR, {
          error: field(K.ERROR, t.number)
        }),
        userBlocked: serverPacket(K.USER_BLOCKED, {
          reason: optionalField(K.REASON, t.string),
          secondsRemaining: optionalField(K.TIME_SEC_REMAINING, t.number)
        }),
        userInactiveBlocked: serverPacket(K.USER_INACTIVE_BLOCKED, {
          secondsRemaining: optionalField(K.TIME_SEC_REMAINING, t.number)
        }),
        emailNotVerified: serverPacket(K.EMAIL_NOT_VERIFIED, {}),
        /** письмо для сброса пароля отправлено */
        passwordResetSent: serverPacket(K.USER_RESET_PASSWORD_SENDED, {}),
        /** пользователя с такой почтой нет */
        passwordResetNoUser: serverPacket(K.USER_WITH_EMAIL_NOT_EXISTS, {}),
        /** слишком частые запросы: через сколько секунд можно снова */
        passwordResetTooOften: serverPacket(K.USTMR, {
          seconds: optionalField(K.USRSFR, t.number)
        })
      };
    }
  });

  // vendor/bafia/common/protocol/server/backpack.ts
  var activeItem, decoration, activeDecoration, backpackMessages;
  var init_backpack = __esm({
    "vendor/bafia/common/protocol/server/backpack.ts"() {
      init_define();
      init_keys();
      activeItem = t.object({
        id: field("aio", t.string),
        /** 0 - VIP-аккаунт */
        type: optionalField("itmt", t.numeric),
        /** параметры: "0" - скрыть значок (1), "1" - номер смайлика */
        params: optionalField("itmsps", t.record(t.numeric)),
        /** сколько секунд осталось */
        secondsLeft: optionalField("iea", t.numeric)
      });
      decoration = t.object({
        id: field("bio", t.string),
        type: optionalField("dt", t.numeric),
        params: optionalField("dp", t.record(t.any)),
        seconds: optionalField("bid", t.numeric)
      });
      activeDecoration = t.object({
        id: field("aio", t.string),
        type: optionalField("dt", t.numeric),
        params: optionalField("dp", t.record(t.any)),
        secondsLeft: optionalField("iea", t.numeric)
      });
      backpackMessages = {
        backpack: serverPacket(K.BACKPACK_GET, {
          backpack: field(K.BACKPACK, t.object({
            active: optionalField("baits", t.array(activeItem)),
            /** предметы для применения: объекты {bio, itmt, bid, itmps} (или просто id) */
            items: optionalField("bits", t.array(t.any)),
            bds: optionalField("bds", t.array(decoration)),
            /** надетые украшения */
            bads: optionalField("bads", t.array(activeDecoration)),
            /** размер рюкзака */
            size: optionalField(K.BACKPACK_SIZE, t.numeric)
          }))
        }),
        backpackItemActivated: serverPacket("biad", {}),
        /** украшение надето; `bdrmd` и `badrmd` - id убранного и замененного */
        backpackDecorationActivated: serverPacket("bdad", {}),
        backpackDecorationRemoved: serverPacket("bdrmd", {}),
        backpackActiveDecorationRemoved: serverPacket("badrmd", {}),
        backpackItemUpdated: serverPacket("baiedd", {}),
        backpackItemRemoved: serverPacket("bairmd", {})
      };
    }
  });

  // vendor/bafia/common/protocol/server/chat.ts
  var userFields, chatUser, chatMessage, privateMessage, chatMessages;
  var init_chat3 = __esm({
    "vendor/bafia/common/protocol/server/chat.ts"() {
      init_define();
      init_keys();
      userFields = () => ({
        objectId: optionalField(K.OBJECT_ID, t.string),
        playerObjectId: optionalField(K.PLAYER_OBJECT_ID, t.string),
        username: optionalField(K.USERNAME, t.string),
        photo: optionalField(K.PHOTO, t.string),
        /** значок VIP: строка (эмодзи) или что-то ещё; показываем как есть */
        vip: optionalField(K.VIP, t.any),
        isOnline: optionalField(K.IS_ONLINE, t.boolean),
        /** украшения игрока: тип → { параметр → значение } (номера и смысл - в game/domain/decorations.ts) */
        decorations: optionalField("dcrs", t.record(t.record(t.any)))
      });
      chatUser = t.object({
        ...userFields(),
        playerUser: optionalField(K.PLAYER_USER, t.object(userFields()))
      });
      chatMessage = t.object({
        text: optionalField(K.TEXT, t.string),
        /** MessageType из enums.ts */
        type: optionalField(K.MESSAGE_TYPE, t.number),
        sticker: optionalField(K.MESSAGE_STICKER, t.boolean),
        style: optionalField(K.MESSAGE_STYLE, t.number),
        user: optionalField(K.USER, chatUser),
        id: optionalField(K.OBJECT_ID, t.string),
        /** участники события в комнате (кого выгоняют): объект с ключами 0, 1… или массив */
        targets: optionalField(K.USERNAME, t.any)
      });
      privateMessage = t.object({
        id: optionalField(K.OBJECT_ID, t.string),
        /** playerObjectId отправителя */
        playerObjectId: optionalField(K.PLAYER_OBJECT_ID, t.string),
        text: optionalField(K.TEXT, t.string),
        created: optionalField(K.CREATED, t.number),
        /** 0 / false - собеседник ещё не прочитал (сервер шлёт и числом, и true/false) */
        accepted: optionalField(K.ACCEPTED, t.flag)
      });
      chatMessages = {
        chatMessages: serverPacket(K.MESSAGES, { messages: field(K.MESSAGES, t.array(chatMessage)) }),
        chatMessage: serverPacket(K.MESSAGE, { message: field(K.MESSAGE, chatMessage) }),
        chatUsers: serverPacket(K.USERS, { users: field(K.USERS, t.array(chatUser)) }),
        privateChatMessages: serverPacket("pcmsr", { messages: field(K.MESSAGES, t.array(privateMessage)) }),
        privateChatMessage: serverPacket("pcmr", { message: field(K.MESSAGE, privateMessage) }),
        /** личное сообщение удалено (кем-то из двоих): пропадает у обоих; приходит и тому, кто удалил */
        privateMessageRemoved: serverPacket("prmd", { messageId: field(K.OBJECT_ID, t.string) }),
        /** собеседник начал / закончил печатать */
        privateTypingStarted: serverPacket("pruit", {}),
        privateTypingStopped: serverPacket("pruint", {})
      };
    }
  });

  // vendor/bafia/common/protocol/server/friends.ts
  var friendEntry, inviteEntry, friendsMessages;
  var init_friends2 = __esm({
    "vendor/bafia/common/protocol/server/friends.ts"() {
      init_define();
      init_keys();
      init_chat3();
      friendEntry = t.object({
        /** id дружбы: нужен для личного чата */
        id: optionalField(K.OBJECT_ID, t.string),
        friend: optionalField(K.FRIEND, chatUser),
        user: optionalField(K.USER, chatUser),
        newMessages: optionalField(K.NEW_MESSAGES, t.numeric),
        /** 0 - заявка ещё не принята; входящая приходит с `user`, исходящая с `friend` */
        accepted: optionalField(K.ACCEPTED, t.numeric),
        updated: optionalField(K.UPDATED, t.number),
        /** комната, где друг играет; схема появится с экраном комнат */
        room: optionalField(K.ROOM, t.any)
      });
      inviteEntry = t.object({
        playerObjectId: optionalField(K.PLAYER_OBJECT_ID, t.string),
        username: optionalField(K.USERNAME, t.string),
        photo: optionalField(K.PHOTO, t.string),
        /** 1 - друг сейчас в сети (число или true/false) */
        isOnline: optionalField(K.IS_ONLINE, t.flag),
        /** 1 - уже приглашён */
        invited: optionalField(K.IS_INVITED, t.flag),
        decorations: optionalField("dcrs", t.record(t.record(t.any)))
      });
      friendsMessages = {
        inviteList: serverPacket(K.FRIENDS_IN_INVITE_LIST, { friends: field(K.FRIENDS_IN_INVITE_LIST, t.array(inviteEntry)) }),
        /** приглашение отправлено */
        friendInvited: serverPacket(K.FRIEND_IS_INVITED, { playerObjectId: optionalField(K.PLAYER_OBJECT_ID, t.string) }),
        /** приглашать друзей в комнату может только VIP */
        inviteNeedsVip: serverPacket(K.USER_IS_NOT_VIP_TO_INVITE_FRIENDS_IN_ROOM, {}),
        friendshipList: serverPacket(K.FRIENDSHIP_LIST, {
          list: field(K.FRIENDSHIP_LIST, t.object({ entries: field(K.FRIENDSHIP_LIST, t.array(friendEntry)) }))
        }),
        searchResults: serverPacket(K.SEARCH_USER, { users: field(K.USERS, t.array(chatUser)) }),
        friendAdded: serverPacket(K.ADD_FRIEND, {}),
        friendRemoved: serverPacket(K.REMOVE_FRIEND, {}),
        friendshipListFull: serverPacket(K.YOUR_FRIENDSHIP_LIST_FULL, {
          limit: field(K.FRIENDSHIP_LIST_LIMIT, t.number)
        })
      };
    }
  });

  // vendor/bafia/common/protocol/server/game.ts
  var playerData, roomPlayer, gameStatus, gameMessages;
  var init_game = __esm({
    "vendor/bafia/common/protocol/server/game.ts"() {
      init_define();
      init_keys();
      init_chat3();
      playerData = t.object({
        playerObjectId: optionalField(K.PLAYER_OBJECT_ID, t.string),
        alive: optionalField(K.ALIVE, t.boolean),
        /** роли, которые на игрока подействовали (видно ему самому) */
        affectedByRoles: optionalField(K.AFFECTED_BY_ROLES, t.array(t.number)),
        isDayActionUsed: optionalField(K.IS_DAY_ACTION_USED, t.boolean),
        isNightActionAlternative: optionalField(K.IS_NIGHT_ACTION_ALTERNATIVE, t.boolean),
        isNightActionUsed: optionalField(K.IS_NIGHT_ACTION_USED, t.boolean),
        role: optionalField(K.ROLE, t.number),
        /** сколько голосов против игрока */
        vote: optionalField(K.VOTE, t.number)
      });
      roomPlayer = t.object({
        objectId: optionalField(K.OBJECT_ID, t.string),
        user: optionalField(K.PLAYER_USER, chatUser)
      });
      gameStatus = t.object({
        /** 0 - регистрация, 2 - подготовка, 3 - игра, 4 - игра закончена */
        status: field(K.STATUS, t.numeric),
        timer: optionalField(K.TIMER, t.numeric),
        /** 0, 1 - ночь, 2, 3 - день */
        dayTime: optionalField(K.DAYTIME, t.numeric)
      });
      gameMessages = {
        /** состояние комнаты при входе и при смене фазы */
        roomStatistics: serverPacket(K.ROOM_STATISTICS, {
          statistics: field(K.ROOM_STATISTICS, t.object({
            messages: optionalField(K.MESSAGES, t.array(t.any)),
            players: optionalField(K.PLAYERS, t.array(roomPlayer)),
            gameStatus: optionalField(K.GAME_STATUS, gameStatus),
            playersData: optionalField(K.PLAYERS_DATA, t.array(playerData)),
            /** сколько игроков каждой роли в этой игре: роль → количество */
            roleCounts: optionalField("rls", t.record(t.numeric))
          }))
        }),
        gameStatus: serverPacket(K.GAME_STATUS, { status: field(K.GAME_STATUS, gameStatus) }),
        /** новая фаза: смена дня и ночи */
        gameDayTime: serverPacket(K.GAME_DAYTIME, {
          dayTime: field(K.DAYTIME, t.numeric),
          timer: optionalField(K.TIMER, t.numeric)
        }),
        playersStat: serverPacket(K.PLAYERS_STAT, {
          /** сервер сам говорит, можно ли сдаться */
          canGiveUp: optionalField("mgu", t.flag),
          mafiaAll: optionalField(K.MAFIA_ALL, t.numeric),
          mafiaAlive: optionalField(K.MAFIA_ALIVE, t.numeric),
          civilianAll: optionalField(K.CIVILIAN_ALL, t.numeric),
          civilianAlive: optionalField(K.CIVILIAN_ALIVE, t.numeric)
        }),
        userData: serverPacket(K.USER_DATA, { players: field(K.PLAYERS_DATA, t.array(playerData)) }),
        /** роли раскрыты (конец игры): по id пользователя */
        rolesRevealed: serverPacket(K.ROLES, {
          roles: field(K.ROLES, t.array(t.object({
            userObjectId: optionalField(K.USER_OBJECT_ID, t.string),
            role: optionalField(K.ROLE, t.number)
          })))
        }),
        /** роли, известные вам о других игроках (мафия видит своих) */
        knownRoles: serverPacket(K.PLAYER_ROLES, {
          players: field(K.PLAYER_ROLES, t.array(t.object({
            playerObjectId: optionalField(K.PLAYER_OBJECT_ID, t.string),
            role: optionalField(K.ROLE, t.number)
          }))),
          /** прежние известные роли отменяются (в комнатах Бафии роли могут меняться по ходу игры) */
          reset: optionalField("rset", t.flag)
        }),
        /** итог игры (разобрано по клиенту официального приложения): награда и кто победил */
        gameFinished: serverPacket(K.GAME_FINISHED, {
          experience: optionalField(K.EXPERIENCE, t.numeric),
          /** серебряные монеты за игру */
          silver: optionalField("scns", t.numeric),
          /** кто победил: 0 - ничья, 1 - мирные, 2 - мафия */
          team: optionalField(K.TEAM, t.numeric),
          /** активность игрока в игре, % */
          activity: optionalField(K.ACTIVITY, t.numeric),
          /** изменение рейтинга соревновательного режима */
          rating: optionalField(K.MATCH_MAKING_SCORE, t.numeric),
          /** дополнительная награда: предмет (`rwdi`) или украшение (`rwdd`) рюкзака */
          rewardItem: optionalField("rwdi", t.any),
          rewardDecoration: optionalField("rwdd", t.any)
        }),
        playerJoined: serverPacket(K.ADD_PLAYER, { player: field(K.PLAYER, roomPlayer) }),
        playerLeft: serverPacket(K.REMOVE_PLAYER, { playerObjectId: field(K.PLAYER_OBJECT_ID, t.string) }),
        /** начато голосование за исключение игрока */
        kickVoteStarted: serverPacket(K.KICK_USER, {
          playerObjectId: optionalField(K.PLAYER_OBJECT_ID, t.string),
          timer: optionalField(K.TIMER, t.numeric)
        }),
        kickVoteTimer: serverPacket(K.KICK_TIMER, { timer: field(K.TIMER, t.numeric) }),
        /** отказы на попытку выгнать игрока */
        kickAlreadyStarted: serverPacket(K.KICK_USER_STARTED, {}),
        kickGameStarted: serverPacket(K.KICK_USER_GAME_STARTED, {}),
        kickNotInRoom: serverPacket(K.KICK_USER_NOT_IN_ROOM, {}),
        /** сколько серебра нужно, чтобы выгнать */
        kickPrice: serverPacket(K.KICK_USER_RANK, { silver: field(K.USER_RANK, t.numeric) }),
        /** серебра у вас меньше, чем у игрока, которого выгоняете */
        kickNotEnough: serverPacket(K.KICK_USER_AUTHORITY_LESS_THAN_USER, {
          mine: field(K.USER_RANK, t.numeric),
          theirs: field(K.USER_RANK_FOR_KICK, t.numeric)
        })
      };
    }
  });

  // vendor/bafia/common/protocol/server/market.ts
  var offer, parameters, marketItem, marketDecoration, billingItem, marketResponse, marketMessages;
  var init_market2 = __esm({
    "vendor/bafia/common/protocol/server/market.ts"() {
      init_define();
      offer = t.object({
        id: field("moid", t.numeric),
        coin: optionalField("moct", t.numeric),
        seconds: optionalField("mod", t.numeric),
        price: optionalField("mop", t.numeric)
      });
      parameters = t.record(t.record(t.string));
      marketItem = t.object({
        item: field("mitm", t.object({
          id: field("itmid", t.numeric),
          /** 0 - VIP-аккаунт */
          type: optionalField("itmt", t.numeric),
          params: optionalField("itmps", parameters)
        })),
        offers: optionalField("mos", t.array(offer))
      });
      marketDecoration = t.object({
        decoration: field("mdcr", t.object({
          id: field("did", t.numeric),
          type: optionalField("dt", t.numeric),
          params: optionalField("dp", parameters)
        })),
        offers: optionalField("mos", t.array(offer))
      });
      billingItem = t.object({
        productId: field("mpid", t.string),
        title: optionalField("tt", t.string),
        description: optionalField("dsc", t.string),
        coin: optionalField("mct", t.numeric),
        coins: optionalField("mca", t.numeric),
        url: optionalField("puk", t.string),
        priceText: optionalField("iprct", t.string)
      });
      marketResponse = t.object({
        username: optionalField("u", t.string),
        billing: optionalField("mbi", t.array(billingItem)),
        items: optionalField("mitms", t.array(marketItem)),
        decorations: optionalField("mdcrs", t.array(marketDecoration)),
        /** пакеты серебра: покупаются за золото (`mop` - цена в золоте) */
        silverPacks: optionalField("misc", t.array(t.object({
          productId: field("mpid", t.string),
          coins: optionalField("mca", t.numeric),
          price: optionalField("mop", t.numeric)
        }))),
        account: optionalField("uac", t.object({
          gold: optionalField("gcns", t.numeric),
          silver: optionalField("scns", t.numeric)
        }))
      });
      marketMessages = {
        market: serverPacket("mrktg", { market: field("mr", marketResponse) }),
        marketFor: serverPacket("mrktgg", { market: field("mr", marketResponse) }),
        /** предмет куплен: `tt` - название, `uac` - монеты после покупки */
        marketItemBought: serverPacket("mbis", {
          title: optionalField("tt", t.string),
          itemType: optionalField("itmt", t.numeric),
          account: optionalField("uac", t.object({ gold: optionalField("gcns", t.numeric), silver: optionalField("scns", t.numeric) }))
        }),
        marketDecorationBought: serverPacket("mbds", {
          decorationType: optionalField("dt", t.numeric),
          account: optionalField("uac", t.object({ gold: optionalField("gcns", t.numeric), silver: optionalField("scns", t.numeric) }))
        }),
        /** рюкзак полон: предмет не поместился */
        backpackFull: serverPacket("bisfe", {
          amount: optionalField("biamnt", t.numeric),
          size: optionalField("bps", t.numeric),
          vipSize: optionalField("bpsv", t.numeric)
        })
      };
    }
  });

  // vendor/bafia/common/protocol/server/ratings.ts
  var ratingUser, ratingMessages;
  var init_ratings = __esm({
    "vendor/bafia/common/protocol/server/ratings.ts"() {
      init_define();
      ratingUser = t.object({
        playerObjectId: optionalField("puo", t.string),
        username: optionalField("u", t.string),
        photo: optionalField("ph", t.string),
        vip: optionalField("v", t.any),
        decorations: optionalField("dcrs", t.record(t.record(t.any))),
        sex: optionalField("s", t.numeric),
        isOnline: optionalField("on", t.any),
        value: optionalField("rv", t.numeric)
      });
      ratingMessages = {
        /** рейтинг: тип (`rt`: experience, wins, games, silverCoins, matchMakingScore) и игроки по порядку мест */
        rating: serverPacket("rtg", {
          type: optionalField("rt", t.string),
          users: field("rul", t.array(ratingUser))
        })
      };
    }
  });

  // vendor/bafia/common/protocol/server/matchmaking.ts
  var matchmakingMessages;
  var init_matchmaking2 = __esm({
    "vendor/bafia/common/protocol/server/matchmaking.ts"() {
      init_define();
      init_ratings();
      matchmakingMessages = {
        /** сколько игроков сейчас в соревновательных играх */
        matchmakingOnline: serverPacket("mmuiabk", { online: field("mmuiabk", t.numeric) }),
        /** главный экран: `inRoom` - можно вернуться в начатую игру; `energy` - нужна для поиска */
        matchmakingStatus: serverPacket("mmms", {
          status: field("mmms", t.object({
            inRoom: optionalField("mmuir", t.any),
            ratingUsers: optionalField("rul", t.array(ratingUser)),
            buckets: optionalField("mmblk", t.array(t.object({ players: field("mmbpa", t.numeric) }))),
            energy: optionalField("ue", t.object({
              current: field("ucea", t.numeric),
              maxFree: optionalField("umfea", t.numeric),
              /** через сколько секунд прибавится первая единица */
              firstTimer: optionalField("ueaft", t.numeric),
              nextTimers: optionalField("ueant", t.numeric)
            }))
          }))
        }),
        /** поиск начат (вы в очереди) / остановлен */
        matchmakingInLine: serverPacket("mmis", {}),
        matchmakingStopped: serverPacket("mmss", {}),
        /** вы приняли игру */
        matchmakingAcceptedByMe: serverPacket("mmcuag", {}),
        /** кто-то не принял игру: комната не собралась */
        matchmakingNotAccepted: serverPacket("mmunag", {}),
        /** не хватает энергии (у VIP она бесконечна) */
        matchmakingNoEnergy: serverPacket("mmneue", {}),
        /** не хватает уровня: `level` - какой нужен */
        matchmakingLevelTooLow: serverPacket("nelfmm", { level: field("data", t.any) }),
        /** игра найдена: нужно принять. `secondsLeft` - время на принятие */
        matchmakingAccept: serverPacket("mmag", {
          secondsLeft: optionalField("mmlt", t.numeric),
          accepted: optionalField("mmagua", t.numeric)
        }),
        matchmakingAccepted: serverPacket("mmagu", { accepted: field("mmagua", t.numeric) }),
        matchmakingFound: serverPacket("mmfun", { found: field("mmfun", t.numeric) }),
        /** выбор ролей перед игрой */
        matchmakingRoles: serverPacket("mmsr", {
          secondsLeft: optionalField("mmlt", t.numeric),
          selected: optionalField("mmcusr", t.array(t.numeric))
        }),
        /** роль → сколько игроков её выбрали */
        matchmakingRoleCounts: serverPacket("mmrc", { counts: field("mmrc", t.record(t.numeric)) }),
        /** комната готова: `o` - id комнаты, `sr` - роли */
        matchmakingRoom: serverPacket("mmrr", {
          room: field("rr", t.object({
            id: field("o", t.string),
            roles: optionalField("sr", t.array(t.numeric))
          }))
        }),
        /** поиск временно заблокирован */
        matchmakingBanned: serverPacket("mmib", {
          reason: field("mmbt", t.numeric),
          seconds: field("mmbut", t.numeric)
        })
      };
    }
  });

  // vendor/bafia/common/protocol/server/rooms.ts
  var roomInfo, roomMessages;
  var init_rooms = __esm({
    "vendor/bafia/common/protocol/server/rooms.ts"() {
      init_define();
      init_keys();
      roomInfo = t.object({
        id: optionalField(K.OBJECT_ID, t.string),
        title: optionalField(K.TITLE, t.string),
        /** создатель комнаты (хост) */
        creator: optionalField("rco", t.string),
        /** нужен для действий в комнате (ход, голосование) */
        modelType: optionalField(K.ROOM_MODEL_TYPE, t.number),
        minLevel: optionalField(K.MIN_LEVEL, t.number),
        minPlayers: optionalField(K.MIN_PLAYERS, t.number),
        maxPlayers: optionalField(K.MAX_PLAYERS, t.number),
        /** включённые роли (Role) */
        roles: optionalField(K.SELECTED_ROLES, t.array(t.number)),
        /** хеш пароля: есть - комната под замком */
        password: optionalField(K.PASSWORD, t.any),
        vip: optionalField(K.VIP, t.any),
        /** VIP-комната в ответе на вход (другой ключ) */
        vipEnabled: optionalField(K.VIP_ENABLED, t.any),
        friendsInRoom: optionalField(K.FRIEND_IN_ROOM, t.numeric),
        playersNum: optionalField(K.PLAYERS_NUM, t.numeric),
        /** 0 - регистрация, 3 - игра идёт, остальное - подготовка */
        status: optionalField(K.STATUS, t.numeric),
        /** ваше положение: 0 - играете, 1 - убиты, 2 - вы не в комнате */
        myStatus: optionalField(K.ROOM_STATUS, t.numeric),
        dayTime: optionalField(K.DAYTIME, t.number),
        /** 1 - тебя пригласили в эту комнату, `inviter` - кто */
        invited: optionalField(K.IS_INVITED, t.flag),
        inviter: optionalField(K.INVITATION_SENDER_USERNAME, t.string)
      });
      roomMessages = {
        rooms: serverPacket(K.ROOMS, { rooms: field(K.ROOMS, t.array(roomInfo)) }),
        /** В списке комнат изменилось число игроков */
        roomPlayersChanged: serverPacket(K.ROOM_IN_LOBBY_STATE, {
          state: field(K.ROOM_IN_LOBBY_STATE, t.object({
            roomId: field(K.ROOM_OBJECT_ID, t.string),
            playersInRoom: optionalField(K.PLAYERS_IN_ROOM, t.numeric),
            /** приглашение: пришло (1 и ник) или отозвано (0) */
            invited: optionalField(K.IS_INVITED, t.flag),
            inviter: optionalField(K.INVITATION_SENDER_USERNAME, t.string)
          }))
        }),
        roomStatusChanged: serverPacket(K.GAME_STATUS_IN_ROOMS_LIST, {
          roomId: field(K.ROOM_OBJECT_ID, t.string),
          status: field(K.STATUS, t.numeric)
        }),
        roomAdded: serverPacket(K.ADD, { room: field(K.ROOM, roomInfo) }),
        roomRemoved: serverPacket(K.REMOVE, { roomId: field(K.ROOM_OBJECT_ID, t.string) }),
        playersInRoom: serverPacket(K.PLAYERS_IN_ROOM, {
          players: field(K.PLAYERS, t.array(t.object({
            playerObjectId: optionalField(K.PLAYER_OBJECT_ID, t.string),
            username: optionalField(K.USERNAME, t.string),
            photo: optionalField(K.PHOTO, t.string),
            alive: optionalField(K.ALIVE, t.boolean)
          })))
        }),
        // ответы на вход в комнату
        roomEntered: serverPacket(K.ROOM_ENTER, { room: optionalField(K.ROOM, roomInfo) }),
        roomCreated: serverPacket(K.ROOM_CREATED, { room: optionalField(K.ROOM, roomInfo) }),
        roomPasswordWrong: serverPacket(K.ROOM_PASSWORD_IS_WRONG_ERROR, {}),
        gameAlreadyStarted: serverPacket(K.GAME_STARTED, {}),
        userInAnotherRoom: serverPacket(K.USER_IN_ANOTHER_ROOM, {}),
        userDoubleAccount: serverPacket(K.USER_USING_DOUBLE_ACCOUNT, {}),
        userLevelNotEnough: serverPacket(K.USER_LEVEL_NOT_ENOUGH, {}),
        userKicked: serverPacket(K.USER_KICKED, {}),
        roomFull: serverPacket(K.MAXIMUM_PLAYERS, {}),
        userNotVip: serverPacket(K.USER_IS_NOT_VIP, {})
      };
    }
  });

  // vendor/bafia/common/protocol/server/profile.ts
  var coins, profileUser, dashboardUser, profileMessages;
  var init_profile2 = __esm({
    "vendor/bafia/common/protocol/server/profile.ts"() {
      init_define();
      init_keys();
      init_rooms();
      coins = t.object({
        gold: optionalField(K.GOLD_COINS, t.number),
        silver: optionalField(K.SILVER_COINS, t.number)
      });
      profileUser = t.object({
        objectId: optionalField(K.OBJECT_ID, t.string),
        playerObjectId: optionalField(K.PLAYER_OBJECT_ID, t.string),
        username: optionalField(K.USERNAME, t.string),
        photo: optionalField(K.PHOTO, t.string),
        isOnline: optionalField(K.IS_ONLINE, t.boolean),
        level: optionalField(K.LEVEL, t.number),
        experience: optionalField(K.EXPERIENCE, t.number),
        nextLevelExperience: optionalField(K.NEXT_LEVEL_EXPERIENCE, t.number),
        previousLevelExperience: optionalField(K.PREVIOUS_LEVEL_EXPERIENCE, t.number),
        matchMakingScore: optionalField(K.MATCH_MAKING_SCORE, t.number),
        /** роль → сколько игр сыграно */
        roleStatistics: optionalField(K.PLAYER_ROLE_STATISTICS, t.record(t.number)),
        playedGames: optionalField(K.PLAYED_GAMES, t.number),
        winsAsMafia: optionalField(K.WINS_AS_MAFIA, t.number),
        winsAsPeaceful: optionalField(K.WINS_AS_PEACEFUL, t.number),
        /** 0 - мужской, 1 - женский (тот же ключ "s", что и status) */
        sex: optionalField(K.SEX, t.number),
        serverLanguage: optionalField(K.SERVER_LANGUAGE, t.string),
        vip: optionalField(K.VIP, t.any),
        updated: optionalField(K.UPDATED, t.number)
      });
      dashboardUser = t.object({
        playerObjectId: optionalField(K.PLAYER_OBJECT_ID, t.string),
        username: optionalField(K.USERNAME, t.string),
        photo: optionalField(K.PHOTO, t.string),
        status: optionalField(K.STATUS, t.number),
        level: optionalField(K.LEVEL, t.number),
        experience: optionalField(K.EXPERIENCE, t.number),
        nextLevelExperience: optionalField(K.NEXT_LEVEL_EXPERIENCE, t.number),
        previousLevelExperience: optionalField(K.PREVIOUS_LEVEL_EXPERIENCE, t.number),
        userRank: optionalField(K.USER_RANK, t.number),
        playedGames: optionalField(K.PLAYED_GAMES, t.number),
        matchMakingScore: optionalField(K.MATCH_MAKING_SCORE, t.number),
        /** роль → сколько игр сыграно */
        roleStatistics: optionalField(K.PLAYER_ROLE_STATISTICS, t.record(t.number)),
        serverLanguage: optionalField(K.SERVER_LANGUAGE, t.string),
        updated: optionalField(K.UPDATED, t.number),
        /** когда создан аккаунт */
        created: optionalField(K.CREATED, t.number),
        vip: optionalField(K.VIP, t.any),
        winsAsKiller: optionalField(K.WINS_AS_KILLER, t.number),
        winsAsMafia: optionalField(K.WINS_AS_MAFIA, t.number),
        winsAsPeaceful: optionalField(K.WINS_AS_PEACEFUL, t.number)
      });
      profileMessages = {
        dashboard: serverPacket(K.DASHBOARD, {
          dashboard: field(K.DASHBOARD, t.object({
            user: field(K.DASHBOARD_USER, dashboardUser),
            coins: optionalField(K.USER_ACCOUNT_COINS, coins),
            /** заявок в друзья и новых личных сообщений */
            friendshipRequests: optionalField(K.FRIENDSHIP_REQUESTS, t.numeric),
            /** украшения игрока: тип → { параметр → значение } (номера и смысл - в game/domain/decorations.ts) */
            decorations: optionalField("dcrs", t.record(t.record(t.any))),
            newMessages: optionalField(K.NEW_MESSAGES, t.numeric)
          }))
        }),
        /** профиль игрока; friendshipFlag: 1 - вы отправили заявку, 2 - вам, 3 - друзья */
        userProfile: serverPacket(K.USER_PROFILE, {
          profile: field(K.USER_PROFILE, t.object({
            user: field(K.PROFILE_USER_DATA, profileUser),
            coins: optionalField(K.USER_ACCOUNT_COINS, coins),
            friendship: optionalField(K.FRIENDSHIP, t.any),
            /** украшения игрока: тип → { параметр → значение } (номера и смысл - в game/domain/decorations.ts) */
            decorations: optionalField("dcrs", t.record(t.record(t.any))),
            friendshipFlag: optionalField(K.FRIENDSHIP_FLAG, t.numeric),
            /** комната, в которой игрок играет сейчас: те же поля, что в списке комнат (названия может не быть) */
            room: optionalField(K.ROOM, roomInfo)
          }))
        }),
        usernameSet: serverPacket(K.USERNAME_SET, { username: optionalField(K.USERNAME, t.string) }),
        usernameWrongSymbols: serverPacket(K.USERNAME_HAS_WRONG_SYMBOLS, {}),
        usernameExists: serverPacket(K.USERNAME_IS_EXISTS, {}),
        usernameOutOfBounds: serverPacket(K.USERNAME_IS_OUT_OF_BOUNDS, {}),
        usernameEmpty: serverPacket(K.USERNAME_IS_EMPTY, {}),
        /** смена ника платная, а монет не хватает; в `data` цена */
        usernameNoCoins: serverPacket("nece", { price: optionalField("data", t.any) }),
        photoRemoved: serverPacket(K.REMOVE_PHOTO, {}),
        defaultPhotoSet: serverPacket("ussdph", {}),
        defaultPhotos: serverPacket(K.USER_DEFAULT_PHOTOS, {
          photos: field(K.USER_DEFAULT_PHOTOS, t.object({
            ids: field(K.USER_DEFAULT_PHOTOS_IDS, t.array(t.string))
          }))
        }),
        wrongFileType: serverPacket(K.WRONG_FILE_TYPE, {}),
        serverLanguageSet: serverPacket(K.SERVER_LANGUAGE, {}),
        /** через сколько секунд язык можно сменить снова */
        serverLanguageTimeError: serverPacket(K.SET_SERVER_LANGUAGE_TIME_ERROR, {
          time: field(K.DATA, t.number)
        })
      };
    }
  });

  // vendor/bafia/common/protocol/server/index.ts
  var serverPackets;
  var init_server = __esm({
    "vendor/bafia/common/protocol/server/index.ts"() {
      init_define();
      init_keys();
      init_auth2();
      init_backpack();
      init_chat3();
      init_friends2();
      init_game();
      init_market2();
      init_matchmaking2();
      init_profile2();
      init_ratings();
      init_rooms();
      serverPackets = {
        ...authMessages,
        ...profileMessages,
        ...friendsMessages,
        ...chatMessages,
        ...roomMessages,
        ...gameMessages,
        ...backpackMessages,
        ...marketMessages,
        ...matchmakingMessages,
        ...ratingMessages,
        /** пакет без ty: { t: секунды } */
        timer: serverPacket(null, {
          seconds: field(K.TIMER, t.number)
        })
      };
    }
  });

  // vendor/bafia/common/protocol/codec.ts
  function encode(name, input, session) {
    const packet = clientPackets[name];
    const wire = { [K.TYPE]: packet.type, ...encodeShape(packet.shape, input) };
    if (packet.auth) {
      if (!session) throw new Error(`Пакет ${name} требует авторизации`);
      wire[K.USER_OBJECT_ID] = session.userObjectId;
      wire[K.TOKEN] = session.token;
    }
    return JSON.stringify(wire);
  }
  function decode(text) {
    const raw = JSON.parse(text);
    if (!isObject(raw)) throw new ProtocolError("packet", "object", raw);
    const type = typeof raw[K.TYPE] == "string" ? raw[K.TYPE] : null;
    const known = serverByType.get(type);
    if (!known || type === null && typeof raw[K.TIMER] != "number") {
      return { name: "unknown", type: type ?? void 0, data: raw, raw };
    }
    const [name, packet] = known;
    return { name, data: decodeShape(packet.shape, raw, name), raw };
  }
  var serverByType;
  var init_codec = __esm({
    "vendor/bafia/common/protocol/codec.ts"() {
      init_define();
      init_client();
      init_server();
      init_keys();
      serverByType = /* @__PURE__ */ new Map();
      for (const [name, packet] of Object.entries(serverPackets)) {
        if (serverByType.has(packet.type)) throw new Error(`Два входящих пакета с одним типом "${packet.type}": ${name}`);
        serverByType.set(packet.type, [name, packet]);
      }
    }
  });

  // vendor/bafia/common/protocol/index.ts
  var parseChatMessage;
  var init_protocol = __esm({
    "vendor/bafia/common/protocol/index.ts"() {
      init_codec();
      init_define();
      init_keys();
      init_market();
      init_chat3();
      parseChatMessage = (wire) => chatMessage.decode(wire, "message");
    }
  });

  // node_modules/js-md5/build/md5.mjs
  function getDefaultExportFromCjs(x) {
    return x && x.__esModule && Object.prototype.hasOwnProperty.call(x, "default") ? x["default"] : x;
  }
  var md5$1, md5Exports, md5;
  var init_md5 = __esm({
    "node_modules/js-md5/build/md5.mjs"() {
      md5$1 = { exports: {} };
      (function(module) {
        (function() {
          var INPUT_ERROR = "input is invalid type";
          var FINALIZE_ERROR = "finalize already called";
          var WINDOW = typeof window === "object";
          var root = WINDOW ? window : {};
          if (root.JS_MD5_NO_WINDOW) {
            WINDOW = false;
          }
          var WEB_WORKER = typeof WorkerGlobalScope !== "undefined" && typeof self !== "undefined" && self instanceof WorkerGlobalScope;
          if (WEB_WORKER) {
            root = self;
          }
          var COMMON_JS = !root.JS_MD5_NO_COMMON_JS && true && module.exports;
          var ARRAY_BUFFER = !root.JS_MD5_NO_ARRAY_BUFFER && typeof ArrayBuffer !== "undefined";
          var HEX_CHARS = "0123456789abcdef".split("");
          var EXTRA = [128, 32768, 8388608, -2147483648];
          var SHIFT = [0, 8, 16, 24];
          var OUTPUT_TYPES = ["hex", "array", "digest", "arrayBuffer"];
          {
            OUTPUT_TYPES.push("buffer");
          }
          {
            OUTPUT_TYPES.push("base64");
          }
          var BASE64_ENCODE_CHAR = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/".split("");
          var blocks = [], buffer8;
          if (ARRAY_BUFFER) {
            var buffer = new ArrayBuffer(68);
            buffer8 = new Uint8Array(buffer);
            blocks = new Uint32Array(buffer);
          }
          var isArray = Array.isArray;
          if (root.JS_MD5_NO_NODE_JS || !isArray) {
            isArray = function(obj) {
              return Object.prototype.toString.call(obj) === "[object Array]";
            };
          }
          var isView = ArrayBuffer.isView;
          if (ARRAY_BUFFER && (root.JS_MD5_NO_ARRAY_BUFFER_IS_VIEW || !isView)) {
            isView = function(obj) {
              return typeof obj === "object" && obj.buffer && obj.buffer.constructor === ArrayBuffer;
            };
          }
          var formatMessage = function(message2) {
            var type = typeof message2;
            if (type === "string") {
              return [message2, true];
            }
            if (type !== "object" || message2 === null) {
              throw new Error(INPUT_ERROR);
            }
            if (ARRAY_BUFFER && message2.constructor === ArrayBuffer) {
              return [new Uint8Array(message2), false];
            }
            if (!isArray(message2) && !isView(message2)) {
              throw new Error(INPUT_ERROR);
            }
            return [message2, false];
          };
          var createOutputMethod = function(outputType) {
            return function(message2) {
              return new Md5(true).update(message2)[outputType]();
            };
          };
          var createMethod = function() {
            var method = createOutputMethod("hex");
            method.create = function() {
              return new Md5();
            };
            method.update = function(message2) {
              return method.create().update(message2);
            };
            for (var i = 0; i < OUTPUT_TYPES.length; ++i) {
              var type = OUTPUT_TYPES[i];
              method[type] = createOutputMethod(type);
            }
            return method;
          };
          var createHmacOutputMethod = function(outputType) {
            return function(key, message2) {
              return new HmacMd5(key, true).update(message2)[outputType]();
            };
          };
          var createHmacMethod = function() {
            var method = createHmacOutputMethod("hex");
            method.create = function(key) {
              return new HmacMd5(key);
            };
            method.update = function(key, message2) {
              return method.create(key).update(message2);
            };
            for (var i = 0; i < OUTPUT_TYPES.length; ++i) {
              var type = OUTPUT_TYPES[i];
              method[type] = createHmacOutputMethod(type);
            }
            return method;
          };
          function Md5(sharedMemory) {
            if (sharedMemory) {
              blocks[0] = blocks[16] = blocks[1] = blocks[2] = blocks[3] = blocks[4] = blocks[5] = blocks[6] = blocks[7] = blocks[8] = blocks[9] = blocks[10] = blocks[11] = blocks[12] = blocks[13] = blocks[14] = blocks[15] = 0;
              this.blocks = blocks;
              this.buffer8 = buffer8;
            } else {
              if (ARRAY_BUFFER) {
                var buffer2 = new ArrayBuffer(68);
                this.buffer8 = new Uint8Array(buffer2);
                this.blocks = new Uint32Array(buffer2);
              } else {
                this.blocks = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
              }
            }
            this.h0 = this.h1 = this.h2 = this.h3 = this.start = this.bytes = this.hBytes = 0;
            this.finalized = this.hashed = false;
            this.first = true;
          }
          Md5.prototype.update = function(message2) {
            if (this.finalized) {
              throw new Error(FINALIZE_ERROR);
            }
            var result = formatMessage(message2);
            message2 = result[0];
            var isString = result[1];
            var code, index = 0, i, length = message2.length, blocks2 = this.blocks;
            var buffer82 = this.buffer8;
            while (index < length) {
              if (this.hashed) {
                this.hashed = false;
                blocks2[0] = blocks2[16];
                blocks2[16] = blocks2[1] = blocks2[2] = blocks2[3] = blocks2[4] = blocks2[5] = blocks2[6] = blocks2[7] = blocks2[8] = blocks2[9] = blocks2[10] = blocks2[11] = blocks2[12] = blocks2[13] = blocks2[14] = blocks2[15] = 0;
              }
              if (isString) {
                if (ARRAY_BUFFER) {
                  for (i = this.start; index < length && i < 64; ++index) {
                    code = message2.charCodeAt(index);
                    if (code < 128) {
                      buffer82[i++] = code;
                    } else if (code < 2048) {
                      buffer82[i++] = 192 | code >>> 6;
                      buffer82[i++] = 128 | code & 63;
                    } else if (code < 55296 || code >= 57344) {
                      buffer82[i++] = 224 | code >>> 12;
                      buffer82[i++] = 128 | code >>> 6 & 63;
                      buffer82[i++] = 128 | code & 63;
                    } else {
                      code = 65536 + ((code & 1023) << 10 | message2.charCodeAt(++index) & 1023);
                      buffer82[i++] = 240 | code >>> 18;
                      buffer82[i++] = 128 | code >>> 12 & 63;
                      buffer82[i++] = 128 | code >>> 6 & 63;
                      buffer82[i++] = 128 | code & 63;
                    }
                  }
                } else {
                  for (i = this.start; index < length && i < 64; ++index) {
                    code = message2.charCodeAt(index);
                    if (code < 128) {
                      blocks2[i >>> 2] |= code << SHIFT[i++ & 3];
                    } else if (code < 2048) {
                      blocks2[i >>> 2] |= (192 | code >>> 6) << SHIFT[i++ & 3];
                      blocks2[i >>> 2] |= (128 | code & 63) << SHIFT[i++ & 3];
                    } else if (code < 55296 || code >= 57344) {
                      blocks2[i >>> 2] |= (224 | code >>> 12) << SHIFT[i++ & 3];
                      blocks2[i >>> 2] |= (128 | code >>> 6 & 63) << SHIFT[i++ & 3];
                      blocks2[i >>> 2] |= (128 | code & 63) << SHIFT[i++ & 3];
                    } else {
                      code = 65536 + ((code & 1023) << 10 | message2.charCodeAt(++index) & 1023);
                      blocks2[i >>> 2] |= (240 | code >>> 18) << SHIFT[i++ & 3];
                      blocks2[i >>> 2] |= (128 | code >>> 12 & 63) << SHIFT[i++ & 3];
                      blocks2[i >>> 2] |= (128 | code >>> 6 & 63) << SHIFT[i++ & 3];
                      blocks2[i >>> 2] |= (128 | code & 63) << SHIFT[i++ & 3];
                    }
                  }
                }
              } else {
                if (ARRAY_BUFFER) {
                  for (i = this.start; index < length && i < 64; ++index) {
                    buffer82[i++] = message2[index];
                  }
                } else {
                  for (i = this.start; index < length && i < 64; ++index) {
                    blocks2[i >>> 2] |= message2[index] << SHIFT[i++ & 3];
                  }
                }
              }
              this.lastByteIndex = i;
              this.bytes += i - this.start;
              if (i >= 64) {
                this.start = i - 64;
                this.hash();
                this.hashed = true;
              } else {
                this.start = i;
              }
            }
            if (this.bytes > 4294967295) {
              this.hBytes += this.bytes / 4294967296 << 0;
              this.bytes = this.bytes % 4294967296;
            }
            return this;
          };
          Md5.prototype.finalize = function() {
            if (this.finalized) {
              return;
            }
            this.finalized = true;
            var blocks2 = this.blocks, i = this.lastByteIndex;
            blocks2[i >>> 2] |= EXTRA[i & 3];
            if (i >= 56) {
              if (!this.hashed) {
                this.hash();
              }
              blocks2[0] = blocks2[16];
              blocks2[16] = blocks2[1] = blocks2[2] = blocks2[3] = blocks2[4] = blocks2[5] = blocks2[6] = blocks2[7] = blocks2[8] = blocks2[9] = blocks2[10] = blocks2[11] = blocks2[12] = blocks2[13] = blocks2[14] = blocks2[15] = 0;
            }
            blocks2[14] = this.bytes << 3;
            blocks2[15] = this.hBytes << 3 | this.bytes >>> 29;
            this.hash();
          };
          Md5.prototype.hash = function() {
            var a, b, c, d, bc, da, blocks2 = this.blocks;
            if (this.first) {
              a = blocks2[0] - 680876937;
              a = (a << 7 | a >>> 25) - 271733879 << 0;
              d = (-1732584194 ^ a & 2004318071) + blocks2[1] - 117830708;
              d = (d << 12 | d >>> 20) + a << 0;
              c = (-271733879 ^ d & (a ^ -271733879)) + blocks2[2] - 1126478375;
              c = (c << 17 | c >>> 15) + d << 0;
              b = (a ^ c & (d ^ a)) + blocks2[3] - 1316259209;
              b = (b << 22 | b >>> 10) + c << 0;
            } else {
              a = this.h0;
              b = this.h1;
              c = this.h2;
              d = this.h3;
              a += (d ^ b & (c ^ d)) + blocks2[0] - 680876936;
              a = (a << 7 | a >>> 25) + b << 0;
              d += (c ^ a & (b ^ c)) + blocks2[1] - 389564586;
              d = (d << 12 | d >>> 20) + a << 0;
              c += (b ^ d & (a ^ b)) + blocks2[2] + 606105819;
              c = (c << 17 | c >>> 15) + d << 0;
              b += (a ^ c & (d ^ a)) + blocks2[3] - 1044525330;
              b = (b << 22 | b >>> 10) + c << 0;
            }
            a += (d ^ b & (c ^ d)) + blocks2[4] - 176418897;
            a = (a << 7 | a >>> 25) + b << 0;
            d += (c ^ a & (b ^ c)) + blocks2[5] + 1200080426;
            d = (d << 12 | d >>> 20) + a << 0;
            c += (b ^ d & (a ^ b)) + blocks2[6] - 1473231341;
            c = (c << 17 | c >>> 15) + d << 0;
            b += (a ^ c & (d ^ a)) + blocks2[7] - 45705983;
            b = (b << 22 | b >>> 10) + c << 0;
            a += (d ^ b & (c ^ d)) + blocks2[8] + 1770035416;
            a = (a << 7 | a >>> 25) + b << 0;
            d += (c ^ a & (b ^ c)) + blocks2[9] - 1958414417;
            d = (d << 12 | d >>> 20) + a << 0;
            c += (b ^ d & (a ^ b)) + blocks2[10] - 42063;
            c = (c << 17 | c >>> 15) + d << 0;
            b += (a ^ c & (d ^ a)) + blocks2[11] - 1990404162;
            b = (b << 22 | b >>> 10) + c << 0;
            a += (d ^ b & (c ^ d)) + blocks2[12] + 1804603682;
            a = (a << 7 | a >>> 25) + b << 0;
            d += (c ^ a & (b ^ c)) + blocks2[13] - 40341101;
            d = (d << 12 | d >>> 20) + a << 0;
            c += (b ^ d & (a ^ b)) + blocks2[14] - 1502002290;
            c = (c << 17 | c >>> 15) + d << 0;
            b += (a ^ c & (d ^ a)) + blocks2[15] + 1236535329;
            b = (b << 22 | b >>> 10) + c << 0;
            a += (c ^ d & (b ^ c)) + blocks2[1] - 165796510;
            a = (a << 5 | a >>> 27) + b << 0;
            d += (b ^ c & (a ^ b)) + blocks2[6] - 1069501632;
            d = (d << 9 | d >>> 23) + a << 0;
            c += (a ^ b & (d ^ a)) + blocks2[11] + 643717713;
            c = (c << 14 | c >>> 18) + d << 0;
            b += (d ^ a & (c ^ d)) + blocks2[0] - 373897302;
            b = (b << 20 | b >>> 12) + c << 0;
            a += (c ^ d & (b ^ c)) + blocks2[5] - 701558691;
            a = (a << 5 | a >>> 27) + b << 0;
            d += (b ^ c & (a ^ b)) + blocks2[10] + 38016083;
            d = (d << 9 | d >>> 23) + a << 0;
            c += (a ^ b & (d ^ a)) + blocks2[15] - 660478335;
            c = (c << 14 | c >>> 18) + d << 0;
            b += (d ^ a & (c ^ d)) + blocks2[4] - 405537848;
            b = (b << 20 | b >>> 12) + c << 0;
            a += (c ^ d & (b ^ c)) + blocks2[9] + 568446438;
            a = (a << 5 | a >>> 27) + b << 0;
            d += (b ^ c & (a ^ b)) + blocks2[14] - 1019803690;
            d = (d << 9 | d >>> 23) + a << 0;
            c += (a ^ b & (d ^ a)) + blocks2[3] - 187363961;
            c = (c << 14 | c >>> 18) + d << 0;
            b += (d ^ a & (c ^ d)) + blocks2[8] + 1163531501;
            b = (b << 20 | b >>> 12) + c << 0;
            a += (c ^ d & (b ^ c)) + blocks2[13] - 1444681467;
            a = (a << 5 | a >>> 27) + b << 0;
            d += (b ^ c & (a ^ b)) + blocks2[2] - 51403784;
            d = (d << 9 | d >>> 23) + a << 0;
            c += (a ^ b & (d ^ a)) + blocks2[7] + 1735328473;
            c = (c << 14 | c >>> 18) + d << 0;
            b += (d ^ a & (c ^ d)) + blocks2[12] - 1926607734;
            b = (b << 20 | b >>> 12) + c << 0;
            bc = b ^ c;
            a += (bc ^ d) + blocks2[5] - 378558;
            a = (a << 4 | a >>> 28) + b << 0;
            d += (bc ^ a) + blocks2[8] - 2022574463;
            d = (d << 11 | d >>> 21) + a << 0;
            da = d ^ a;
            c += (da ^ b) + blocks2[11] + 1839030562;
            c = (c << 16 | c >>> 16) + d << 0;
            b += (da ^ c) + blocks2[14] - 35309556;
            b = (b << 23 | b >>> 9) + c << 0;
            bc = b ^ c;
            a += (bc ^ d) + blocks2[1] - 1530992060;
            a = (a << 4 | a >>> 28) + b << 0;
            d += (bc ^ a) + blocks2[4] + 1272893353;
            d = (d << 11 | d >>> 21) + a << 0;
            da = d ^ a;
            c += (da ^ b) + blocks2[7] - 155497632;
            c = (c << 16 | c >>> 16) + d << 0;
            b += (da ^ c) + blocks2[10] - 1094730640;
            b = (b << 23 | b >>> 9) + c << 0;
            bc = b ^ c;
            a += (bc ^ d) + blocks2[13] + 681279174;
            a = (a << 4 | a >>> 28) + b << 0;
            d += (bc ^ a) + blocks2[0] - 358537222;
            d = (d << 11 | d >>> 21) + a << 0;
            da = d ^ a;
            c += (da ^ b) + blocks2[3] - 722521979;
            c = (c << 16 | c >>> 16) + d << 0;
            b += (da ^ c) + blocks2[6] + 76029189;
            b = (b << 23 | b >>> 9) + c << 0;
            bc = b ^ c;
            a += (bc ^ d) + blocks2[9] - 640364487;
            a = (a << 4 | a >>> 28) + b << 0;
            d += (bc ^ a) + blocks2[12] - 421815835;
            d = (d << 11 | d >>> 21) + a << 0;
            da = d ^ a;
            c += (da ^ b) + blocks2[15] + 530742520;
            c = (c << 16 | c >>> 16) + d << 0;
            b += (da ^ c) + blocks2[2] - 995338651;
            b = (b << 23 | b >>> 9) + c << 0;
            a += (c ^ (b | ~d)) + blocks2[0] - 198630844;
            a = (a << 6 | a >>> 26) + b << 0;
            d += (b ^ (a | ~c)) + blocks2[7] + 1126891415;
            d = (d << 10 | d >>> 22) + a << 0;
            c += (a ^ (d | ~b)) + blocks2[14] - 1416354905;
            c = (c << 15 | c >>> 17) + d << 0;
            b += (d ^ (c | ~a)) + blocks2[5] - 57434055;
            b = (b << 21 | b >>> 11) + c << 0;
            a += (c ^ (b | ~d)) + blocks2[12] + 1700485571;
            a = (a << 6 | a >>> 26) + b << 0;
            d += (b ^ (a | ~c)) + blocks2[3] - 1894986606;
            d = (d << 10 | d >>> 22) + a << 0;
            c += (a ^ (d | ~b)) + blocks2[10] - 1051523;
            c = (c << 15 | c >>> 17) + d << 0;
            b += (d ^ (c | ~a)) + blocks2[1] - 2054922799;
            b = (b << 21 | b >>> 11) + c << 0;
            a += (c ^ (b | ~d)) + blocks2[8] + 1873313359;
            a = (a << 6 | a >>> 26) + b << 0;
            d += (b ^ (a | ~c)) + blocks2[15] - 30611744;
            d = (d << 10 | d >>> 22) + a << 0;
            c += (a ^ (d | ~b)) + blocks2[6] - 1560198380;
            c = (c << 15 | c >>> 17) + d << 0;
            b += (d ^ (c | ~a)) + blocks2[13] + 1309151649;
            b = (b << 21 | b >>> 11) + c << 0;
            a += (c ^ (b | ~d)) + blocks2[4] - 145523070;
            a = (a << 6 | a >>> 26) + b << 0;
            d += (b ^ (a | ~c)) + blocks2[11] - 1120210379;
            d = (d << 10 | d >>> 22) + a << 0;
            c += (a ^ (d | ~b)) + blocks2[2] + 718787259;
            c = (c << 15 | c >>> 17) + d << 0;
            b += (d ^ (c | ~a)) + blocks2[9] - 343485551;
            b = (b << 21 | b >>> 11) + c << 0;
            if (this.first) {
              this.h0 = a + 1732584193 << 0;
              this.h1 = b - 271733879 << 0;
              this.h2 = c - 1732584194 << 0;
              this.h3 = d + 271733878 << 0;
              this.first = false;
            } else {
              this.h0 = this.h0 + a << 0;
              this.h1 = this.h1 + b << 0;
              this.h2 = this.h2 + c << 0;
              this.h3 = this.h3 + d << 0;
            }
          };
          Md5.prototype.hex = function() {
            this.finalize();
            var h0 = this.h0, h1 = this.h1, h2 = this.h2, h3 = this.h3;
            return HEX_CHARS[h0 >>> 4 & 15] + HEX_CHARS[h0 & 15] + HEX_CHARS[h0 >>> 12 & 15] + HEX_CHARS[h0 >>> 8 & 15] + HEX_CHARS[h0 >>> 20 & 15] + HEX_CHARS[h0 >>> 16 & 15] + HEX_CHARS[h0 >>> 28 & 15] + HEX_CHARS[h0 >>> 24 & 15] + HEX_CHARS[h1 >>> 4 & 15] + HEX_CHARS[h1 & 15] + HEX_CHARS[h1 >>> 12 & 15] + HEX_CHARS[h1 >>> 8 & 15] + HEX_CHARS[h1 >>> 20 & 15] + HEX_CHARS[h1 >>> 16 & 15] + HEX_CHARS[h1 >>> 28 & 15] + HEX_CHARS[h1 >>> 24 & 15] + HEX_CHARS[h2 >>> 4 & 15] + HEX_CHARS[h2 & 15] + HEX_CHARS[h2 >>> 12 & 15] + HEX_CHARS[h2 >>> 8 & 15] + HEX_CHARS[h2 >>> 20 & 15] + HEX_CHARS[h2 >>> 16 & 15] + HEX_CHARS[h2 >>> 28 & 15] + HEX_CHARS[h2 >>> 24 & 15] + HEX_CHARS[h3 >>> 4 & 15] + HEX_CHARS[h3 & 15] + HEX_CHARS[h3 >>> 12 & 15] + HEX_CHARS[h3 >>> 8 & 15] + HEX_CHARS[h3 >>> 20 & 15] + HEX_CHARS[h3 >>> 16 & 15] + HEX_CHARS[h3 >>> 28 & 15] + HEX_CHARS[h3 >>> 24 & 15];
          };
          Md5.prototype.toString = Md5.prototype.hex;
          Md5.prototype.digest = function() {
            this.finalize();
            var h0 = this.h0, h1 = this.h1, h2 = this.h2, h3 = this.h3;
            return [
              h0 & 255,
              h0 >>> 8 & 255,
              h0 >>> 16 & 255,
              h0 >>> 24 & 255,
              h1 & 255,
              h1 >>> 8 & 255,
              h1 >>> 16 & 255,
              h1 >>> 24 & 255,
              h2 & 255,
              h2 >>> 8 & 255,
              h2 >>> 16 & 255,
              h2 >>> 24 & 255,
              h3 & 255,
              h3 >>> 8 & 255,
              h3 >>> 16 & 255,
              h3 >>> 24 & 255
            ];
          };
          Md5.prototype.array = Md5.prototype.digest;
          Md5.prototype.arrayBuffer = function() {
            this.finalize();
            var buffer2 = new ArrayBuffer(16);
            var blocks2 = new Uint32Array(buffer2);
            blocks2[0] = this.h0;
            blocks2[1] = this.h1;
            blocks2[2] = this.h2;
            blocks2[3] = this.h3;
            return buffer2;
          };
          {
            Md5.prototype.buffer = Md5.prototype.arrayBuffer;
          }
          {
            Md5.prototype.base64 = function() {
              var v1, v2, v3, base64Str = "", bytes = this.array();
              for (var i = 0; i < 15; ) {
                v1 = bytes[i++];
                v2 = bytes[i++];
                v3 = bytes[i++];
                base64Str += BASE64_ENCODE_CHAR[v1 >>> 2] + BASE64_ENCODE_CHAR[(v1 << 4 | v2 >>> 4) & 63] + BASE64_ENCODE_CHAR[(v2 << 2 | v3 >>> 6) & 63] + BASE64_ENCODE_CHAR[v3 & 63];
              }
              v1 = bytes[i];
              base64Str += BASE64_ENCODE_CHAR[v1 >>> 2] + BASE64_ENCODE_CHAR[v1 << 4 & 63] + "==";
              return base64Str;
            };
          }
          function HmacMd5(key, sharedMemory) {
            var i, result = formatMessage(key);
            key = result[0];
            if (result[1]) {
              var bytes = [], length = key.length, index = 0, code;
              for (i = 0; i < length; ++i) {
                code = key.charCodeAt(i);
                if (code < 128) {
                  bytes[index++] = code;
                } else if (code < 2048) {
                  bytes[index++] = 192 | code >>> 6;
                  bytes[index++] = 128 | code & 63;
                } else if (code < 55296 || code >= 57344) {
                  bytes[index++] = 224 | code >>> 12;
                  bytes[index++] = 128 | code >>> 6 & 63;
                  bytes[index++] = 128 | code & 63;
                } else {
                  code = 65536 + ((code & 1023) << 10 | key.charCodeAt(++i) & 1023);
                  bytes[index++] = 240 | code >>> 18;
                  bytes[index++] = 128 | code >>> 12 & 63;
                  bytes[index++] = 128 | code >>> 6 & 63;
                  bytes[index++] = 128 | code & 63;
                }
              }
              key = bytes;
            }
            if (key.length > 64) {
              key = new Md5(true).update(key).array();
            }
            var oKeyPad = [], iKeyPad = [];
            for (i = 0; i < 64; ++i) {
              var b = key[i] || 0;
              oKeyPad[i] = 92 ^ b;
              iKeyPad[i] = 54 ^ b;
            }
            Md5.call(this, sharedMemory);
            this.update(iKeyPad);
            this.oKeyPad = oKeyPad;
            this.inner = true;
            this.sharedMemory = sharedMemory;
          }
          {
            HmacMd5.prototype = new Md5();
            HmacMd5.prototype.finalize = function() {
              Md5.prototype.finalize.call(this);
              if (this.inner) {
                this.inner = false;
                var innerHash = this.array();
                Md5.call(this, this.sharedMemory);
                this.update(this.oKeyPad);
                this.update(innerHash);
                Md5.prototype.finalize.call(this);
              }
            };
          }
          var exports = createMethod();
          exports.md5 = exports;
          {
            exports.md5.hmac = createHmacMethod();
          }
          if (COMMON_JS) {
            module.exports = exports;
          } else {
            root.md5 = exports;
          }
        })();
      })(md5$1);
      md5Exports = md5$1.exports;
      md5 = /* @__PURE__ */ getDefaultExportFromCjs(md5Exports);
    }
  });

  // vendor/bafia/common/utils/md5.ts
  function md5salt(value, salt = "azxsw", iterations = 5) {
    let result = value;
    for (let i = 0; i < iterations; i++) result = md5(result + salt);
    return result;
  }
  var init_md52 = __esm({
    "vendor/bafia/common/utils/md5.ts"() {
      init_md5();
    }
  });

  // src/network.js
  function readPacket(text) {
    try {
      return decode(text);
    } catch (error) {
      if (!(error instanceof ProtocolError)) throw error;
      const raw = JSON.parse(text);
      const numeric = (n) => typeof n === "string" && /^\d+$/.test(n) ? Number(n) : n;
      if (raw?.[K.TYPE] === K.DASHBOARD) {
        const u = raw[K.DASHBOARD]?.[K.DASHBOARD_USER];
        if (typeof u?.[K.PLAYER_OBJECT_ID] !== "string") throw error;
        const user = { playerObjectId: u[K.PLAYER_OBJECT_ID] };
        if (typeof u[K.USERNAME] === "string") user.username = u[K.USERNAME];
        if (Number.isSafeInteger(numeric(u[K.LEVEL]))) user.level = numeric(u[K.LEVEL]);
        return { name: "dashboard", data: { dashboard: { user } } };
      }
      if (raw?.[K.TYPE] !== K.ROOMS || !Array.isArray(raw[K.ROOMS])) throw error;
      const rooms = [];
      for (const entry of raw[K.ROOMS]) {
        if (!entry || typeof entry[K.OBJECT_ID] !== "string") continue;
        const row = { ...entry };
        for (const field2 of [K.MIN_LEVEL, K.MIN_PLAYERS, K.MAX_PLAYERS, K.ROOM_MODEL_TYPE, K.DAYTIME])
          row[field2] = numeric(row[field2]);
        if (Array.isArray(row[K.SELECTED_ROLES])) row[K.SELECTED_ROLES] = row[K.SELECTED_ROLES].map(numeric);
        try {
          rooms.push(roomInfo.decode(row, "room"));
        } catch {
        }
      }
      if (!rooms.length && raw[K.ROOMS].length) throw error;
      return { name: "rooms", data: { rooms, skipped: raw[K.ROOMS].length - rooms.length } };
    }
  }
  function sendPasswordReset(email, language = "ru") {
    return new Promise((resolve) => {
      let settled = false;
      let ws;
      let timer;
      const done = (result) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (ws) {
          ws.onopen = ws.onclose = ws.onerror = ws.onmessage = null;
          ws.close();
        }
        resolve(result);
      };
      const tryHost = (index = 0) => {
        if (index >= SERVER_URLS.length) {
          return done({ ok: false, message: "Нет связи с серверами игры. Попробуй позже." });
        }
        try {
          ws = new WebSocket(SERVER_URLS[index]);
        } catch {
          return tryHost(index + 1);
        }
        timer = setTimeout(() => tryHost(index + 1), index > 0 ? 1e4 : 8e3);
        ws.onerror = ws.onclose = () => {
          clearTimeout(timer);
          if (!settled) tryHost(index + 1);
        };
        ws.onopen = () => {
          clearTimeout(timer);
          ws.onerror = null;
          ws.onclose = () => done({ ok: false, message: "Соединение закрыто до ответа сервера." });
          timer = setTimeout(() => done({ ok: false, message: "Сервер не ответил на запрос сброса." }), 12e3);
          ws.onmessage = (event2) => {
            let packet;
            try {
              packet = decode(event2.data);
            } catch {
              return;
            }
            if (packet.name === "passwordResetSent")
              done({ ok: true, message: "Письмо для сброса пароля отправлено на указанную почту." });
            else if (packet.name === "passwordResetNoUser")
              done({ ok: false, message: "Аккаунт с такой почтой не найден." });
            else if (packet.name === "passwordResetTooOften")
              done({
                ok: false,
                message: `Слишком частые запросы. Повтори через ${packet.data.seconds ?? 60} с.`
              });
          };
          try {
            ws.send(encode("resetPassword", { email, language }));
          } catch {
            done({ ok: false, message: "Не удалось отправить запрос." });
          }
        };
      };
      tryHost(0);
    });
  }
  function deviceId() {
    const fresh = Array.from(
      crypto.getRandomValues(new Uint8Array(8)),
      (n) => n.toString(16).padStart(2, "0")
    ).join("");
    try {
      let id = localStorage.getItem("noir.device");
      if (!id) localStorage.setItem("noir.device", id = fresh);
      return id;
    } catch {
      return fresh;
    }
  }
  var roomPassword, loginCredentials, _socket, _session, _timeout, _retry, _forgetTimer, _phase, _roomRequests, _gotProfile, _badFrames, _unknownFrames, _receivedAt, _roomEvents, _Client_instances, forgetRetry_fn, connect_fn, Client;
  var init_network = __esm({
    "src/network.js"() {
      init_protocol();
      init_constants();
      init_md52();
      init_rooms();
      roomPassword = (value) => value ? md5salt(value) : "";
      loginCredentials = (identifier, password) => ({
        // The protocol uses the field named email for either login or email.
        email: identifier,
        password: md5salt(password)
      });
      Client = class {
        constructor(receive, failed) {
          __privateAdd(this, _Client_instances);
          __privateAdd(this, _socket);
          __privateAdd(this, _session);
          __privateAdd(this, _timeout);
          __privateAdd(this, _retry);
          __privateAdd(this, _forgetTimer);
          __privateAdd(this, _phase);
          __privateAdd(this, _roomRequests, 0);
          __privateAdd(this, _gotProfile, false);
          __privateAdd(this, _badFrames, 0);
          __privateAdd(this, _unknownFrames, 0);
          __privateAdd(this, _receivedAt, 0);
          __privateAdd(this, _roomEvents, 0);
          this.receive = receive;
          this.failed = failed;
        }
        get silentFor() {
          return Date.now() - __privateGet(this, _receivedAt);
        }
        close() {
          clearTimeout(__privateGet(this, _timeout));
          __privateMethod(this, _Client_instances, forgetRetry_fn).call(this);
          __privateSet(this, _session, void 0);
          const ws = __privateGet(this, _socket);
          __privateSet(this, _socket, void 0);
          if (ws) {
            ws.onopen = ws.onclose = ws.onerror = ws.onmessage = null;
            ws.close();
          }
        }
        fail(reason) {
          this.close();
          this.failed(reason);
        }
        login({ email, password }, onProgress, retryOnce = false) {
          this.close();
          const auth = {
            email,
            password,
            source: "browser",
            captcha: "",
            deviceId: deviceId()
          };
          __privateMethod(this, _Client_instances, connect_fn).call(this, auth, onProgress, retryOnce);
        }
        send(name, input = {}) {
          if (__privateGet(this, _socket)?.readyState !== WebSocket.OPEN || !__privateGet(this, _session)) return false;
          const next = {
            addClientToRoomsList: "загрузка комнат",
            addClientToFriendsList: "друзья",
            addClientToChat: "общий чат",
            enterRoom: "вход в комнату",
            createRoom: "создание комнаты",
            createPlayer: "комната"
          }[name];
          if (next) {
            __privateSet(this, _phase, next);
            if (name !== "addClientToRoomsList") __privateMethod(this, _Client_instances, forgetRetry_fn).call(this);
          }
          if (name === "addClientToRoomsList") __privateWrapper(this, _roomRequests)._++;
          __privateGet(this, _socket).send(encode(name, input, __privateGet(this, _session)));
          return true;
        }
      };
      _socket = new WeakMap();
      _session = new WeakMap();
      _timeout = new WeakMap();
      _retry = new WeakMap();
      _forgetTimer = new WeakMap();
      _phase = new WeakMap();
      _roomRequests = new WeakMap();
      _gotProfile = new WeakMap();
      _badFrames = new WeakMap();
      _unknownFrames = new WeakMap();
      _receivedAt = new WeakMap();
      _roomEvents = new WeakMap();
      _Client_instances = new WeakSet();
      forgetRetry_fn = function() {
        clearTimeout(__privateGet(this, _forgetTimer));
        __privateSet(this, _retry, void 0);
      };
      connect_fn = function(auth, onProgress, retryOnce, deadline, index = 0) {
        const url = SERVER_URLS[index];
        const backup = index > 0;
        const host = new URL(url).host;
        const timeoutMessage = "Время повторного подключения истекло. Войди снова.";
        const remaining = deadline ? deadline - Date.now() : Infinity;
        if (remaining <= 0) return this.fail(timeoutMessage);
        if (navigator.onLine === false) return this.fail("Нет подключения к интернету. Проверь сеть.");
        onProgress(host, false, backup);
        let ws;
        const unavailable = () => {
          if (ws && __privateGet(this, _socket) !== ws) return;
          this.close();
          if (index + 1 < SERVER_URLS.length)
            return __privateMethod(this, _Client_instances, connect_fn).call(this, auth, onProgress, retryOnce, deadline, index + 1);
          this.fail(
            "Нет связи ни с одним из трёх адресов игры на порту 7091. Запрос входа не отправлен. Попробуй другую сеть или повтори позже."
          );
        };
        try {
          ws = new WebSocket(url);
        } catch {
          return unavailable();
        }
        __privateSet(this, _socket, ws);
        __privateSet(this, _timeout, setTimeout(unavailable, Math.min(remaining, backup ? 6e3 : 6e3)));
        ws.onclose = ws.onerror = unavailable;
        ws.onopen = () => {
          if (__privateGet(this, _socket) !== ws) return;
          if (deadline && Date.now() >= deadline) return this.fail(timeoutMessage);
          clearTimeout(__privateGet(this, _timeout));
          ws.onerror = null;
          __privateSet(this, _phase, "вход");
          __privateSet(this, _roomRequests, __privateSet(this, _badFrames, __privateSet(this, _unknownFrames, __privateSet(this, _roomEvents, 0))));
          __privateSet(this, _gotProfile, false);
          __privateSet(this, _receivedAt, Date.now());
          const started = Date.now();
          ws.onclose = (event2) => {
            if (__privateGet(this, _socket) !== ws) return;
            const code = event2?.code ?? 1006;
            const diagnostic = host + " · " + __privateGet(this, _phase) + " · код " + code + " · " + Math.round((Date.now() - started) / 1e3) + " с" + (__privateGet(this, _phase) === "загрузка комнат" ? ` · профиль ${__privateGet(this, _gotProfile) ? "получен" : "не получен"} · запросов ${__privateGet(this, _roomRequests)} · событий ${__privateGet(this, _roomEvents)} · ошибок чтения ${__privateGet(this, _badFrames)} · неизвестных ответов ${__privateGet(this, _unknownFrames)}` : "");
            const closedWhileWaiting = code === 1e3 && !event2?.reason && __privateGet(this, _phase) === "загрузка комнат" && __privateGet(this, _roomRequests) >= 3 && !__privateGet(this, _badFrames) && !__privateGet(this, _unknownFrames);
            const retry = __privateGet(this, _retry);
            if (__privateGet(this, _session) && retry && retry.until > Date.now() && (closedWhileWaiting || [1006, 1011, 1012, 1013].includes(code)) && navigator.onLine !== false) {
              this.close();
              this.receive("recovering", { diagnostic });
              __privateSet(this, _timeout, setTimeout(() => __privateMethod(this, _Client_instances, connect_fn).call(this, retry.auth, onProgress, false, retry.until), 1500));
              return;
            }
            const prefix = __privateGet(this, _session) ? "Вход подтверждён. Связь прервалась." : "Соединение закрыто до подтверждения входа.";
            this.fail(
              prefix + " " + diagnostic + ". " + (navigator.onLine === false ? "Проверь интернет." : "Войди снова.")
            );
          };
          ws.onmessage = (event2) => {
            __privateSet(this, _receivedAt, Date.now());
            let packet;
            try {
              packet = readPacket(event2.data);
            } catch (error) {
              if (__privateGet(this, _session)) __privateWrapper(this, _badFrames)._++;
              if (__privateGet(this, _session) && error instanceof ProtocolError && error.message.startsWith("rooms.")) {
                this.receive("roomsInvalid", {});
              }
              return;
            }
            const { name, data } = packet;
            if (name === "signedIn") {
              clearTimeout(__privateGet(this, _timeout));
              const { token, userObjectId, username } = data.user;
              if (__privateGet(this, _session)) return;
              __privateSet(this, _session, { token, userObjectId });
              __privateSet(this, _phase, "загрузка профиля");
              this.receive(name, { username, userObjectId });
            } else if (name === "signInError") {
              const errors = {
                "-3": "Неверный пароль.",
                "-6": "Сервер не принял логин. Попробуй почту от аккаунта.",
                "-8": "Укажи логин и пароль.",
                "-1": "Аккаунт не найден. Если указан ник, попробуй почту от аккаунта Mafia Online.",
                "-7": "Повтори позже.",
                "-9": "Сервис требует капчу. Войди через официальное приложение."
              };
              this.fail(errors[data.error] || "Сервер отклонил вход. Код " + data.error);
            } else if (["userBlocked", "userInactiveBlocked", "emailNotVerified"].includes(name)) {
              this.fail(
                name === "emailNotVerified" ? "Сначала подтверди почту." : "Доступ к аккаунту ограничен сервером."
              );
            } else if (__privateGet(this, _session)) {
              if (name === "dashboard") __privateSet(this, _gotProfile, true);
              if (name === "unknown") __privateWrapper(this, _unknownFrames)._++;
              if (["roomAdded", "roomRemoved", "roomPlayersChanged", "roomStatusChanged"].includes(name))
                __privateWrapper(this, _roomEvents)._++;
              if (name === "rooms") {
                __privateMethod(this, _Client_instances, forgetRetry_fn).call(this);
                __privateSet(this, _phase, "лобби");
              }
              if (name === "unknown" && packet.type === K.SIGN_OUT_USER) {
                this.fail("Сервер завершил сеанс. Войди снова.");
                return;
              }
              this.receive(name, data);
            }
          };
          __privateSet(this, _timeout, setTimeout(
            () => this.fail(host + " принял соединение, но не подтвердил вход за 15 секунд. Попробуй снова позже."),
            15e3
          ));
          if (retryOnce) {
            const lifetime = 6e4;
            __privateSet(this, _retry, { auth: { ...auth }, until: Date.now() + lifetime });
            __privateSet(this, _forgetTimer, setTimeout(() => __privateMethod(this, _Client_instances, forgetRetry_fn).call(this), lifetime));
          }
          try {
            ws.send(encode("signInWithPassword", auth));
          } catch {
            return this.fail("Не удалось передать запрос входа. Проверь подключение.");
          } finally {
            auth.password = auth.email = "";
          }
          onProgress(host, true, backup);
          ws.onopen = null;
        };
      };
    }
  });

  // src/accounts.js
  function openDatabase() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open("noir.accounts", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("accounts", { keyPath: "id" });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  async function transaction(mode, action) {
    const db = await openDatabase();
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction("accounts", mode);
        tx.onabort = () => reject(tx.error);
        const request = action(tx.objectStore("accounts"));
        tx.oncomplete = () => resolve(request.result);
      });
    } finally {
      db.close();
    }
  }
  async function listAccounts() {
    if (!crypto.subtle) throw new Error("Web Crypto unavailable");
    const rows = await transaction("readonly", (store) => store.getAll());
    return rows.sort((a, b) => b.used - a.used).map(({ id, name, photo }) => ({ id, name, photo }));
  }
  async function saveAccount(id, name, credentials) {
    const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, [
      "encrypt",
      "decrypt"
    ]);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = await crypto.subtle.encrypt(params(id, iv), key, encode2(JSON.stringify(credentials)));
    await transaction("readwrite", (store) => store.put({ id, name, used: Date.now(), key, iv, data }));
    return id;
  }
  async function readAccount(id) {
    const { key, iv, data } = await transaction("readonly", (store) => store.get(id));
    const bytes = await crypto.subtle.decrypt(params(id, iv), key, data);
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  async function updateProfile(id, name, photo) {
    await transaction("readwrite", (store) => {
      const request = store.get(id);
      request.onsuccess = () => {
        if (request.result) store.put({ ...request.result, name, photo, used: Date.now() });
      };
      return request;
    });
  }
  function forgetAccount(id) {
    return transaction("readwrite", (store) => store.delete(id));
  }
  var encode2, params;
  var init_accounts = __esm({
    "src/accounts.js"() {
      encode2 = (text) => new TextEncoder().encode(text);
      params = (id, iv) => ({ name: "AES-GCM", iv, additionalData: encode2(id) });
    }
  });

  // src/bafia.js
  function formatDuration(seconds) {
    const s = Number(seconds);
    if (!Number.isFinite(s) || s <= 0) return "—";
    if (s >= 86400) {
      const d = Math.floor(s / 86400);
      const h = Math.floor(s % 86400 / 3600);
      return h ? `${d} д ${h} ч` : `${d} д`;
    }
    if (s >= 3600) {
      const h = Math.floor(s / 3600);
      const m = Math.floor(s % 3600 / 60);
      return m ? `${h} ч ${m} мин` : `${h} ч`;
    }
    if (s >= 60) return `${Math.floor(s / 60)} мин`;
    return `${Math.floor(s)} с`;
  }
  function formatCoin(amount, coinType = 0) {
    const n = Number(amount ?? 0).toLocaleString("ru");
    return coinType === 1 ? `${n} зол.` : `${n} сер.`;
  }
  function itemTitle(type, fallback = "Предмет") {
    return ITEM_TYPES[type] || `${fallback}${type != null ? " #" + type : ""}`;
  }
  function decorationTitle(type) {
    return DECORATION_TYPES[type] || `Украшение${type != null ? " #" + type : ""}`;
  }
  function safeExternalUrl(value) {
    if (typeof value !== "string" || !value.trim()) return "";
    try {
      const url = new URL(value.trim());
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
    } catch {
      return "";
    }
  }
  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(reader.error);
      reader.onload = () => {
        const result = String(reader.result || "");
        const comma = result.indexOf(",");
        resolve(comma >= 0 ? result.slice(comma + 1) : result);
      };
      reader.readAsDataURL(file);
    });
  }
  function ratingValueLabel(type, value) {
    const n = Number(value ?? 0).toLocaleString("ru");
    if (type === "experience") return `${n} XP`;
    if (type === "silverCoins") return `${n} сер.`;
    if (type === "matchMakingScore") return `${n} куб.`;
    return n;
  }
  function formatParams(params2) {
    if (!params2 || typeof params2 !== "object") return "";
    const entries = Object.entries(params2);
    if (!entries.length) return "";
    return entries.map(([k, v]) => typeof v === "object" ? `${k}: ${Object.values(v).join("/")}` : `${k}: ${v}`).join(" · ");
  }
  var ROLES, ROLE_META, EXTRA_ROLE_IDS, SERVER_LANGUAGES, RATING_TYPES, RATING_MODES, ITEM_TYPES, DECORATION_TYPES;
  var init_bafia = __esm({
    "src/bafia.js"() {
      ROLES = [
        "",
        "Мирный житель",
        "Доктор",
        "Шериф",
        "Мафия",
        "Любовница",
        "Террорист",
        "Журналист",
        "Телохранитель",
        "Бармен",
        "Шпион",
        "Информатор"
      ];
      ROLE_META = {
        1: { short: "Мирный", effect: "Мирный", color: "#94a3b8" },
        2: { short: "Доктор", effect: "Вылечен", color: "#57daa2" },
        3: { short: "Шериф", effect: "Проверен", color: "#6ea8fe" },
        4: { short: "Мафия", effect: "Удар мафии", color: "#f5424b" },
        5: { short: "Любовница", effect: "Визит", color: "#f472b6" },
        6: { short: "Террорист", effect: "Бомба", color: "#fb923c" },
        7: { short: "Журналист", effect: "Репортаж", color: "#38bdf8" },
        8: { short: "Охранник", effect: "Защита", color: "#34d399" },
        9: { short: "Бармен", effect: "Бокал", color: "#c084fc" },
        10: { short: "Шпион", effect: "Слежка", color: "#a3e635" },
        11: { short: "Информатор", effect: "Наводка", color: "#f3c669" }
      };
      EXTRA_ROLE_IDS = [2, 5, 6, 7, 8, 9, 10, 11];
      SERVER_LANGUAGES = [
        ["RUS", "Русский"],
        ["ENG", "English"],
        ["UKR", "Українська"],
        ["KAZ", "Қазақша"],
        ["BEL", "Беларуская"],
        ["DEU", "Deutsch"],
        ["FRA", "Français"],
        ["SPA", "Español"],
        ["ITA", "Italiano"],
        ["POR", "Português"],
        ["TUR", "Türkçe"]
      ];
      RATING_TYPES = [
        ["experience", "Опыт"],
        ["wins", "Победы"],
        ["games", "Игры"],
        ["silverCoins", "Серебро"],
        ["matchMakingScore", "Кубки"]
      ];
      RATING_MODES = [
        ["today", "Сегодня"],
        ["yesterday", "Вчера"],
        ["all_time", "Всё время"]
      ];
      ITEM_TYPES = {
        0: "VIP-аккаунт",
        1: "Бустер опыта",
        2: "Бустер серебра",
        3: "Смена ника"
      };
      DECORATION_TYPES = {
        0: "Рамка аватара",
        1: "Цвет ника",
        2: "Эффект ника",
        3: "Фон профиля",
        4: "Эффект профиля",
        5: "Значок",
        6: "Пузырь чата"
      };
    }
  });

  // node_modules/lucide/dist/esm/icons/arrow-down.mjs
  var ArrowDown;
  var init_arrow_down = __esm({
    "node_modules/lucide/dist/esm/icons/arrow-down.mjs"() {
      ArrowDown = [
        ["path", { d: "M12 5v14" }],
        ["path", { d: "m19 12-7 7-7-7" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/arrow-left.mjs
  var ArrowLeft;
  var init_arrow_left = __esm({
    "node_modules/lucide/dist/esm/icons/arrow-left.mjs"() {
      ArrowLeft = [
        ["path", { d: "m12 19-7-7 7-7" }],
        ["path", { d: "M19 12H5" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/backpack.mjs
  var Backpack;
  var init_backpack2 = __esm({
    "node_modules/lucide/dist/esm/icons/backpack.mjs"() {
      Backpack = [
        ["path", { d: "M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" }],
        ["path", { d: "M8 10h8" }],
        ["path", { d: "M8 18h8" }],
        ["path", { d: "M8 22v-6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6" }],
        ["path", { d: "M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/ban.mjs
  var Ban;
  var init_ban = __esm({
    "node_modules/lucide/dist/esm/icons/ban.mjs"() {
      Ban = [
        ["circle", { cx: "12", cy: "12", r: "10" }],
        ["path", { d: "M4.929 4.929 19.07 19.071" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/bomb.mjs
  var Bomb;
  var init_bomb = __esm({
    "node_modules/lucide/dist/esm/icons/bomb.mjs"() {
      Bomb = [
        ["circle", { cx: "11", cy: "13", r: "9" }],
        [
          "path",
          { d: "M14.35 4.65 16.3 2.7a2.41 2.41 0 0 1 3.4 0l1.6 1.6a2.4 2.4 0 0 1 0 3.4l-1.95 1.95" }
        ],
        ["path", { d: "m22 2-1.5 1.5" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/castle.mjs
  var Castle;
  var init_castle = __esm({
    "node_modules/lucide/dist/esm/icons/castle.mjs"() {
      Castle = [
        ["path", { d: "M10 5V3" }],
        ["path", { d: "M14 5V3" }],
        ["path", { d: "M15 21v-3a3 3 0 0 0-6 0v3" }],
        ["path", { d: "M18 3v8" }],
        ["path", { d: "M18 5H6" }],
        ["path", { d: "M22 11H2" }],
        ["path", { d: "M22 9v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9" }],
        ["path", { d: "M6 3v8" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/check-check.mjs
  var CheckCheck;
  var init_check_check = __esm({
    "node_modules/lucide/dist/esm/icons/check-check.mjs"() {
      CheckCheck = [
        ["path", { d: "M18 6 7 17l-5-5" }],
        ["path", { d: "m22 10-7.5 7.5L13 16" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/check.mjs
  var Check;
  var init_check = __esm({
    "node_modules/lucide/dist/esm/icons/check.mjs"() {
      Check = [["path", { d: "M20 6 9 17l-5-5" }]];
    }
  });

  // node_modules/lucide/dist/esm/icons/chevron-down.mjs
  var ChevronDown;
  var init_chevron_down = __esm({
    "node_modules/lucide/dist/esm/icons/chevron-down.mjs"() {
      ChevronDown = [["path", { d: "m6 9 6 6 6-6" }]];
    }
  });

  // node_modules/lucide/dist/esm/icons/chevron-right.mjs
  var ChevronRight;
  var init_chevron_right = __esm({
    "node_modules/lucide/dist/esm/icons/chevron-right.mjs"() {
      ChevronRight = [["path", { d: "m9 18 6-6-6-6" }]];
    }
  });

  // node_modules/lucide/dist/esm/icons/coins.mjs
  var Coins;
  var init_coins = __esm({
    "node_modules/lucide/dist/esm/icons/coins.mjs"() {
      Coins = [
        ["path", { d: "M13.744 17.736a6 6 0 1 1-7.48-7.48" }],
        ["path", { d: "M15 6h1v4" }],
        ["path", { d: "m6.134 14.768.866-.5 2 3.464" }],
        ["circle", { cx: "16", cy: "8", r: "6" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/crosshair.mjs
  var Crosshair;
  var init_crosshair = __esm({
    "node_modules/lucide/dist/esm/icons/crosshair.mjs"() {
      Crosshair = [
        ["circle", { cx: "12", cy: "12", r: "10" }],
        ["line", { x1: "22", x2: "18", y1: "12", y2: "12" }],
        ["line", { x1: "6", x2: "2", y1: "12", y2: "12" }],
        ["line", { x1: "12", x2: "12", y1: "6", y2: "2" }],
        ["line", { x1: "12", x2: "12", y1: "22", y2: "18" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/crown.mjs
  var Crown;
  var init_crown = __esm({
    "node_modules/lucide/dist/esm/icons/crown.mjs"() {
      Crown = [
        [
          "path",
          {
            d: "M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"
          }
        ],
        ["path", { d: "M5 21h14" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/drama.mjs
  var Drama;
  var init_drama = __esm({
    "node_modules/lucide/dist/esm/icons/drama.mjs"() {
      Drama = [
        ["path", { d: "M10 11h.01" }],
        ["path", { d: "M14 6h.01" }],
        ["path", { d: "M18 6h.01" }],
        ["path", { d: "M6.5 13.1h.01" }],
        ["path", { d: "M22 5c0 9-4 12-6 12s-6-3-6-12q0-3 6-3c6 0 6 1 6 3" }],
        ["path", { d: "M17.4 9.9c-.8.8-2 .8-2.8 0" }],
        [
          "path",
          {
            d: "M10.1 7.1C9 7.2 7.7 7.7 6 8.6c-3.5 2-4.7 3.9-3.7 5.6 4.5 7.8 9.5 8.4 11.2 7.4.9-.5 1.9-2.1 1.9-4.7"
          }
        ],
        ["path", { d: "M9.1 16.5c.3-1.1 1.4-1.7 2.4-1.4" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/eye.mjs
  var Eye;
  var init_eye = __esm({
    "node_modules/lucide/dist/esm/icons/eye.mjs"() {
      Eye = [
        [
          "path",
          {
            d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"
          }
        ],
        ["circle", { cx: "12", cy: "12", r: "3" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/face-slightly-smiling.mjs
  var FaceSlightlySmiling;
  var init_face_slightly_smiling = __esm({
    "node_modules/lucide/dist/esm/icons/face-slightly-smiling.mjs"() {
      FaceSlightlySmiling = [
        ["path", { d: "M15 10V9" }],
        ["path", { d: "M16.472 15a6 6 0 0 1-8.943 0" }],
        ["path", { d: "M9 10V9" }],
        ["circle", { cx: "12", cy: "12", r: "10" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/flag.mjs
  var Flag;
  var init_flag = __esm({
    "node_modules/lucide/dist/esm/icons/flag.mjs"() {
      Flag = [
        [
          "path",
          {
            d: "M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528"
          }
        ]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/flame.mjs
  var Flame;
  var init_flame = __esm({
    "node_modules/lucide/dist/esm/icons/flame.mjs"() {
      Flame = [
        [
          "path",
          {
            d: "M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4"
          }
        ]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/fullscreen.mjs
  var Fullscreen;
  var init_fullscreen = __esm({
    "node_modules/lucide/dist/esm/icons/fullscreen.mjs"() {
      Fullscreen = [
        ["path", { d: "M3 7V5a2 2 0 0 1 2-2h2" }],
        ["path", { d: "M17 3h2a2 2 0 0 1 2 2v2" }],
        ["path", { d: "M21 17v2a2 2 0 0 1-2 2h-2" }],
        ["path", { d: "M7 21H5a2 2 0 0 1-2-2v-2" }],
        ["rect", { width: "10", height: "8", x: "7", y: "8", rx: "1" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/gem.mjs
  var Gem;
  var init_gem = __esm({
    "node_modules/lucide/dist/esm/icons/gem.mjs"() {
      Gem = [
        ["path", { d: "M10.5 3 8 9l4 13 4-13-2.5-6" }],
        [
          "path",
          {
            d: "M17 3a2 2 0 0 1 1.6.8l3 4a2 2 0 0 1 .013 2.382l-7.99 10.986a2 2 0 0 1-3.247 0l-7.99-10.986A2 2 0 0 1 2.4 7.8l2.998-3.997A2 2 0 0 1 7 3z"
          }
        ],
        ["path", { d: "M2 9h20" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/ghost.mjs
  var Ghost;
  var init_ghost = __esm({
    "node_modules/lucide/dist/esm/icons/ghost.mjs"() {
      Ghost = [
        ["path", { d: "M15 10v1" }],
        [
          "path",
          {
            d: "M7.528 20.472a1.6 1.6 0 0 1 2.277 0l1.057 1.056a1.6 1.6 0 0 0 2.276 0l1.057-1.056a1.6 1.6 0 0 1 2.277 0l1.114 1.114a1.4 1.4 0 0 0 2.414-1V10a8 8 0 0 0-16 0v10.586a1.4 1.4 0 0 0 2.414 1z"
          }
        ],
        ["path", { d: "M9 10v1" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/heart-pulse.mjs
  var HeartPulse;
  var init_heart_pulse = __esm({
    "node_modules/lucide/dist/esm/icons/heart-pulse.mjs"() {
      HeartPulse = [
        [
          "path",
          {
            d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"
          }
        ],
        ["path", { d: "M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/heart.mjs
  var Heart;
  var init_heart = __esm({
    "node_modules/lucide/dist/esm/icons/heart.mjs"() {
      Heart = [
        [
          "path",
          {
            d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"
          }
        ]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/layout-grid.mjs
  var LayoutGrid;
  var init_layout_grid = __esm({
    "node_modules/lucide/dist/esm/icons/layout-grid.mjs"() {
      LayoutGrid = [
        ["rect", { width: "7", height: "7", x: "3", y: "3", rx: "1" }],
        ["rect", { width: "7", height: "7", x: "14", y: "3", rx: "1" }],
        ["rect", { width: "7", height: "7", x: "14", y: "14", rx: "1" }],
        ["rect", { width: "7", height: "7", x: "3", y: "14", rx: "1" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/lock-keyhole.mjs
  var LockKeyhole;
  var init_lock_keyhole = __esm({
    "node_modules/lucide/dist/esm/icons/lock-keyhole.mjs"() {
      LockKeyhole = [
        ["circle", { cx: "12", cy: "16", r: "1" }],
        ["rect", { x: "3", y: "10", width: "18", height: "12", rx: "2" }],
        ["path", { d: "M7 10V7a5 5 0 0 1 10 0v3" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/log-out.mjs
  var LogOut;
  var init_log_out = __esm({
    "node_modules/lucide/dist/esm/icons/log-out.mjs"() {
      LogOut = [
        ["path", { d: "m16 17 5-5-5-5" }],
        ["path", { d: "M21 12H9" }],
        ["path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/mail.mjs
  var Mail;
  var init_mail = __esm({
    "node_modules/lucide/dist/esm/icons/mail.mjs"() {
      Mail = [
        ["path", { d: "m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" }],
        ["rect", { x: "2", y: "4", width: "20", height: "16", rx: "2" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/maximize-2.mjs
  var Maximize2;
  var init_maximize_2 = __esm({
    "node_modules/lucide/dist/esm/icons/maximize-2.mjs"() {
      Maximize2 = [
        ["path", { d: "M15 3h6v6" }],
        ["path", { d: "m21 3-7 7" }],
        ["path", { d: "m3 21 7-7" }],
        ["path", { d: "M9 21H3v-6" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/megaphone.mjs
  var Megaphone;
  var init_megaphone = __esm({
    "node_modules/lucide/dist/esm/icons/megaphone.mjs"() {
      Megaphone = [
        [
          "path",
          {
            d: "M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"
          }
        ],
        ["path", { d: "M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14" }],
        ["path", { d: "M8 6v8" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/message-square.mjs
  var MessageSquare;
  var init_message_square = __esm({
    "node_modules/lucide/dist/esm/icons/message-square.mjs"() {
      MessageSquare = [
        [
          "path",
          {
            d: "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"
          }
        ]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/minimize-2.mjs
  var Minimize2;
  var init_minimize_2 = __esm({
    "node_modules/lucide/dist/esm/icons/minimize-2.mjs"() {
      Minimize2 = [
        ["path", { d: "m14 10 7-7" }],
        ["path", { d: "M20 10h-6V4" }],
        ["path", { d: "m3 21 7-7" }],
        ["path", { d: "M4 14h6v6" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/moon.mjs
  var Moon;
  var init_moon = __esm({
    "node_modules/lucide/dist/esm/icons/moon.mjs"() {
      Moon = [
        [
          "path",
          {
            d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"
          }
        ]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/newspaper.mjs
  var Newspaper;
  var init_newspaper = __esm({
    "node_modules/lucide/dist/esm/icons/newspaper.mjs"() {
      Newspaper = [
        ["path", { d: "M15 18h-5" }],
        ["path", { d: "M18 14h-8" }],
        [
          "path",
          {
            d: "M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9a2 2 0 0 1 2-2h2"
          }
        ],
        ["rect", { width: "8", height: "4", x: "10", y: "6", rx: "1" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/play.mjs
  var Play;
  var init_play = __esm({
    "node_modules/lucide/dist/esm/icons/play.mjs"() {
      Play = [
        [
          "path",
          { d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" }
        ]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/plus.mjs
  var Plus;
  var init_plus = __esm({
    "node_modules/lucide/dist/esm/icons/plus.mjs"() {
      Plus = [
        ["path", { d: "M5 12h14" }],
        ["path", { d: "M12 5v14" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/rotate-ccw-clock.mjs
  var RotateCcwClock;
  var init_rotate_ccw_clock = __esm({
    "node_modules/lucide/dist/esm/icons/rotate-ccw-clock.mjs"() {
      RotateCcwClock = [
        ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" }],
        ["path", { d: "M3 3v5h5" }],
        ["path", { d: "M12 7v5l4 2" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/search.mjs
  var Search;
  var init_search = __esm({
    "node_modules/lucide/dist/esm/icons/search.mjs"() {
      Search = [
        ["path", { d: "m21 21-4.34-4.34" }],
        ["circle", { cx: "11", cy: "11", r: "8" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/send.mjs
  var Send;
  var init_send = __esm({
    "node_modules/lucide/dist/esm/icons/send.mjs"() {
      Send = [
        [
          "path",
          {
            d: "M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z"
          }
        ],
        ["path", { d: "M20.7 3.3 9.34 14.66" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/settings.mjs
  var Settings;
  var init_settings = __esm({
    "node_modules/lucide/dist/esm/icons/settings.mjs"() {
      Settings = [
        [
          "path",
          {
            d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"
          }
        ],
        ["circle", { cx: "12", cy: "12", r: "3" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/shield-check.mjs
  var ShieldCheck;
  var init_shield_check = __esm({
    "node_modules/lucide/dist/esm/icons/shield-check.mjs"() {
      ShieldCheck = [
        [
          "path",
          {
            d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"
          }
        ],
        ["path", { d: "m9 12 2 2 4-4" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/shield.mjs
  var Shield;
  var init_shield = __esm({
    "node_modules/lucide/dist/esm/icons/shield.mjs"() {
      Shield = [
        [
          "path",
          {
            d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"
          }
        ]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/shopping-bag.mjs
  var ShoppingBag;
  var init_shopping_bag = __esm({
    "node_modules/lucide/dist/esm/icons/shopping-bag.mjs"() {
      ShoppingBag = [
        ["path", { d: "M16 10a4 4 0 0 1-8 0" }],
        ["path", { d: "M3.103 6.034h17.794" }],
        [
          "path",
          {
            d: "M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z"
          }
        ]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/shrink.mjs
  var Shrink;
  var init_shrink = __esm({
    "node_modules/lucide/dist/esm/icons/shrink.mjs"() {
      Shrink = [
        ["path", { d: "m15 15 6 6m-6-6v4.8m0-4.8h4.8" }],
        ["path", { d: "M9 19.8V15m0 0H4.2M9 15l-6 6" }],
        ["path", { d: "M15 4.2V9m0 0h4.8M15 9l6-6" }],
        ["path", { d: "M9 4.2V9m0 0H4.2M9 9 3 3" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/skull.mjs
  var Skull;
  var init_skull = __esm({
    "node_modules/lucide/dist/esm/icons/skull.mjs"() {
      Skull = [
        ["path", { d: "m12.5 17-.5-1-.5 1z" }],
        [
          "path",
          {
            d: "M15 22a1 1 0 0 0 1-1v-1a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20v1a1 1 0 0 0 1 1z"
          }
        ],
        ["circle", { cx: "15", cy: "12", r: "1" }],
        ["circle", { cx: "9", cy: "12", r: "1" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/sliders-horizontal.mjs
  var SlidersHorizontal;
  var init_sliders_horizontal = __esm({
    "node_modules/lucide/dist/esm/icons/sliders-horizontal.mjs"() {
      SlidersHorizontal = [
        ["path", { d: "M10 5H3" }],
        ["path", { d: "M12 19H3" }],
        ["path", { d: "M14 3v4" }],
        ["path", { d: "M16 17v4" }],
        ["path", { d: "M21 12h-9" }],
        ["path", { d: "M21 19h-5" }],
        ["path", { d: "M21 5h-7" }],
        ["path", { d: "M8 10v4" }],
        ["path", { d: "M8 12H3" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/spade.mjs
  var Spade;
  var init_spade = __esm({
    "node_modules/lucide/dist/esm/icons/spade.mjs"() {
      Spade = [
        ["path", { d: "M12 18v4" }],
        [
          "path",
          {
            d: "M2 14.499a5.5 5.5 0 0 0 9.591 3.675.6.6 0 0 1 .818.001A5.5 5.5 0 0 0 22 14.5c0-2.29-1.5-4-3-5.5l-5.492-5.312a2 2 0 0 0-3-.02L5 8.999c-1.5 1.5-3 3.2-3 5.5"
          }
        ]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/star.mjs
  var Star;
  var init_star = __esm({
    "node_modules/lucide/dist/esm/icons/star.mjs"() {
      Star = [
        [
          "path",
          {
            d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z"
          }
        ]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/sun.mjs
  var Sun;
  var init_sun = __esm({
    "node_modules/lucide/dist/esm/icons/sun.mjs"() {
      Sun = [
        ["circle", { cx: "12", cy: "12", r: "4" }],
        ["path", { d: "M12 2v2" }],
        ["path", { d: "M12 20v2" }],
        ["path", { d: "m4.93 4.93 1.41 1.41" }],
        ["path", { d: "m17.66 17.66 1.41 1.41" }],
        ["path", { d: "M2 12h2" }],
        ["path", { d: "M20 12h2" }],
        ["path", { d: "m6.34 17.66-1.41 1.41" }],
        ["path", { d: "m19.07 4.93-1.41 1.41" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/swords.mjs
  var Swords;
  var init_swords = __esm({
    "node_modules/lucide/dist/esm/icons/swords.mjs"() {
      Swords = [
        ["path", { d: "m13 19 6-6" }],
        ["path", { d: "M14.5 17.5 3.586 6.586A2 2 0 0 1 3 5.172V3h2.172a2 2 0 0 1 1.414.586L17.5 14.5" }],
        [
          "path",
          {
            d: "m14.828 6.172 2.586-2.586A2 2 0 0 1 18.828 3H21v2.172a2 2 0 0 1-.586 1.414l-2.586 2.586"
          }
        ],
        ["path", { d: "m16 16 4 4" }],
        ["path", { d: "m19 21 2-2" }],
        ["path", { d: "m5 14 4 4" }],
        ["path", { d: "m5 21-2-2" }],
        ["path", { d: "M7.5 16.5 4 20" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/trash.mjs
  var Trash;
  var init_trash = __esm({
    "node_modules/lucide/dist/esm/icons/trash.mjs"() {
      Trash = [
        ["path", { d: "M10 11v6" }],
        ["path", { d: "M14 11v6" }],
        ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" }],
        ["path", { d: "M3 6h18" }],
        ["path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/trophy.mjs
  var Trophy;
  var init_trophy = __esm({
    "node_modules/lucide/dist/esm/icons/trophy.mjs"() {
      Trophy = [
        ["path", { d: "M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2" }],
        ["path", { d: "M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2" }],
        ["path", { d: "M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3" }],
        ["path", { d: "M4 22h16" }],
        ["path", { d: "M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z" }],
        ["path", { d: "M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/upload.mjs
  var Upload;
  var init_upload = __esm({
    "node_modules/lucide/dist/esm/icons/upload.mjs"() {
      Upload = [
        ["path", { d: "M12 3v12" }],
        ["path", { d: "m17 8-5-5-5 5" }],
        ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/user-cog.mjs
  var UserCog;
  var init_user_cog = __esm({
    "node_modules/lucide/dist/esm/icons/user-cog.mjs"() {
      UserCog = [
        ["path", { d: "M10 15H6a4 4 0 0 0-4 4v2" }],
        ["path", { d: "m14.305 16.53.923-.382" }],
        ["path", { d: "m15.228 13.852-.923-.383" }],
        ["path", { d: "m16.852 12.228-.383-.923" }],
        ["path", { d: "m16.852 17.772-.383.924" }],
        ["path", { d: "m19.148 12.228.383-.923" }],
        ["path", { d: "m19.53 18.696-.382-.924" }],
        ["path", { d: "m20.772 13.852.924-.383" }],
        ["path", { d: "m20.772 16.148.924.383" }],
        ["circle", { cx: "18", cy: "15", r: "3" }],
        ["circle", { cx: "9", cy: "7", r: "4" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/user-minus.mjs
  var UserMinus;
  var init_user_minus = __esm({
    "node_modules/lucide/dist/esm/icons/user-minus.mjs"() {
      UserMinus = [
        ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" }],
        ["circle", { cx: "9", cy: "7", r: "4" }],
        ["line", { x1: "22", x2: "16", y1: "11", y2: "11" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/user-plus.mjs
  var UserPlus;
  var init_user_plus = __esm({
    "node_modules/lucide/dist/esm/icons/user-plus.mjs"() {
      UserPlus = [
        ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" }],
        ["circle", { cx: "9", cy: "7", r: "4" }],
        ["line", { x1: "19", x2: "19", y1: "8", y2: "14" }],
        ["line", { x1: "22", x2: "16", y1: "11", y2: "11" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/user.mjs
  var User;
  var init_user = __esm({
    "node_modules/lucide/dist/esm/icons/user.mjs"() {
      User = [
        ["path", { d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" }],
        ["circle", { cx: "12", cy: "7", r: "4" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/users.mjs
  var Users;
  var init_users = __esm({
    "node_modules/lucide/dist/esm/icons/users.mjs"() {
      Users = [
        ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" }],
        ["path", { d: "M16 3.128a4 4 0 0 1 0 7.744" }],
        ["path", { d: "M22 21v-2a4 4 0 0 0-3-3.87" }],
        ["circle", { cx: "9", cy: "7", r: "4" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/wine.mjs
  var Wine;
  var init_wine = __esm({
    "node_modules/lucide/dist/esm/icons/wine.mjs"() {
      Wine = [
        ["path", { d: "M8 22h8" }],
        ["path", { d: "M7 10h10" }],
        ["path", { d: "M12 15v7" }],
        ["path", { d: "M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/x.mjs
  var X;
  var init_x = __esm({
    "node_modules/lucide/dist/esm/icons/x.mjs"() {
      X = [
        ["path", { d: "M18 6 6 18" }],
        ["path", { d: "m6 6 12 12" }]
      ];
    }
  });

  // node_modules/lucide/dist/esm/icons/zap.mjs
  var Zap;
  var init_zap = __esm({
    "node_modules/lucide/dist/esm/icons/zap.mjs"() {
      Zap = [
        [
          "path",
          {
            d: "M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z"
          }
        ]
      ];
    }
  });

  // node_modules/lucide/dist/esm/lucide.mjs
  var init_lucide = __esm({
    "node_modules/lucide/dist/esm/lucide.mjs"() {
      init_arrow_down();
      init_arrow_left();
      init_backpack2();
      init_ban();
      init_bomb();
      init_castle();
      init_check_check();
      init_check();
      init_chevron_down();
      init_chevron_right();
      init_coins();
      init_crosshair();
      init_crown();
      init_drama();
      init_eye();
      init_face_slightly_smiling();
      init_flag();
      init_flame();
      init_fullscreen();
      init_gem();
      init_ghost();
      init_heart_pulse();
      init_heart();
      init_layout_grid();
      init_lock_keyhole();
      init_log_out();
      init_mail();
      init_maximize_2();
      init_megaphone();
      init_message_square();
      init_minimize_2();
      init_moon();
      init_newspaper();
      init_play();
      init_plus();
      init_rotate_ccw_clock();
      init_search();
      init_send();
      init_settings();
      init_shield_check();
      init_shield();
      init_shopping_bag();
      init_shrink();
      init_skull();
      init_sliders_horizontal();
      init_spade();
      init_star();
      init_sun();
      init_swords();
      init_trash();
      init_trophy();
      init_upload();
      init_user_cog();
      init_user_minus();
      init_user_plus();
      init_user();
      init_users();
      init_wine();
      init_x();
      init_zap();
    }
  });

  // src/main.js
  var require_main = __commonJS({
    "src/main.js"() {
      init_chat();
      init_network();
      init_accounts();
      init_bafia();
      init_lucide();
      var ROLE_ICONS = {
        1: User,
        2: HeartPulse,
        3: ShieldCheck,
        4: Skull,
        5: Heart,
        6: Bomb,
        7: Newspaper,
        8: Shield,
        9: Wine,
        10: Eye,
        11: Megaphone
      };
      function roleCard(roleId, { effect = false, compact = false, dead = false } = {}) {
        const id = Number(roleId);
        const meta = ROLE_META[id];
        if (!meta) return "";
        const ic = ROLE_ICONS[id] || User;
        const text = effect ? meta.effect : compact ? meta.short : ROLES[id] || meta.short;
        return `<span class="roleCard ${compact ? "compact" : ""} ${dead ? "deadRole" : ""} ${effect ? "effectCard" : ""}" style="--rc:${meta.color}" title="${esc(ROLES[id] || meta.short)}">${icon(ic, compact ? 12 : 14)}${compact && effect ? "" : `<span>${esc(text)}</span>`}</span>`;
      }
      function playerEffectsHtml(p, compact = false) {
        const list = Array.isArray(p?.affectedByRoles) ? [...new Set(p.affectedByRoles.map(Number).filter((id) => ROLE_META[id]))] : [];
        if (!list.length) return "";
        return `<span class="effectCards">${list.map((id) => roleCard(id, { effect: true, compact })).join("")}</span>`;
      }
      var $ = (s) => document.querySelector(s);
      var dialog = $("dialog");
      var esc = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
      var icon = (paths, n = 19) => `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths.map(
        ([tag2, o]) => `<${tag2} ${Object.entries(o).map(([k, v]) => k + '="' + v + '"').join(" ")}/>`
      ).join("")}</svg>`;
      var btn = (a, ic, title, cls = "icon") => `<button class="${cls}" data-action="${a}" aria-label="${title}" title="${title}">${icon(ic)}</button>`;
      var art = [Spade, Moon, Crown, Drama, Gem, Flame, Castle, Ghost];
      var names = [
        "Кармен",
        "Дон Марко",
        "Вивьен",
        "Тони",
        "Профессор",
        "Соня",
        "Лис",
        "Луна",
        "Бэлла",
        "Бруно",
        "Вито",
        "Венера",
        "Джек",
        "Чёрный кот",
        "Роза",
        "Фантом"
      ];
      var PHOTO_MIRRORS = ["dottap.com", "dottap.ru", "wap-engine.ru"];
      var avatar = (i, photo) => {
        const src = photoUrl(photo);
        const img = src ? `<img src="${esc(src)}" alt="" decoding="async">` : "";
        return `<i class="avatar av${i % 6}">${img}</i>`;
      };
      document.addEventListener(
        "error",
        (e) => {
          const img = e.target;
          if (!(img instanceof HTMLImageElement) || !img.closest(".avatar")) return;
          const tried = Number(img.dataset.mirror || 0);
          if (location.protocol !== "file:" && tried < PHOTO_MIRRORS.length - 1) {
            try {
              const u = new URL(img.src);
              if (PHOTO_MIRRORS.includes(u.hostname)) {
                const next = PHOTO_MIRRORS[tried + 1];
                img.dataset.mirror = String(tried + 1);
                u.hostname = next;
                img.src = u.href;
                return;
              }
            } catch {
            }
          }
          img.remove();
        },
        true
      );
      var myPhoto = "";
      var photos = /* @__PURE__ */ new Map();
      function keepPhoto(id, photo) {
        if (photo && id && photoUrl(photo)) photos.set(id, photo);
        return photos.get(id);
      }
      var hash = (s) => Array.from(String(s)).reduce((a, c) => (a * 31 + c.codePointAt(0)) % 65536, 0);
      var clock = (t2) => new Date(t2).toLocaleTimeString("ru", { hour: "2-digit", minute: "2-digit" });
      var save = (k, v) => {
        try {
          localStorage.setItem("noir." + k, JSON.stringify(v));
        } catch {
        }
      };
      var load = (k, f) => {
        try {
          return JSON.parse(localStorage.getItem("noir." + k)) ?? f;
        } catch {
          return f;
        }
      };
      var pages = {
        lobby: ["Лобби", LayoutGrid],
        stars: ["Избранное", Star],
        friends: ["Друзья", Users],
        history: ["История", RotateCcwClock]
      };
      var roles = ROLES;
      var states = ["Набор", "Скоро старт", "Подготовка", "В игре", "Завершена"];
      var live = false;
      var me = "";
      var level = 1;
      var myId;
      var myStats = {};
      var coins2 = { gold: 0, silver: 0 };
      var newPmCount = 0;
      var friendReqCount = 0;
      var rooms = [];
      var messages = [];
      var page = "lobby";
      var friends = [];
      var friendRequests = [];
      var sentRequests = [];
      var searchUsers = [];
      var friendsTab = "list";
      var searchUserQuery = "";
      var pmChat = null;
      var pmMessages = [];
      var pmTyping = false;
      var active = null;
      var players = [];
      var phase = {};
      var myTargets = /* @__PURE__ */ new Map();
      var phaseVotes = /* @__PURE__ */ new Map();
      var expectingSentRequests = false;
      var roomRoleCounts = null;
      var playersStat = null;
      var kickVote = null;
      var lastReward = null;
      var previewRoomId = null;
      var previewPlayers = null;
      var inviteList = [];
      var viewedProfile = null;
      var defaultPhotos = [];
      var backpackData = null;
      var marketData = null;
      var marketGiftUser = "";
      var ratingType = "experience";
      var ratingMode = "today";
      var ratingUsers = [];
      var mmStatus = null;
      var mmOnline = null;
      var mmPlayersAmount = 8;
      var mmSearching = false;
      var mmAccept = null;
      var mmRoles = null;
      var mmRoleCounts = {};
      var mmBanned = null;
      var totalChat;
      var pending;
      var waitTimer;
      var toastTimer;
      var loading = false;
      var query = "";
      var filter = "all";
      var unlocked = false;
      var noRoles = load("noRoles", false) === true;
      var clearChatOnStart = load("clearChatOnStart", false) === true;
      var theme = load("theme", "noir");
      var sort = "default";
      var wide = false;
      var myAvatar = load("avatar", 15);
      var THEMES = [
        ["noir", "NOIR"],
        ["slate", "Графит"],
        ["light", "Светлая"],
        ["emerald", "Изумруд"],
        ["midnight", "Полночь"]
      ];
      var applyTheme = (name) => {
        const valid = THEMES.some(([id]) => id === name) ? name : "noir";
        theme = valid;
        document.body.dataset.theme = valid;
      };
      var client = new Client(receive, disconnected);
      var key = (k) => "live." + (myId ?? "guest") + "." + k;
      var stars = () => load(key("stars"), []);
      var recent = () => load(key("recent"), []);
      var extraRoles = (r) => (r.roles ?? []).filter((id) => ![1, 3, 4].includes(id));
      var available = (r) => r.status <= 1 && r.playersNum < r.maxPlayers;
      var label = (r) => `<span class="badge s${r.status}">${states[r.status] || "В игре"}</span>`;
      function toast(t2) {
        clearTimeout(toastTimer);
        $("#toast").textContent = t2;
        $("#toast").hidden = false;
        toastTimer = setTimeout(() => $("#toast").hidden = true, 3500);
      }
      function modal(title, body, ok, submit2) {
        if (dialog.open) dialog.close();
        dialog.innerHTML = `<form id="modal"><div class="line"><h2>${esc(title)}</h2><button type="button" class="icon" data-action="close" aria-label="Закрыть">${icon(X)}</button></div>${body}<div class="error" role="alert"></div>${ok ? `<button class="primary" type="submit">${ok}</button>` : ""}</form>`;
        $("#modal").onsubmit = (e) => {
          e.preventDefault();
          submit2?.(new FormData(e.target));
        };
        dialog.showModal();
      }
      var loginForm = $("#signin");
      var identity = $("#identity");
      var password = $("#password");
      var submit = $("#signin .primary");
      var remember = $("#remember");
      var accountList = $("#accountList");
      var another = $("#anotherAccount");
      var storageAvailable = true;
      var loginAttempt = 0;
      var pendingSave;
      var selectedId;
      var profileTarget;
      var accountWrite = Promise.resolve();
      var host = "";
      function showManual(show) {
        $("#manualLogin").hidden = !show;
        another.setAttribute("aria-expanded", String(show));
        another.textContent = show ? "Скрыть форму входа" : "+ Другой аккаунт";
      }
      another.onclick = () => {
        const show = $("#manualLogin").hidden;
        showManual(show);
        if (show) identity.focus();
        else {
          password.value = "";
          remember.checked = false;
        }
      };
      async function refreshAccounts(keepForm = false) {
        const attempt = loginAttempt;
        try {
          await accountWrite;
          const accounts = await listAccounts();
          if (attempt !== loginAttempt || live) return;
          accountList.innerHTML = accounts.map(
            ({ id, name, photo }) => `<div class="savedRow">
        <button type="button" data-enter="${esc(id)}" aria-label="Войти как ${esc(name)}">
          ${avatar(hash(id) % names.length, photo)}<b>${esc(name)}</b>${icon(ChevronRight)}
        </button>
        <button type="button" data-forget="${esc(id)}" aria-label="Забыть аккаунт ${esc(name)}" title="Забыть аккаунт">${icon(Trash, 17)}</button>
      </div>`
          ).join("");
          $("#savedAccounts").hidden = !accounts.length;
          $("#loginIntro").hidden = !!accounts.length;
          showManual(!accounts.length || keepForm || !!identity.value || !!password.value);
          for (const button of accountList.querySelectorAll("button")) button.disabled = submit.disabled;
        } catch {
          storageAvailable = false;
          remember.disabled = true;
          remember.checked = false;
          $("#rememberHint").textContent = "Хранилище браузера недоступно. Можно войти без сохранения.";
          $("#savedAccounts").hidden = true;
          showManual(true);
        }
      }
      accountList.onclick = async (e) => {
        const button = e.target.closest("button");
        if (!button || submit.disabled || live) return;
        const { enter, forget } = button.dataset;
        if (forget) {
          const name = button.closest(".savedRow").querySelector("b").textContent;
          if (!confirm(`Забыть «${name}» в этом браузере? Сам аккаунт останется в Mafia Online.`)) return;
          try {
            await forgetAccount(forget);
            await refreshAccounts(!$("#manualLogin").hidden);
          } catch {
            $("#authError").textContent = "Не удалось удалить сохранённый вход.";
          }
          return;
        }
        const attempt = ++loginAttempt;
        signing(true);
        $("#authError").textContent = "";
        password.value = identity.value = "";
        remember.checked = false;
        try {
          const credentials = await readAccount(enter);
          if (attempt !== loginAttempt) return;
          selectedId = enter;
          connect(credentials);
        } catch {
          if (attempt !== loginAttempt) return;
          signing(false);
          showManual(true);
          $("#authError").textContent = "Не удалось открыть сохранённый аккаунт. Войди вручную и сохрани его заново.";
        }
      };
      function rememberConfirmed({ userObjectId, username }) {
        const id = String(userObjectId || "");
        if (pendingSave && id) {
          const fallback = pendingSave.email.includes("@") ? pendingSave.email.slice(0, 2) + "…" : pendingSave.email;
          accountWrite = saveAccount(id, username || fallback, pendingSave).catch(() => {
            toast("Не удалось запомнить аккаунт в этом браузере.");
          });
          profileTarget = accountWrite;
        } else if (selectedId === id) {
          profileTarget = Promise.resolve(id);
        }
        pendingSave = selectedId = void 0;
      }
      function signing(busy) {
        $("#authProgress").hidden = true;
        $("#authProgress").textContent = "";
        submit.disabled = identity.disabled = password.disabled = $("#recover").disabled = busy;
        remember.disabled = busy || !storageAvailable;
        another.disabled = busy;
        for (const button of accountList.querySelectorAll("button")) button.disabled = busy;
        submit.textContent = busy ? "Подключение…" : "Войти";
        $("#accountPrompt").textContent = busy && $("#manualLogin").hidden ? "Подключение…" : "Выбери аккаунт для входа";
        $("#abort").hidden = !busy;
      }
      function login(error = "") {
        loginAttempt++;
        pendingSave = selectedId = profileTarget = void 0;
        document.body.classList.remove("playing", "expanded", "roster", "typing");
        delete document.body.dataset.phase;
        photos.clear();
        myPhoto = "";
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {
        });
        document.body.classList.add("signedOut");
        for (const s of ["nav", "#account", "#stage", "aside", "dialog"]) $(s).replaceChildren();
        $("#toast").hidden = true;
        password.value = "";
        if (!error) identity.value = "";
        signing(false);
        if (dialog.open) dialog.close();
        $("#authError").textContent = error;
        refreshAccounts(!!error && !!identity.value);
        if (error && identity.value) password.focus();
      }
      loginForm.onsubmit = (e) => {
        e.preventDefault();
        if (submit.disabled || live) return;
        const loginName = identity.value.trim();
        if (!loginName) {
          identity.focus();
          return;
        }
        loginAttempt++;
        const credentials = loginCredentials(loginName, password.value);
        pendingSave = remember.checked ? credentials : void 0;
        password.value = "";
        connect(credentials);
      };
      function connect(credentials) {
        $("#authError").textContent = "";
        signing(true);
        client.login(
          credentials,
          (server, ready, backup) => {
            const progress = $("#authProgress");
            progress.hidden = false;
            progress.textContent = ready ? server + " · Запрос входа отправлен. Ждём ответ…" : backup ? "Основной адрес недоступен. Подключаемся к " + server + "…" : "Устанавливаем соединение с " + server + "…";
            if (!ready) return;
            host = server;
            const status = $("#manualLogin").hidden ? $("#accountPrompt") : submit;
            status.textContent = "Проверяем аккаунт…";
          },
          $("#recover").checked
        );
      }
      $("#abort").onclick = () => {
        loginAttempt++;
        pendingSave = selectedId = void 0;
        client.close();
        $("#authError").textContent = "";
        signing(false);
        password.focus();
      };
      $("#forgotPassword").onclick = () => {
        modal(
          "Восстановление пароля",
          `<p>Введи почту, привязанную к аккаунту Mafia Online. Сервер отправит письмо для сброса.</p>
    <label>Почта<input type="email" name="email" required autocomplete="email" placeholder="example@mail.com" value="${esc(identity.value.includes("@") ? identity.value : "")}"></label>`,
          "Отправить письмо",
          async (data) => {
            const email = String(data.get("email") || "").trim();
            if (!email) return;
            const btnSubmit = $("#modal .primary");
            const errBox = $("#modal .error");
            btnSubmit.disabled = true;
            btnSubmit.textContent = "Отправка…";
            errBox.textContent = "";
            const res = await sendPasswordReset(email, "ru");
            if (res.ok) {
              dialog.close();
              toast(res.message);
            } else {
              btnSubmit.disabled = false;
              btnSubmit.textContent = "Отправить письмо";
              errBox.textContent = res.message;
            }
          }
        );
      };
      function resetFilters() {
        query = "";
        filter = "all";
        unlocked = false;
        sort = "default";
      }
      function showPage(to) {
        if (!live) return;
        if (active) {
          leave();
          return;
        }
        if (pending) return;
        stopLoading();
        document.body.classList.remove("roster", "typing");
        delete document.body.dataset.phase;
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {
        });
        page = to;
        wide = false;
        resetFilters();
        if (live) {
          loading = false;
          if (to === "chat") {
            pmChat = null;
            messages = [];
            totalChat = void 0;
            client.send("addClientToChat");
          } else if (to === "friends") {
            expectingSentRequests = false;
            client.send("addClientToFriendsList");
          } else fetchRooms();
        }
        render();
        window.scrollTo(0, 0);
      }
      function render() {
        if (!live) return;
        document.body.classList.toggle("expanded", wide || page === "chat");
        document.body.classList.toggle("playing", !!active);
        const friendBadge = friendReqCount + newPmCount;
        $("nav").innerHTML = Object.entries(pages).map(([id, [text, ic]]) => {
          const badge = id === "friends" && friendBadge > 0 ? `<em class="navBadge">${friendBadge}</em>` : "";
          return `<button data-go="${id}" class="${page === id && !active ? "selected" : ""}">${icon(ic, 18)}${text}${badge}</button>`;
        }).join("") + `<button class="mobile" data-action="chat">${icon(MessageSquare, 18)}Чат</button>`;
        $("#account").innerHTML = `<button class="mode online" data-action="info">В сети</button>${btn("settings", Settings, "Настройки")}<button class="profile" data-action="profile">${avatar(myAvatar, myPhoto)}<b>${esc(me)}</b>${icon(ChevronDown, 15)}</button>`;
        if (active) renderGame();
        else if (page === "friends") renderFriends();
        else if (page === "chat") $("#stage").innerHTML = "";
        else {
          $("#stage").innerHTML = `${page === "lobby" ? `<section class="hero"><div class="over"><i></i> MAFIA ONLINE</div>
      <h1>Город засыпает</h1>
      <div class="actions"><button class="primary" data-action="quick">${icon(Play, 17)}Быстрая игра</button><button class="secondary" data-action="create">${icon(Plus, 19)}Создать комнату</button></div>
      <div class="subActions">
        <button class="chipBtn" data-action="matchmaking">${icon(Swords, 15)}Соревновательная</button>
        <button class="chipBtn" data-action="ratings">${icon(Trophy, 15)}Рейтинг</button>
        <button class="chipBtn" data-action="market">${icon(ShoppingBag, 15)}Магазин</button>
        <button class="chipBtn" data-action="backpack">${icon(Backpack, 15)}Рюкзак</button>
      </div></section>` : ""}
      <div class="line heading"><h2>${page === "lobby" ? "Комнаты" : pages[page][0]} <span id="count"></span></h2>
      <div class="tools"><label class="search">${icon(Search, 17)}<input type="search" id="search" placeholder="Поиск комнаты" aria-label="Поиск комнаты" value="${esc(query)}"></label>${btn("filter", SlidersHorizontal, "Фильтры", "icon box" + (unlocked || noRoles || sort !== "default" ? " applied" : ""))}</div></div>
      <div id="chips"></div><div id="loadInfo" role="status" hidden></div><div id="rows"></div>`;
          $("#search").oninput = (e) => {
            query = e.target.value;
            renderList();
          };
          renderList();
        }
        renderChat();
      }
      function filtered() {
        let list = page === "history" ? recent().map((r) => rooms.find((x) => x.id === r.id) || { ...r, past: true }) : rooms;
        const fav = stars();
        list = list.filter(
          (r) => (page !== "stars" || fav.includes(r.id)) && (!unlocked || !r.password) && (!noRoles || extraRoles(r).length === 0) && (filter === "all" || (filter === "open" ? available(r) : filter === "game" ? r.status === 3 : !!r.password)) && r.title.toLowerCase().includes(query.trim().toLowerCase())
        );
        if (sort === "count") list.sort((a, b) => b.playersNum - a.playersNum);
        if (sort === "level") list.sort((a, b) => a.minLevel - b.minLevel);
        list.sort((a, b) => {
          const am = a.myStatus === 0 || a.myStatus === 1 ? 0 : 1;
          const bm = b.myStatus === 0 || b.myStatus === 1 ? 0 : 1;
          return am - bm;
        });
        return list;
      }
      function renderList() {
        if (!$("#rows")) return;
        const status = $("#loadInfo");
        status.hidden = !loadMessage;
        status.textContent = loadMessage;
        if (loadProblem)
          status.insertAdjacentHTML(
            "beforeend",
            '<button class="secondary" data-action="refresh">Повторить запрос</button>'
          );
        const list = filtered(), fav = stars();
        $("#count").textContent = list.length;
        $("#chips").innerHTML = Object.entries({
          all: "Все",
          open: "Можно войти",
          game: "В игре",
          locked: "С паролем"
        }).map(([id, t2]) => `<button data-filter="${id}" class="${filter === id ? "on" : ""}">${t2}</button>`).join("") + `<button data-action="noRoles" aria-pressed="${noRoles}" class="${noRoles ? "on" : ""}" title="Только комнаты без дополнительных ролей">Без ролей</button>`;
        $(".box").classList.toggle("applied", unlocked || noRoles || sort !== "default");
        if (!list.length && page !== "history" && loadMessage) {
          $("#rows").replaceChildren();
          return;
        }
        $("#rows").innerHTML = list.map((r) => {
          const i = r.art ?? hash(r.id) % 8, isFav = fav.includes(r.id);
          return `<article class="row ${r.myStatus === 0 || r.myStatus === 1 ? "inRoom" : ""}"><button data-room="${esc(r.id)}" class="roomLine">
      <span class="tile t${i}">${icon(art[i], 24)}</span>
      <span class="name"><b>${esc(r.title)} ${r.password ? icon(LockKeyhole, 13) : ""}${r.myStatus === 0 ? '<span class="inviteTag">Ты в игре</span>' : r.myStatus === 1 ? '<span class="inviteTag deadTag">Выбыл</span>' : ""}${r.invited ? `<span class="inviteTag">Приглашение${r.inviter ? " · " + esc(r.inviter) : ""}</span>` : ""}</b><small>${r.vip ? "VIP · " : ""}От ${r.minLevel} ур.${r.friendsInRoom ? " · Друзья " + r.friendsInRoom : ""}</small></span>

      <span class="capacity">${icon(Users, 16)}${r.playersNum}<em>/${r.maxPlayers || "—"}</em></span>
      <span class="state">${r.past ? "В архиве" : label(r)}</span>
      </button>${r.invited ? `<button data-dismiss-invite="${esc(r.id)}" class="icon" aria-label="Убрать приглашение" title="Убрать приглашение">${icon(X, 16)}</button>` : ""}<button data-star="${esc(r.id)}" aria-label="${isFav ? "Убрать из избранного" : "В избранное"}" class="icon ${isFav ? "gold" : ""}">${icon(Star, 18)}</button>
      <button data-room="${esc(r.id)}" class="arrow icon" aria-label="Открыть комнату">${icon(ChevronRight, 19)}</button></article>`;
        }).join("") || `<div class="empty">${page === "history" && !recent().length ? "Здесь появятся комнаты, в которые ты заходил." : page === "stars" && !fav.length ? "Нажми на звезду рядом с комнатой, чтобы добавить её сюда." : "Подходящих комнат нет."}</div>`;
      }
      function renderFriends() {
        const reqCount = friendRequests.length;
        const tabs = `<div class="subTabs">
    <button data-friends-tab="list" class="${friendsTab === "list" ? "on" : ""}">Друзья (${friends.length})</button>
    <button data-friends-tab="requests" class="${friendsTab === "requests" ? "on" : ""}">Заявки${reqCount ? ` (${reqCount})` : ""}</button>
    <button data-friends-tab="search" class="${friendsTab === "search" ? "on" : ""}">Поиск</button>
  </div>`;
        let body = "";
        if (friendsTab === "list") {
          body = `<div class="friends">${friends.map(
            (f) => `<div class="row friendRow">
            <button type="button" class="friendMain" data-view-profile="${esc(f.id || "")}">
              ${avatar(f.i, f.photo)}
              <span class="name"><b>${esc(f.name)}${f.newMessages ? ` <em class="unreadBadge">${f.newMessages}</em>` : ""}</b><small>${f.online ? "В сети" : "Не в сети"}${f.room?.tt ? " · " + esc(f.room.tt) : ""}</small></span>
            </button>
            <div class="rowActions">
              ${f.friendshipId ? `<button type="button" class="icon" data-pm="${esc(f.friendshipId)}" data-pm-name="${esc(f.name)}" title="Написать" aria-label="Написать ${esc(f.name)}">${icon(Mail, 17)}</button>` : ""}
              ${f.id ? `<button type="button" class="icon" data-remove-friend="${esc(f.id)}" title="Удалить из друзей" aria-label="Удалить ${esc(f.name)}">${icon(UserMinus, 17)}</button>` : ""}
            </div>
          </div>`
          ).join("") || "<p>Список друзей пуст.</p>"}</div>`;
        } else if (friendsTab === "requests") {
          const incomingHtml = friendRequests.length ? friendRequests.map(
            (r) => `<div class="row friendRow">
              <button type="button" class="friendMain" data-view-profile="${esc(r.id || "")}">
                ${avatar(r.i, r.photo)}
                <span class="name"><b>${esc(r.name)}</b><small>Входящая заявка</small></span>
              </button>
              <div class="rowActions">
                <button type="button" class="icon okBtn" data-add-friend="${esc(r.id || "")}" title="Принять" aria-label="Принять">${icon(Check, 17)}</button>
                <button type="button" class="icon" data-remove-friend="${esc(r.id || "")}" title="Отклонить" aria-label="Отклонить">${icon(X, 17)}</button>
              </div>
            </div>`
          ).join("") : "<p>Входящих заявок нет.</p>";
          const sentHtml = sentRequests.length ? `<h3 class="subHead">Отправленные (${sentRequests.length})</h3><div class="friends">${sentRequests.map(
            (r) => `<div class="row friendRow">
              <button type="button" class="friendMain" data-view-profile="${esc(r.id || "")}">
                ${avatar(r.i, r.photo)}
                <span class="name"><b>${esc(r.name)}</b><small>Ожидает ответа</small></span>
              </button>
              <div class="rowActions">
                <button type="button" class="icon" data-remove-friend="${esc(r.id || "")}" title="Отменить заявку" aria-label="Отменить">${icon(X, 17)}</button>
              </div>
            </div>`
          ).join("")}</div>` : "";
          body = `<div class="friends">${incomingHtml}</div>${sentHtml}`;
        } else {
          body = `<form id="userSearchForm" class="searchForm">
      <label class="search">${icon(Search, 17)}<input type="search" name="q" placeholder="Поиск игрока по нику" value="${esc(searchUserQuery)}" minlength="1" maxlength="32"></label>
      <button type="submit" class="secondary">Найти</button>
    </form>
    <div class="friends">${searchUsers.map(
            (u) => `<div class="row friendRow">
            <button type="button" class="friendMain" data-view-profile="${esc(u.id || "")}">
              ${avatar(u.i, u.photo)}
              <span class="name"><b>${esc(u.name)}</b><small>${u.online ? "В сети" : "Игрок"}</small></span>
            </button>
            <div class="rowActions">
              ${u.id && u.id !== myId ? `<button type="button" class="icon" data-add-friend="${esc(u.id)}" title="Добавить в друзья" aria-label="Добавить ${esc(u.name)}">${icon(UserPlus, 17)}</button>` : ""}
            </div>
          </div>`
          ).join("") || (searchUserQuery ? "<p>Никого не найдено.</p>" : "<p>Введи ник игрока, чтобы найти его.</p>")}</div>`;
        }
        $("#stage").innerHTML = `<h2>Друзья <span>${friends.length}</span></h2>${tabs}${body}`;
        const form = $("#userSearchForm");
        if (form) {
          form.onsubmit = (e) => {
            e.preventDefault();
            const q = new FormData(form).get("q")?.toString().trim() || "";
            searchUserQuery = q;
            if (q) client.send("searchUser", { text: q });
          };
        }
      }
      function renderChat() {
        const isPm = !!pmChat && !active;
        const paused = live && !active && page !== "chat" && !isPm;
        const draft = $("#compose input")?.value ?? "";
        const full = wide || page === "chat";
        if (isPm) {
          $("aside").innerHTML = `<div class="chatTop"><button class="icon" data-action="closePm" aria-label="Назад к чату" title="Назад">${icon(ArrowLeft, 18)}</button><h3>${esc(pmChat.name)}</h3>
      ${pmTyping ? `<span class="livePhase">Печатает…</span>` : ""}
      <div class="chatControls">${btn("chat", full ? Minimize2 : Maximize2, full ? "Свернуть" : "Развернуть")}</div></div>
      <div class="feed pmFeed" role="log" aria-live="polite"></div>
      <form id="compose"><div class="inputBar"><input aria-label="Личное сообщение" autocomplete="off" placeholder="Написать лично…" maxlength="300" required><button type="button" class="icon" data-action="emoji" aria-label="Эмодзи">${icon(FaceSlightlySmiling)}</button><button class="send" aria-label="Отправить">${icon(Send, 17)}</button></div></form>`;
          $("#compose input").value = draft;
          renderPmFeed(true);
          $("#compose").onsubmit = (e) => {
            e.preventDefault();
            const field2 = $("#compose input"), text = field2.value.trim();
            if (!text || !pmChat) return;
            client.send("sendPrivateMessage", {
              friendshipId: pmChat.friendshipId,
              message: { text, style: 3, sticker: false }
            });
            field2.value = "";
            field2.focus();
          };
          return;
        }
        $("aside").innerHTML = `<div class="chatTop">${icon(MessageSquare, 20)}<h3>${active ? esc(active.title) : "Общий чат"}</h3>
      ${active ? `<span class="livePhase"></span>` : ""}
    ${!paused && totalChat != null && !active ? `<span class="onlineNum">${totalChat}</span>` : ""}
    <div class="chatControls">
       ${active && full ? `<button class="rosterButton" data-action="players">${icon(Users, 17)}<span>Игроки</span> <b id="population">${players.length}</b></button>` : ""}
       ${full && document.fullscreenEnabled ? btn("fullscreen", document.fullscreenElement ? Shrink : Fullscreen, "На весь экран") : ""}
       ${active ? btn("leave", LogOut, "Выйти из комнаты") : btn("chat", full ? Minimize2 : Maximize2, full ? "Свернуть" : "Развернуть")}</div></div>
    ${paused ? `<div class="empty">Сервер обновляет список ${page === "friends" ? "друзей" : "комнат"}.<br>При переходе в чат список встанет на паузу.<button class="secondary" data-action="chat">Перейти в чат</button></div>` : `${active ? '<div id="phaseBanner" class="phaseBanner"></div><div id="quickPlayers" class="quickPlayers" aria-label="Игроки за столом"></div>' : ""}<div class="feed" role="log" aria-live="polite"></div><form id="compose"><button type="button" class="jump" data-action="down" hidden>${icon(ArrowDown, 15)} Новые сообщения</button><div class="inputBar"><input aria-label="Сообщение" autocomplete="off" placeholder="Написать сообщение…" maxlength="200" required><button type="button" class="icon" data-action="emoji" aria-label="Эмодзи">${icon(FaceSlightlySmiling)}</button><button class="send" aria-label="Отправить">${icon(Send, 17)}</button></div></form>`}`;
        if (paused) return;
        $("#compose input").value = draft;
        const composeInput = $("#compose input");
        composeInput.onfocus = () => {
          if (active) document.body.classList.add("typing");
        };
        composeInput.onblur = () => {
          setTimeout(() => {
            if (document.activeElement !== $("#compose input")) document.body.classList.remove("typing");
          }, 120);
        };
        const stream = $(".feed");
        stream.onscroll = () => {
          if (stream.isConnected && atBottom(stream)) $(".jump").hidden = true;
        };
        updateChatStatus();
        feed(true);
        $("#compose").onsubmit = (e) => {
          e.preventDefault();
          const field2 = $("#compose input"), text = field2.value.trim();
          if (!text) return;
          if (live) {
            const message2 = { text, style: 0, sticker: false };
            if (active) client.send("sendRoomMessage", { ...address(), message: message2 });
            else client.send("sendChatMessage", { message: message2 });
          }
          field2.value = "";
          scrollDown();
          field2.focus();
        };
      }
      function renderPmFeed(force = false) {
        const box = $(".pmFeed");
        if (!box) return;
        const scroll = force || atBottom(box);
        if (!pmMessages.length) {
          box.innerHTML = '<div class="empty">Пока нет личных сообщений</div>';
          return;
        }
        box.innerHTML = pmMessages.map((m) => {
          const mine = !!myId && m.playerObjectId === myId;
          const t2 = m.created ? clock(m.created) : "";
          return `<div class="pmMsg ${mine ? "mine" : ""}">
        <div class="pmBubble">${esc(m.text || "")}</div>
        <div class="pmMeta"><time>${esc(t2)}</time>${mine && m.id ? `<button type="button" class="icon pmDel" data-del-pm="${esc(m.id)}" title="Удалить" aria-label="Удалить сообщение">${icon(Trash, 13)}</button>` : ""}</div>
      </div>`;
        }).join("");
        if (scroll) box.scrollTop = box.scrollHeight;
      }
      var eventIcons = {
        join: UserPlus,
        exit: UserMinus,
        night: Moon,
        day: Sun,
        danger: Skull,
        vote: CheckCheck,
        win: Trophy,
        start: Play,
        info: Megaphone
      };
      document.addEventListener("fullscreenchange", () => {
        const b = $('[data-action="fullscreen"]');
        if (!b) return;
        b.innerHTML = icon(document.fullscreenElement ? Shrink : Fullscreen);
        b.setAttribute(
          "aria-label",
          b.title = document.fullscreenElement ? "Выйти из полноэкранного режима" : "На весь экран"
        );
      });
      function updateChatStatus() {
        if (!active || !$(".livePhase")) return;
        const mine = players.find((p) => p.id === myId);
        const title = phase.result || (phase.status === 3 ? ["Ночь", "Ночь", "День", "Голосование"][phase.dayTime] : "") || states[phase.status];
        const time = phase.timer == null || phase.status === 4 ? "" : phase.timer + " с";
        $(".livePhase").textContent = [title, time, mine?.alive === false ? "Выбыл" : roles[mine?.role]].filter(Boolean).join(" · ");
        if ($("#population")) $("#population").textContent = players.length;
        $(".rosterButton")?.classList.toggle("turn", !!$(".players button:enabled"));
        renderPhaseBanner();
        renderQuickPlayers();
      }
      function renderPhaseBanner() {
        const el = $("#phaseBanner");
        if (!el || !active) return;
        const mine = players.find((p) => p.id === myId);
        const canAct = players.some((p) => isPlayerActionable(p));
        const s = phase.status ?? 0;
        const dt = phase.dayTime;
        const timer = phase.timer != null && s !== 4 ? `<span class="pbTimer">${phase.timer} с</span>` : "";
        const myRoleHtml = mine?.role ? roleCard(mine.role, { compact: true, dead: mine.alive === false }) : "";
        const teamHtml = playersStat && (s === 3 || s === 4) ? `<span class="pbTeams"><span class="tmMaf" title="Мафия живые/всего">${icon(Skull, 11)}${playersStat.mafiaAlive ?? 0}/${playersStat.mafiaAll ?? 0}</span><span class="tmCiv" title="Мирные живые/всего">${icon(User, 11)}${playersStat.civilianAlive ?? 0}/${playersStat.civilianAll ?? 0}</span></span>` : "";
        const showGiveUp = s === 3 && mine?.alive !== false && playersStat?.canGiveUp === true;
        const giveUpHtml = showGiveUp ? `<button type="button" class="pbGiveUp" data-action="giveUp" title="Сдаться" aria-label="Сдаться">${icon(Flag, 13)}<span>Сдаться</span></button>` : "";
        let tone = "lobby";
        let ic = Users;
        let title = "Лобби · Набор игроков";
        let hint = `За столом ${players.length} из ${active.maxPlayers || "—"}`;
        if (s === 1) {
          tone = "prep";
          ic = Play;
          title = "Скоро старт";
          hint = "Комната почти заполнена";
        } else if (s === 2) {
          tone = "prep";
          ic = Drama;
          title = "Подготовка к игре";
          hint = "Раздача ролей…";
        } else if (s === 4) {
          tone = "win";
          ic = Trophy;
          title = phase.result || "Партия завершена";
          hint = "Итоги игры и роли раскрыты";
        } else if (s === 3 && mine?.alive === false) {
          tone = "dead";
          ic = Skull;
          title = "Ты выбыл из игры";
          hint = "Наблюдай за партией";
        } else if (s === 3) {
          if (dt === 0) {
            tone = canAct ? "turn" : "night";
            ic = Moon;
            title = "Ночь · Первый ход";
            hint = canAct ? "Твой ход! Нажми на игрока ниже" : "Ждём ход роли";
          } else if (dt === 1) {
            tone = canAct ? "turn" : "night";
            ic = Moon;
            title = "Ночь · Мафия не спит";
            hint = canAct ? "Твой ход! Выбери цель ниже" : mine?.isNightActionUsed ? "Ход сделан, ждём остальных" : "Ночные роли делают выбор";
          } else if (dt === 2) {
            tone = canAct ? "turn" : "day";
            ic = Sun;
            title = "День · Обсуждение";
            hint = canAct ? "Твой ход! Выбери игрока ниже" : "Обсудите, кто мафия";
          } else if (dt === 3) {
            tone = canAct ? "vote" : "voteDone";
            ic = CheckCheck;
            title = "Голосование!";
            hint = canAct ? "Нажми на игрока ниже, чтобы проголосовать" : mine?.isDayActionUsed ? "Голос отправлен, ждём итог" : "Идёт голосование";
          }
        }
        el.className = `phaseBanner pb-${tone}`;
        document.body.dataset.phase = tone;
        el.innerHTML = `<div class="pbLeft">${icon(ic, 17)}<div class="pbText"><b>${esc(title)}</b><small>${esc(hint)}</small></div></div><div class="pbRight">${teamHtml}${myRoleHtml}${giveUpHtml}${timer}</div>`;
      }
      function isPlayerActionable(p) {
        const mine = players.find((x) => x.id === myId);
        const roleTime = { 2: 1, 3: 1, 4: 1, 5: 0, 7: 1, 8: 2, 9: 1, 11: 1 };
        const canAct = phase.status === 3 && mine && mine.alive !== false && (phase.dayTime === 3 ? !mine.isDayActionUsed : roleTime[mine.role] === phase.dayTime && !mine.isNightActionUsed);
        return canAct && p.id && p.id !== myId && p.alive !== false && !(phase.dayTime === 1 && mine.role === 4 && [4, 6, 9, 11].includes(p.role)) && !(phase.dayTime === 1 && [3, 7, 11].includes(mine.role) && p.affectedByRoles?.includes(mine.role));
      }
      function votersFor(p) {
        const list = [];
        for (const [voterName, v] of phaseVotes.entries()) {
          if (p.id && v.targetId && p.id === v.targetId || p.name && v.targetName === p.name) {
            list.push({ voterName, isMafia: v.isMafia });
          }
        }
        return list;
      }
      function recordVote(m, author) {
        if (!active || ![10, 14, 27].includes(m.type) || !author?.name) return;
        const target = m.targets?.[0];
        const targetId = typeof target === "object" ? target?.puo : void 0;
        const rawName = typeof target === "string" ? target : typeof target?.u === "string" ? target.u : players.find((p) => p.id && p.id === targetId)?.name || (m.text || "").replace(/^\[([^\]]+)\]$/, "$1").trim();
        if (!rawName && !targetId) return;
        phaseVotes.set(author.name, { targetName: rawName, targetId, isMafia: m.type === 14 });
        if (author.id === myId || author.name === me) {
          const matched = players.find((p) => targetId && p.id === targetId || p.name === rawName);
          if (matched?.id) myTargets.set(matched.id, m.type === 14 ? "Удар" : "Голос");
        }
      }
      function renderQuickPlayers() {
        const bar = $("#quickPlayers");
        if (!bar || !active) return;
        bar.innerHTML = players.map((p) => {
          const mark = myTargets.get(p.id);
          const voters = votersFor(p);
          const totalVotes = Math.max(p.vote || 0, voters.length);
          const actionable = isPlayerActionable(p);
          const dead = p.alive === false;
          const showRole = p.role && (dead || p.id === myId || phase.status === 4 || p.role > 0);
          const attr = actionable ? `data-player="${esc(p.id)}"` : p.id ? `data-view-profile="${esc(p.id)}"` : "disabled";
          const voterTip = voters.length ? ` · Голосуют: ${voters.map((v) => v.voterName).join(", ")}` : "";
          const title = (actionable ? `${phase.dayTime === 3 ? "Голосовать за" : "Ход на"} ${esc(p.name)}` : `Профиль ${esc(p.name)}`) + voterTip;
          return `<button type="button" class="qChip ${dead ? "dead" : ""} ${actionable ? "targetable" : ""} ${mark ? "marked" : ""} ${voters.some((v) => v.isMafia) ? "mafVoted" : voters.length ? "voted" : ""} ${p.id === myId ? "me" : ""}" ${attr} title="${title}">
        ${avatar(p.i, p.photo)}
        <span class="qText">
          <span class="qName">${dead ? icon(Skull, 11) : ""}${esc(p.name)}</span>
          ${showRole ? roleCard(p.role, { compact: true, dead }) : voters.length ? `<span class="qVoters">${esc(voters.map((v) => v.voterName).join(", "))}</span>` : ""}
        </span>
        ${playerEffectsHtml(p, true)}
        ${totalVotes ? `<em class="qVote">${totalVotes}</em>` : ""}
        ${mark ? `<em class="qMark">${esc(mark)}</em>` : actionable ? `<span class="aimIcon">${icon(Crosshair, 13)}</span>` : ""}
      </button>`;
        }).join("");
      }
      var atBottom = (box) => box.scrollHeight - box.scrollTop - box.clientHeight < 60;
      function scrollDown() {
        const box = $(".feed");
        if (box) {
          box.scrollTop = box.scrollHeight;
          $(".jump").hidden = true;
        }
      }
      function displayMessage(m) {
        const text = taggedText(m.text, me, esc);
        const time = `<time>${esc(m.time)}</time>`;
        if (m.system)
          return `<div class="notice ${m.tone}" data-seq="${m.seq}">${icon(eventIcons[m.tone] || Megaphone, 17)}<div>${text}</div>${time}</div>`;
        const name = esc(m.name);
        const label2 = m.label ? `<small>${esc(m.label)}</small>` : "";
        const isMine = m.playerId && myId && m.playerId === myId || me && m.name === me;
        const faceAttr = m.playerId ? `data-view-profile="${esc(m.playerId)}" title="Профиль ${name}"` : `data-mention="${name}" title="Упомянуть ${name}"`;
        return `<div class="post c${m.i % 6} ${isMine ? "mine" : ""} ${m.text.includes("[" + me + "]") ? "mentioned" : ""}" data-seq="${m.seq}">
     <button class="face" ${faceAttr}>${avatar(m.i, m.photo)}</button>
     <div class="postBody"><div class="by"><button class="author c${m.i % 6}" data-mention="${name}">${name}</button>${label2}${time}</div><div class="words">${text}</div></div></div>`;
      }
      function feed(force = false) {
        const box = $(".feed");
        if (!box) return;
        const scroll = force || atBottom(box);
        const visible = messages.slice(-150);
        if (!visible.length) {
          box.innerHTML = '<div class="empty">Пока нет сообщений</div>';
          return;
        }
        const prev = Number(box.lastElementChild?.dataset.seq);
        const from = visible.findIndex((m) => m.seq === prev);
        if (from === -1) box.innerHTML = visible.map(displayMessage).join("");
        else {
          while (box.firstElementChild && Number(box.firstElementChild.dataset.seq) < visible[0].seq)
            box.firstElementChild.remove();
          box.insertAdjacentHTML(
            "beforeend",
            visible.slice(from + 1).map(displayMessage).join("")
          );
        }
        if (scroll) scrollDown();
        else $(".jump").hidden = false;
      }
      var address = () => ({ roomId: active.id, modelType: active.modelType ?? 0 });
      var roomLoadTimeout;
      var loadMessage = "";
      var loadProblem = false;
      var waitingProfile = false;
      var invalidList = false;
      var checkingProfile = false;
      function stopLoading() {
        clearTimeout(roomLoadTimeout);
        checkingProfile = loading = waitingProfile = loadProblem = invalidList = false;
        loadMessage = "";
      }
      function inLobby() {
        return live && !active && !pending && ["lobby", "history", "stars"].includes(page);
      }
      function fetchRooms(attempt = 1) {
        if (!inLobby()) return;
        clearTimeout(roomLoadTimeout);
        waitingProfile = false;
        if (attempt === 1) {
          invalidList = false;
          checkingProfile = false;
        }
        loading = true;
        loadProblem = false;
        loadMessage = attempt === 4 ? "Сервер отвечает. Запрашиваем комнаты ещё раз…" : attempt === 1 ? "Запрашиваем комнаты…" : "Повторяем запрос комнат · " + attempt + " из 3";
        renderList();
        if (!client.send("addClientToRoomsList")) return;
        roomLoadTimeout = setTimeout(() => {
          if (!loading || !inLobby()) return;
          if (attempt < 3) {
            fetchRooms(attempt + 1);
            return;
          }
          if (attempt === 3 && !invalidList && myId && client.silentFor >= 9e3) {
            checkingProfile = true;
            client.send("getUserProfile", { playerObjectId: myId });
          }
          loading = false;
          loadProblem = true;
          loadMessage = invalidList ? "Не удалось прочитать список комнат." : "Сервер не прислал список комнат.";
          renderList();
        }, 5e3);
      }
      function startRoom(r) {
        clearTimeout(waitTimer);
        pending = null;
        dialog.close();
        active = r;
        phase = { status: 0 };
        players = [];
        roomRoleCounts = null;
        playersStat = null;
        kickVote = null;
        lastReward = null;
        myTargets.clear();
        phaseVotes.clear();
        pmChat = null;
        stopLoading();
        save(
          key("recent"),
          [
            {
              id: r.id,
              title: r.title,
              roles: r.roles ?? [],
              art: r.art,
              minLevel: r.minLevel,
              playersNum: r.playersNum,
              maxPlayers: r.maxPlayers,
              status: r.status,
              password: !!r.password
            },
            ...recent().filter((x) => x.id !== r.id)
          ].slice(0, 30)
        );
        messages = [];
        wide = true;
        document.body.classList.remove("typing");
        try {
          history.pushState({ noirRoom: r.id }, "");
        } catch {
        }
        client.send("createPlayer", address());
        render();
        window.scrollTo(0, 0);
      }
      function requestRoom(r, password2, create2 = false) {
        if (!live || pending) return;
        stopLoading();
        renderList();
        pending = r;
        $("#modal .primary").disabled = true;
        $("#modal .primary").textContent = "Подключение…";
        $("#modal .error").textContent = "";
        if (create2)
          client.send("createRoom", {
            room: {
              title: r.title,
              maxPlayers: r.maxPlayers,
              minPlayers: r.minPlayers ?? 8,
              minLevel: r.minLevel ?? 1,
              daytime: r.daytime ?? 0,
              selectedRoles: Array.isArray(r.selectedRoles) ? r.selectedRoles : [2],
              vip: !!r.vip,
              password: roomPassword(password2)
            }
          });
        else client.send("enterRoom", { roomId: r.id, password: roomPassword(password2) });
        waitTimer = setTimeout(() => {
          if (pending)
            disconnected("Время ожидания ответа комнаты истекло. Войди снова, чтобы уточнить её состояние.");
        }, 16e3);
      }
      function details(r) {
        if (!r || r.past) return toast("Этой комнаты уже нет в списке.");
        const enter = available(r) || r.myStatus === 0;
        previewRoomId = r.id;
        previewPlayers = null;
        if (live) client.send("getPlayersInRoom", { roomId: r.id });
        modal(
          r.title,
          `<p>${label(r)} · ${r.playersNum} из ${r.maxPlayers} игроков · От ${r.minLevel} ур.</p>
    <p>${extraRoles(r).length ? "Дополнительные роли · " + extraRoles(r).map((id) => esc(roles[id] ?? "№" + id)).join(", ") : "Без дополнительных ролей"}</p>
    ${r.vip ? "<p>Только для VIP</p>" : ""}
    ${r.invited ? `<p class="inviteNote">Приглашение${r.inviter ? " от " + esc(r.inviter) : ""}</p>` : ""}
    <div id="roomPreview" class="roomPreview"></div>
    ${live && r.password && enter ? '<label>Пароль комнаты<input type="password" name="pass" autocomplete="off" required></label>' : ""}

    ${!enter ? "<p>Набор закрыт. Выбери другую комнату.</p>" : ""}`,
          enter ? "Войти в комнату" : null,
          (data) => requestRoom(r, data.get("pass") || "")
        );
      }
      function renderRoomPreview() {
        const box = $("#roomPreview");
        if (!box || !previewPlayers) return;
        if (!previewPlayers.length) {
          box.innerHTML = "<small>В комнате пока пусто.</small>";
          return;
        }
        box.innerHTML = `<div class="previewChips">${previewPlayers.map(
          (p) => `<span class="previewPlayer ${p.alive === false ? "dead" : ""}">${esc(p.username || "Игрок")}</span>`
        ).join("")}</div>`;
      }
      function create() {
        modal(
          "Создать комнату",
          `<label>Название<input name="title" required maxlength="24" pattern=".*[^ ].*" placeholder="Название комнаты"></label>
    <div class="fieldRow">
      <label>Мин. игроков<select name="min">${[6, 8, 10, 12, 14, 16].map((n) => `<option ${n === 8 ? "selected" : ""}>${n}</option>`).join("")}</select></label>
      <label>Макс. игроков<select name="max">${[6, 8, 10, 12, 14, 16].map((n) => `<option ${n === 12 ? "selected" : ""}>${n}</option>`).join("")}</select></label>
    </div>
    <div class="fieldRow">
      <label>Мин. уровень<input name="minLevel" type="number" min="1" max="99" value="1"></label>
      <label>Старт партии<select name="daytime"><option value="0">Стандарт (ночь)</option><option value="1">С дня</option></select></label>
    </div>
    <fieldset class="rolePicker"><legend>Дополнительные роли</legend>
      <div class="roleGrid">${EXTRA_ROLE_IDS.map((id) => `<label><input type="checkbox" name="roles" value="${id}" ${id === 2 ? "checked" : ""}>${esc(roles[id])}</label>`).join("")}</div>
    </fieldset>
    <label><input type="checkbox" name="vip"> Только для VIP</label>
    <label>Пароль комнаты<input type="password" autocomplete="new-password" maxlength="24" placeholder="Необязательно" name="pass"></label>`,
          "Создать и войти",
          (data) => {
            const title = String(data.get("title") || "").trim();
            if (!title) return;
            const minPlayers = Math.max(6, Math.min(16, Number(data.get("min")) || 8));
            const maxPlayers = Math.max(minPlayers, Math.min(16, Number(data.get("max")) || 12));
            const minLevel = Math.max(1, Math.min(99, Number(data.get("minLevel")) || 1));
            const daytime = Number(data.get("daytime")) === 1 ? 1 : 0;
            const selectedRoles = data.getAll("roles").map(Number).filter(Number.isFinite);
            const vip = data.has("vip");
            const r = {
              title,
              minPlayers,
              minLevel,
              maxPlayers,
              daytime,
              selectedRoles,
              vip,
              status: 0,
              playersNum: 0,
              password: !!data.get("pass")
            };
            requestRoom(r, data.get("pass") || "", true);
          }
        );
      }
      function renderGame() {
        const mine = players.find((p) => p.id === myId);
        const day = phase.dayTime >= 2;
        const roleTime = { 2: 1, 3: 1, 4: 1, 5: 0, 7: 1, 8: 2, 9: 1, 11: 1 };
        const canAct = phase.status === 3 && mine && mine.alive !== false && (phase.dayTime === 3 ? !mine.isDayActionUsed : roleTime[mine.role] === phase.dayTime && !mine.isNightActionUsed);
        const target = (p) => canAct && p.id && p.id !== myId && p.alive !== false && !(phase.dayTime === 1 && mine.role === 4 && [4, 6, 9, 11].includes(p.role)) && !(phase.dayTime === 1 && [3, 7, 11].includes(mine.role) && p.affectedByRoles?.includes(mine.role));
        const statLine = playersStat ? `<div class="statStrip"><span>Мафия: <b>${playersStat.mafiaAlive ?? 0}/${playersStat.mafiaAll ?? 0}</b></span><span>Мирные: <b>${playersStat.civilianAlive ?? 0}/${playersStat.civilianAll ?? 0}</b></span></div>` : "";
        const roleChips = roomRoleCounts ? `<div class="roleSummary">${Object.entries(roomRoleCounts).filter(([, count]) => count > 0).map(([id, count]) => `<span>${esc(roles[id] || "№" + id)}: ${count}</span>`).join("")}</div>` : "";
        const kickBar = kickVote ? `<div class="kickBar"><div><b>Исключить ${esc(players.find((p) => p.id === kickVote.playerObjectId)?.name || "игрока")}?</b>${kickVote.timer != null ? ` <span>${kickVote.timer} с</span>` : ""}</div><div class="rowActions"><button type="button" class="secondary smallBtn" data-vote-kick="1">За</button><button type="button" class="secondary smallBtn" data-vote-kick="0">Против</button></div></div>` : "";
        const rewardBar = lastReward ? `<div class="rewardBox"><b>Итоги партии</b><div class="statStrip">${[
          lastReward.experience != null ? `<span>Опыт: <b>+${lastReward.experience}</b></span>` : "",
          lastReward.silver != null ? `<span>Серебро: <b>+${lastReward.silver}</b></span>` : "",
          lastReward.activity != null ? `<span>Активность: <b>${lastReward.activity}%</b></span>` : "",
          lastReward.rating != null ? `<span>Рейтинг: <b>${lastReward.rating > 0 ? "+" : ""}${lastReward.rating}</b></span>` : ""
        ].filter(Boolean).join("")}</div></div>` : "";
        const showGiveUp = phase.status === 3 && mine?.alive !== false && playersStat?.canGiveUp === true;
        $("#stage").innerHTML = `<div class="line gameHead"><h2>${esc(active.title)}</h2>${wide ? btn("players", X, "Закрыть список") : ""}
      <div class="rowActions">
        ${phase.status < 2 ? `<button class="icon" data-action="inviteFriends" title="Пригласить друзей" aria-label="Пригласить друзей">${icon(UserPlus, 18)}</button>` : ""}
        ${showGiveUp ? `<button class="secondary smallBtn giveUpBtn" data-action="giveUp" title="Сдаться" aria-label="Сдаться">${icon(Flag, 15)}Сдаться</button>` : ""}
        <button class="secondary" data-action="leave">${icon(LogOut, 17)}Выйти</button>
      </div>
    </div>
    <div class="phase">${icon(day ? Sun : Moon, 23)}<b>${phase.result ?? (phase.status === 3 ? day ? "День" : "Ночь" : states[phase.status])}</b> <span id="timer">${phase.timer ?? ""}</span>
    <span>${mine?.role ? roleCard(mine.role) : ""}</span>
</div>
    ${statLine}${roleChips}${kickBar}${rewardBar}
    <h3>За столом · ${players.length} / ${active.maxPlayers}</h3>
    <div class="players">${players.map((p) => {
          const mark = myTargets.get(p.id);
          const actOk = target(p);
          const dead = p.alive === false;
          const roleTag = p.role ? roleCard(p.role, { dead }) : "";
          const effects = playerEffectsHtml(p, false);
          const voters = votersFor(p);
          const totalVotes = Math.max(p.vote || 0, voters.length);
          const votersHtml = voters.length ? `<span class="votersRow">${voters.map((v) => `<span class="voterTag ${v.isMafia ? "maf" : ""}">${esc(v.voterName)}</span>`).join("")}</span>` : "";
          return `<div class="playerCard ${mark ? "marked" : ""} ${dead ? "isDead" : ""} ${voters.some((v) => v.isMafia) ? "mafVoted" : ""}">
          <button class="row" data-player="${esc(p.id)}" ${actOk ? "" : "disabled"}>${avatar(p.i, p.photo)}<span class="name"><b>${dead ? icon(Skull, 13) : ""}${esc(p.name)}${p.id === myId ? " · Ты" : ""}${mark ? ` <em class="targetMark">${esc(mark)}</em>` : ""}</b><small>${dead ? "Выбыл" : p.role ? "" : "Игрок"}${totalVotes ? " · Голосов " + totalVotes : ""}</small>${roleTag || effects ? `<span class="cardBadges">${roleTag}${effects}</span>` : ""}${votersHtml}</span>${actOk ? `<span class="aimIcon">${icon(Crosshair, 16)}</span>` : ""}</button>
          ${p.id && p.id !== myId ? `<div class="playerMiniActions"><button type="button" class="icon" data-view-profile="${esc(p.id)}" title="Профиль" aria-label="Профиль ${esc(p.name)}">${icon(Users, 14)}</button>${phase.status < 2 ? `<button type="button" class="icon" data-kick-player="${esc(p.id)}" title="Предложить исключить" aria-label="Исключить ${esc(p.name)}">${icon(Ban, 14)}</button>` : ""}</div>` : ""}
        </div>`;
        }).join("")}</div>
    <p>${canAct ? "Выбери игрока для действия." : phase.status < 2 ? "Ожидаем остальных игроков." : ""}</p>`;
        updateChatStatus();
      }
      function leave() {
        modal(
          "Покинуть комнату?",
          live && phase.status === 3 ? "<p>Выход во время партии может повлиять на результат игры.</p>" : "",
          "Выйти",
          () => {
            if (live) client.send("leaveRoom", { roomId: active.id });
            active = null;
            messages = [];
            dialog.close();
            showPage("lobby");
          }
        );
      }
      function actionOn(id) {
        const target = players.find((p) => p.id === id);
        const current = phase.dayTime;
        if (!active || !target || phase.status !== 3 || !isPlayerActionable(target)) {
          return toast("Ситуация изменилась. Выбери заново.");
        }
        const labelText = current === 3 ? "Голос" : "Ход";
        if (live && client.send("roleAction", { ...address(), playerObjectId: id })) {
          myTargets.set(id, labelText);
          document.body.classList.remove("roster", "typing");
          delete document.body.dataset.phase;
          renderGame();
          renderQuickPlayers();
          toast((current === 3 ? "Голос: " : "Ход: ") + target.name);
        }
      }
      function profile() {
        const s = myStats || {};
        const expPct = s.nextLevelExperience && s.previousLevelExperience != null ? Math.max(
          0,
          Math.min(
            100,
            Math.round(
              (s.experience - s.previousLevelExperience) / Math.max(1, s.nextLevelExperience - s.previousLevelExperience) * 100
            )
          )
        ) : null;
        const roleStatsHtml = s.roleStatistics ? `<div class="roleSummary">${Object.entries(s.roleStatistics).filter(([, n]) => n > 0).map(([id, n]) => `<span>${esc(roles[id] || "№" + id)}: ${n}</span>`).join("")}</div>` : "";
        modal(
          me,
          `<div class="profileHead">
      ${avatar(myAvatar, myPhoto)}
      <div>
        <p><b>Уровень ${level}</b>${s.vip ? " · VIP" : ""}</p>
        <p class="coinLine">${icon(Coins, 14)} ${(coins2.silver ?? 0).toLocaleString("ru")} сер. · ${(coins2.gold ?? 0).toLocaleString("ru")} зол.</p>
      </div>
    </div>
    ${expPct != null ? `<div class="xpBar"><span style="width:${expPct}%"></span></div><small>Опыт: ${s.experience ?? 0} / ${s.nextLevelExperience}</small>` : ""}
    <div class="statStrip">
      <span>Игр: <b>${s.playedGames ?? 0}</b></span>
      <span>Мирных: <b>${s.winsAsPeaceful ?? 0}</b></span>
      <span>Мафии: <b>${s.winsAsMafia ?? 0}</b></span>
      ${s.winsAsKiller != null ? `<span>Маньяк: <b>${s.winsAsKiller}</b></span>` : ""}
      ${s.matchMakingScore != null ? `<span>Кубки: <b>${s.matchMakingScore}</b></span>` : ""}
    </div>
    ${roleStatsHtml}
    <div class="modalShortcuts">
      <button type="button" class="secondary smallBtn" data-action="editProfile">${icon(UserCog, 15)}Профиль</button>
      <button type="button" class="secondary smallBtn" data-action="backpack">${icon(Backpack, 15)}Рюкзак</button>
      <button type="button" class="secondary smallBtn" data-action="market">${icon(ShoppingBag, 15)}Магазин</button>
    </div>`,
          active ? "К игре" : "Выйти из аккаунта",
          () => {
            dialog.close();
            if (!active) {
              save("autoLogin", false);
              disconnected();
            }
          }
        );
      }
      function openEditProfile() {
        client.send("getDefaultPhotos");
        modal(
          "Редактирование профиля",
          `<label>Никнейм<input name="username" value="${esc(me)}" maxlength="24" placeholder="Новый ник"></label>
    <div class="fieldRow">
      <label>Пол<select name="sex">
        <option value="0" ${myStats.sex === 0 ? "selected" : ""}>Мужской</option>
        <option value="1" ${myStats.sex === 1 ? "selected" : ""}>Женский</option>
      </select></label>
      <label>Язык сервера<select name="lang">
        ${SERVER_LANGUAGES.map(([code, name]) => `<option value="${code}" ${myStats.serverLanguage === code ? "selected" : ""}>${name}</option>`).join("")}
      </select></label>
    </div>
    <div class="photoTools">
      <label class="secondary smallBtn uploadLabel">${icon(Upload, 15)}Загрузить фото<input type="file" id="photoUpload" accept="image/*" hidden></label>
      <button type="button" class="secondary smallBtn" data-action="removePhoto">${icon(Trash, 15)}Удалить фото</button>
    </div>
    <div id="defaultPhotosBox" class="defaultPhotos"><small>Загружаем стандартные аватары…</small></div>`,
          "Сохранить",
          (data) => {
            const nextName = String(data.get("username") || "").trim();
            if (nextName && nextName !== me) client.send("setUsername", { username: nextName });
            const sex = Number(data.get("sex"));
            if (sex === 0 || sex === 1) client.send("setSex", { sex });
            const lang = String(data.get("lang") || "");
            if (lang && lang !== myStats.serverLanguage) client.send("setServerLanguage", { language: lang });
            dialog.close();
            toast("Изменения отправлены на сервер.");
          }
        );
        const fileInput = $("#photoUpload");
        if (fileInput) {
          fileInput.onchange = async () => {
            const file = fileInput.files?.[0];
            if (!file) return;
            try {
              const b64 = await fileToBase64(file);
              client.send("uploadPhoto", { file: b64 });
              toast("Фото отправлено на сервер.");
            } catch {
              toast("Не удалось прочитать файл.");
            }
          };
        }
      }
      function renderDefaultPhotos() {
        const box = $("#defaultPhotosBox");
        if (!box) return;
        if (!defaultPhotos.length) {
          box.innerHTML = "<small>Стандартные аватары не найдены.</small>";
          return;
        }
        box.innerHTML = `<div class="picker">${defaultPhotos.map(
          (ph) => `<button type="button" class="defaultPhotoBtn" data-default-photo="${esc(ph)}" title="Выбрать аватар">${avatar(hash(ph) % 16, ph)}</button>`
        ).join("")}</div>`;
      }
      function openBackpack() {
        backpackData = null;
        client.send("getBackpack");
        modal("Рюкзак", '<div id="backpackBody"><p>Загружаем рюкзак…</p></div>', null);
      }
      function renderBackpack() {
        const box = $("#backpackBody");
        if (!box) return;
        if (!backpackData) {
          box.innerHTML = "<p>Загружаем рюкзак…</p>";
          return;
        }
        const activeItems = (backpackData.active || []).map(
          (it) => `<div class="itemRow">
        <div><b>${esc(itemTitle(it.type))}</b><small>Осталось: ${formatDuration(it.secondsLeft)}</small></div>
        ${it.type === 0 ? `<button type="button" class="secondary smallBtn" data-toggle-vip-icon="${esc(it.id)}" data-hidden="${it.params?.["0"] === 1 ? "1" : "0"}">${it.params?.["0"] === 1 ? "Показать значок" : "Скрыть значок"}</button>` : ""}
      </div>`
        ).join("");
        const items = (backpackData.items || []).map((it) => {
          const id = typeof it === "string" ? it : it.bio || it.id;
          const type = typeof it === "object" ? it.itmt ?? it.type : void 0;
          const dur = typeof it === "object" ? formatDuration(it.bid ?? it.seconds) : "";
          return `<div class="itemRow">
        <div><b>${esc(itemTitle(type))}</b>${dur ? `<small>Срок: ${dur}</small>` : ""}</div>
        <div class="rowActions">
          ${id ? `<button type="button" class="secondary smallBtn" data-activate-item="${esc(id)}">Применить</button><button type="button" class="icon" data-remove-item="${esc(id)}" title="Выбросить">${icon(Trash, 15)}</button>` : ""}
        </div>
      </div>`;
        }).join("");
        const activeDecs = (backpackData.bads || []).map(
          (d) => `<div class="itemRow">
        <div><b>${esc(decorationTitle(d.type))}</b><small>Надето · ${formatDuration(d.secondsLeft)}</small></div>
        <button type="button" class="secondary smallBtn" data-unequip-dec="${esc(d.id)}">Снять</button>
      </div>`
        ).join("");
        const decs = (backpackData.bds || []).map(
          (d) => `<div class="itemRow">
        <div><b>${esc(decorationTitle(d.type))}</b><small>${formatDuration(d.seconds)}</small></div>
        <div class="rowActions">
          <button type="button" class="secondary smallBtn" data-equip-dec="${esc(d.id)}">Надеть</button>
          <button type="button" class="icon" data-remove-dec="${esc(d.id)}" title="Выбросить">${icon(Trash, 15)}</button>
        </div>
      </div>`
        ).join("");
        box.innerHTML = `
    <p class="coinLine">${icon(Backpack, 14)} Размер рюкзака: ${backpackData.size ?? "—"}</p>
    ${activeItems || activeDecs ? `<h3>Активные</h3><div class="itemList">${activeItems}${activeDecs}</div>` : ""}
    <h3>Предметы</h3><div class="itemList">${items || "<small>Пусто</small>"}</div>
    <h3>Украшения</h3><div class="itemList">${decs || "<small>Пусто</small>"}</div>`;
      }
      function openMarket(giftFor = "") {
        marketGiftUser = giftFor;
        marketData = null;
        if (giftFor) client.send("getMarketFor", { billingType: 1, user: giftFor, language: "RUS" });
        else client.send("getMarket", { billingType: 1, language: "RUS" });
        modal(giftFor ? `Магазин (подарок: ${giftFor})` : "Магазин", '<div id="marketBody"><p>Загружаем магазин…</p></div>', null);
      }
      function renderMarket() {
        const box = $("#marketBody");
        if (!box) return;
        if (!marketData) {
          box.innerHTML = "<p>Загружаем магазин…</p>";
          return;
        }
        const acc = marketData.account || coins2;
        const itemsHtml = (marketData.items || []).map(({ item, offers }) => {
          const list = (offers || []).map(
            (o) => `<button type="button" class="secondary smallBtn" data-buy-item="${item.id}" data-offer="${o.id}">${formatDuration(o.seconds)} · ${formatCoin(o.price, o.coin)}</button>`
          ).join("");
          return `<div class="itemRow stackRow"><div><b>${esc(itemTitle(item.type))}</b>${formatParams(item.params) ? `<small>${esc(formatParams(item.params))}</small>` : ""}</div><div class="offerRow">${list || "<small>Нет предложений</small>"}</div></div>`;
        }).join("");
        const decsHtml = (marketData.decorations || []).map(({ decoration: decoration2, offers }) => {
          const list = (offers || []).map(
            (o) => `<button type="button" class="secondary smallBtn" data-buy-dec="${decoration2.id}" data-offer="${o.id}">${formatDuration(o.seconds)} · ${formatCoin(o.price, o.coin)}</button>`
          ).join("");
          return `<div class="itemRow stackRow"><div><b>${esc(decorationTitle(decoration2.type))}</b></div><div class="offerRow">${list || "<small>Нет предложений</small>"}</div></div>`;
        }).join("");
        const silverHtml = (marketData.silverPacks || []).map(
          (p) => `<div class="itemRow"><div><b>${(p.coins ?? 0).toLocaleString("ru")} серебра</b></div><button type="button" class="secondary smallBtn" data-buy-silver="${esc(p.productId)}">${formatCoin(p.price, 1)}</button></div>`
        ).join("");
        const billingHtml = (marketData.billing || []).map((b) => {
          const href = safeExternalUrl(b.url);
          return `<div class="itemRow"><div><b>${esc(b.title || `${b.coins ?? ""} монет`)}</b>${b.description ? `<small>${esc(b.description)}</small>` : ""}</div>${href ? `<a class="secondary smallBtn" href="${esc(href)}" target="_blank" rel="noopener">${esc(b.priceText || "Купить")}</a>` : `<small>${esc(b.priceText || "")}</small>`}</div>`;
        }).join("");
        box.innerHTML = `
    <div class="marketTop">
      <span class="coinLine">${icon(Coins, 14)} ${(acc.silver ?? 0).toLocaleString("ru")} сер. · ${(acc.gold ?? 0).toLocaleString("ru")} зол.</span>
      <form id="marketGiftForm" class="giftForm"><input name="user" placeholder="Подарок по нику" value="${esc(marketGiftUser)}" maxlength="24"><button type="submit" class="secondary smallBtn">Открыть</button></form>
    </div>
    ${itemsHtml ? `<h3>Предметы</h3><div class="itemList">${itemsHtml}</div>` : ""}
    ${decsHtml ? `<h3>Украшения</h3><div class="itemList">${decsHtml}</div>` : ""}
    ${silverHtml ? `<h3>Пакеты серебра</h3><div class="itemList">${silverHtml}</div>` : ""}
    ${billingHtml ? `<h3>Пополнение</h3><div class="itemList">${billingHtml}</div>` : ""}`;
        const gf = $("#marketGiftForm");
        if (gf) {
          gf.onsubmit = (e) => {
            e.preventDefault();
            const user = String(new FormData(gf).get("user") || "").trim();
            openMarket(user);
          };
        }
      }
      function openRatings() {
        ratingUsers = [];
        client.send("getRating", { type: ratingType, mode: ratingMode });
        modal("Рейтинг", '<div id="ratingsBody"><p>Загружаем рейтинг…</p></div>', null);
      }
      function renderRatings() {
        const box = $("#ratingsBody");
        if (!box) return;
        const typeTabs = `<div class="subTabs">${RATING_TYPES.map(([k, label2]) => `<button type="button" data-rating-type="${k}" class="${ratingType === k ? "on" : ""}">${label2}</button>`).join("")}</div>`;
        const modeTabs = `<div class="subTabs compactTabs">${RATING_MODES.map(([k, label2]) => `<button type="button" data-rating-mode="${k}" class="${ratingMode === k ? "on" : ""}">${label2}</button>`).join("")}</div>`;
        const list = ratingUsers.length ? ratingUsers.map(
          (u, idx) => `<button type="button" class="itemRow ratingRow" data-view-profile="${esc(u.playerObjectId || "")}">
            <span class="rankNum">#${idx + 1}</span>
            ${avatar(hash(u.username || idx) % 16, u.photo)}
            <span class="name"><b>${esc(u.username || "Игрок")}</b><small>${u.isOnline ? "В сети" : ""}</small></span>
            <b class="ratingVal">${esc(ratingValueLabel(ratingType, u.value))}</b>
          </button>`
        ).join("") : "<p>Нет данных для этого рейтинга.</p>";
        box.innerHTML = `${typeTabs}${modeTabs}<div class="itemList">${list}</div>`;
      }
      function openMatchmaking() {
        client.send("getMatchmakingStatus");
        client.send("getMatchmakingOnline", { playersAmount: mmPlayersAmount });
        modal("Соревновательная игра", '<div id="mmBody"><p>Загружаем статус…</p></div>', null);
      }
      function renderMatchmaking() {
        const box = $("#mmBody");
        if (!box) return;
        if (mmBanned) {
          box.innerHTML = `<p class="error">Поиск временно заблокирован. Осталось: ${formatDuration(mmBanned.seconds)}.</p>`;
          return;
        }
        if (mmAccept) {
          box.innerHTML = `<div class="mmCard"><h3>Игра найдена!</h3><p>Время на принятие: <b>${mmAccept.secondsLeft ?? "—"} с</b> · Приняли: <b>${mmAccept.accepted ?? 0}</b></p><button type="button" class="primary" data-action="mmAccept">Принять игру</button></div>`;
          return;
        }
        if (mmRoles) {
          const selected = new Set(mmRoles.selected || []);
          box.innerHTML = `<div class="mmCard"><h3>Выбор ролей (${mmRoles.secondsLeft ?? "—"} с)</h3>
      <div class="roleGrid">${EXTRA_ROLE_IDS.map((id) => `<button type="button" class="secondary smallBtn ${selected.has(id) ? "onRole" : ""}" data-mm-role="${id}">${esc(roles[id])} (${mmRoleCounts[id] ?? 0})</button>`).join("")}</div></div>`;
          return;
        }
        const energy = mmStatus?.energy;
        const buckets = mmStatus?.buckets?.length ? mmStatus.buckets.map((b) => b.players) : [8, 10, 12];
        if (!buckets.includes(mmPlayersAmount)) mmPlayersAmount = buckets[0];
        box.innerHTML = `<div class="mmCard">
    <div class="statStrip">
      ${mmOnline != null ? `<span>В очереди: <b>${mmOnline}</b></span>` : ""}
      ${energy ? `<span>${icon(Zap, 14)} Энергия: <b>${energy.current}/${energy.maxFree}</b></span>` : ""}
    </div>
    ${mmStatus?.inRoom ? `<button type="button" class="secondary" data-action="mmReturn">Вернуться в игру</button>` : ""}
    <div class="subTabs compactTabs">${buckets.map((n) => `<button type="button" data-mm-size="${n}" class="${mmPlayersAmount === n ? "on" : ""}">${n} игроков</button>`).join("")}</div>
    ${mmSearching ? `<p>Идёт поиск игры…</p><button type="button" class="secondary" data-action="mmStop">Остановить поиск</button>` : `<button type="button" class="primary" data-action="mmStart">${icon(Swords, 16)}Найти игру</button>`}
  </div>`;
      }
      function openInviteFriends() {
        inviteList = [];
        client.send("getInviteList");
        modal("Пригласить друзей", '<div id="inviteBody"><p>Загружаем список…</p></div>', null);
      }
      function renderInviteList() {
        const box = $("#inviteBody");
        if (!box) return;
        if (!inviteList.length) {
          box.innerHTML = "<p>Нет друзей, доступных для приглашения.</p>";
          return;
        }
        box.innerHTML = `<div class="itemList">${inviteList.map(
          (f) => `<div class="itemRow">
        <div class="friendMain">${avatar(hash(f.username || "") % 16, f.photo)}<span class="name"><b>${esc(f.username || "Друг")}</b><small>${f.isOnline ? "В сети" : "Не в сети"}</small></span></div>
        <button type="button" class="secondary smallBtn" data-invite-id="${esc(f.playerObjectId || "")}" ${f.invited ? "disabled" : ""}>${f.invited ? "Приглашён" : "Пригласить"}</button>
      </div>`
        ).join("")}</div>`;
      }
      function openUserProfile(playerObjectId) {
        if (!playerObjectId) return;
        viewedProfile = null;
        client.send("getUserProfile", { playerObjectId });
        modal("Профиль игрока", '<div id="userProfileBody"><p>Загружаем профиль…</p></div>', null);
      }
      function renderUserProfile() {
        const box = $("#userProfileBody");
        if (!box || !viewedProfile) return;
        const u = viewedProfile.user || {};
        const flag = viewedProfile.friendshipFlag;
        const fid = viewedProfile.friendship?.o || viewedProfile.friendship?.id;
        const pid = u.playerObjectId || "";
        box.innerHTML = `<div class="profileHead">
    ${avatar(hash(u.username || "") % 16, u.photo)}
    <div>
      <h3>${esc(u.username || "Игрок")}</h3>
      <p>Уровень ${u.level ?? 1}${u.vip ? " · VIP" : ""}${u.isOnline ? " · В сети" : " · Не в сети"}</p>
    </div>
  </div>
  <div class="statStrip">
    <span>Игр: <b>${u.playedGames ?? 0}</b></span>
    <span>Мирных: <b>${u.winsAsPeaceful ?? 0}</b></span>
    <span>Мафии: <b>${u.winsAsMafia ?? 0}</b></span>
    ${u.matchMakingScore != null ? `<span>Кубки: <b>${u.matchMakingScore}</b></span>` : ""}
  </div>
  <div class="modalShortcuts">
    ${pid && pid !== myId ? flag === 3 ? `<button type="button" class="secondary smallBtn" data-remove-friend="${esc(u.objectId || pid)}">${icon(UserMinus, 15)}Удалить</button>` : `<button type="button" class="secondary smallBtn" data-add-friend="${esc(u.objectId || pid)}">${icon(UserPlus, 15)}${flag === 1 ? "Заявка отправлена" : flag === 2 ? "Принять заявку" : "В друзья"}</button>` : ""}
    ${fid ? `<button type="button" class="secondary smallBtn" data-pm="${esc(fid)}" data-pm-name="${esc(u.username || "Игрок")}">${icon(Mail, 15)}Написать</button>` : ""}
    ${viewedProfile.room?.id ? `<button type="button" class="secondary smallBtn" data-join-room="${esc(viewedProfile.room.id)}">В комнату</button>` : ""}
  </div>`;
      }
      function settings() {
        modal(
          "Настройки",
          `<label>Тема оформления<select id="themeSelect">${THEMES.map(([id, label2]) => `<option value="${id}" ${theme === id ? "selected" : ""}>${label2}</option>`).join("")}</select></label>
    <label><input id="clearChat" type="checkbox" ${clearChatOnStart ? "checked" : ""}> Очищать чат после начала игры</label>
    <label><input id="compact" type="checkbox" ${document.body.classList.contains("compact") ? "checked" : ""}> Компактный список комнат</label>
    <a target="_blank" rel="noopener" href="status.html">Диагностика подключения ↗</a>`,
          "Готово",
          () => {
            const nextTheme = $("#themeSelect").value;
            save("theme", nextTheme);
            applyTheme(nextTheme);
            clearChatOnStart = $("#clearChat").checked;
            save("clearChatOnStart", clearChatOnStart);
            save("compact", $("#compact").checked);
            document.body.classList.toggle("compact", $("#compact").checked);
            dialog.close();
            render();
          }
        );
      }
      function toggleChat() {
        if (live && !active) {
          showPage(page === "chat" ? "lobby" : "chat");
          return;
        }
        if (wide && document.fullscreenElement) document.exitFullscreen().catch(() => {
        });
        document.body.classList.remove("roster", "typing");
        delete document.body.dataset.phase;
        wide = !wide;
        document.body.classList.toggle("expanded", wide);
        renderChat();
      }
      var actions = {
        noRoles: () => {
          noRoles = !noRoles;
          save("noRoles", noRoles);
          renderList();
        },
        refresh: () => fetchRooms(),
        profile,
        editProfile: openEditProfile,
        removePhoto: () => {
          if (!confirm("Удалить текущее фото профиля?")) return;
          client.send("removePhoto");
        },
        backpack: openBackpack,
        market: () => openMarket(""),
        ratings: openRatings,
        matchmaking: openMatchmaking,
        inviteFriends: openInviteFriends,
        giveUp: () => {
          if (!active) return;
          if (playersStat && playersStat.canGiveUp === false) {
            return toast("Сейчас нельзя сдаться — сервер пока не разрешает.");
          }
          modal(
            "Сдаться?",
            "<p>Персонаж выбудет из текущей партии.</p>",
            "Сдаться",
            () => {
              dialog.close();
              if (!active) return;
              if (client.send("giveUp", { roomId: active.id })) {
                toast("Запрос на сдачу отправлен.");
              } else {
                toast("Нет соединения с сервером.");
              }
            }
          );
        },
        closePm: () => {
          pmChat = null;
          pmMessages = [];
          pmTyping = false;
          renderChat();
        },
        mmStart: () => {
          client.send("startMatchmakingSearch", { playersAmount: mmPlayersAmount });
          mmSearching = true;
          renderMatchmaking();
        },
        mmStop: () => {
          client.send("stopMatchmakingSearch");
          mmSearching = false;
          renderMatchmaking();
        },
        mmAccept: () => {
          client.send("acceptMatchmakingGame");
        },
        mmReturn: () => {
          client.send("returnToMatchmakingRoom");
        },
        settings,
        create,
        leave,
        chat: toggleChat,
        players: () => document.body.classList.toggle("roster"),
        fullscreen: async () => {
          try {
            if (document.fullscreenElement) await document.exitFullscreen();
            else await document.documentElement.requestFullscreen();
          } catch {
            toast("Браузер не разрешил полноэкранный режим.");
          }
        },
        down: scrollDown,
        close: () => dialog.close(),
        info: () => modal(
          "Mafia Online",
          `<p>Сервер игры · ${esc(host)}</p><p>Ники, фотографии и события поступают из Mafia Online. Если фото недоступно, появится запасной портрет.</p>`,
          "Понятно",
          () => dialog.close()
        ),
        quick: () => {
          const r = filtered().filter((r2) => available(r2) && !r2.password && !r2.vip && r2.minLevel <= level).sort((a, b) => b.playersNum - a.playersNum)[0];
          if (r) details(r);
          else toast("Нет свободных комнат с такими фильтрами.");
        },
        filter: () => modal(
          "Фильтры",
          `<label>Сортировка<select name="sort">${Object.entries({
            default: "По умолчанию",
            count: "По числу игроков",
            level: "По уровню"
          }).map(([v, n]) => `<option value="${v}" ${sort === v ? "selected" : ""}>${n}</option>`).join(
            ""
          )}</select></label><label><input type="checkbox" name="open" ${unlocked ? "checked" : ""}> Только без пароля</label>
      <label><input type="checkbox" name="noRoles" ${noRoles ? "checked" : ""}> Без ролей</label>
      <small>Без дополнительных ролей. Мирные, шериф и мафия остаются.</small>`,
          "Применить",
          (d) => {
            sort = d.get("sort");
            unlocked = d.has("open");
            noRoles = d.has("noRoles");
            save("noRoles", noRoles);
            if (unlocked && filter === "locked") filter = "all";
            dialog.close();
            render();
          }
        ),
        emoji: () => {
          if ($(".emoji")) return $(".emoji").remove();
          $("#compose").insertAdjacentHTML(
            "beforeend",
            `<div class="emoji">${["😀", "😂", "😎", "🤔", "👀", "❤️", "🔥", "👍"].map((e) => `<button type="button" data-emoji="${e}">${e}</button>`).join("")}</div>`
          );
        }
      };
      document.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!live || !b || b.disabled || pending) return;
        const d = b.dataset;
        if (d.action) actions[d.action]();
        if (d.mention) mention($("#compose input"), d.mention);
        if (d.go) showPage(d.go);
        if (d.filter) {
          filter = d.filter;
          if (filter === "locked") {
            unlocked = false;
          }
          renderList();
        }
        if (d.room) details(filtered().find((r) => r.id === d.room));
        if (d.star) {
          const set = new Set(stars());
          if (set.has(d.star)) set.delete(d.star);
          else set.add(d.star);
          save(key("stars"), [...set]);
          renderList();
        }
        if (d.pick) {
          $(".chosen").classList.remove("chosen");
          b.classList.add("chosen");
        }
        if (d.emoji) {
          const f = $("#compose input");
          if (f.value.length + d.emoji.length <= 200)
            f.setRangeText(d.emoji, f.selectionStart, f.selectionEnd, "end");
          $(".emoji").remove();
          f.focus();
        }
        if (d.player) actionOn(d.player);
        if (d.friendsTab) {
          friendsTab = d.friendsTab;
          if (friendsTab === "requests") {
            expectingSentRequests = true;
            client.send("getSentFriendRequests");
          }
          renderFriends();
        }
        if (d.pm) {
          pmChat = { friendshipId: d.pm, name: d.pmName || "Личный чат" };
          pmMessages = [];
          pmTyping = false;
          client.send("openPrivateChat", { friendshipId: d.pm });
          client.send("acceptPrivateMessages", { friendshipId: d.pm });
          if (dialog.open) dialog.close();
          renderChat();
        }
        if (d.delPm && pmChat) {
          client.send("removePrivateMessage", { friendshipId: pmChat.friendshipId, messageId: d.delPm });
        }
        if (d.addFriend) {
          client.send("addFriend", { userObjectId: d.addFriend });
          toast("Заявка в друзья отправлена.");
        }
        if (d.removeFriend) {
          if (confirm("Удалить из друзей или отменить заявку?")) {
            client.send("removeFriend", { userObjectId: d.removeFriend });
          }
        }
        if (d.viewProfile) openUserProfile(d.viewProfile);
        if (d.dismissInvite) {
          client.send("removeInvite", { roomId: d.dismissInvite });
          const r = rooms.find((x) => x.id === d.dismissInvite);
          if (r) r.invited = false;
          renderList();
        }
        if (d.kickPlayer && active) {
          client.send("kickUser", { roomId: active.id, playerObjectId: d.kickPlayer });
        }
        if (d.voteKick != null && active) {
          client.send("voteKick", { roomId: active.id, vote: d.voteKick === "1" });
          kickVote = null;
          renderGame();
        }
        if (d.inviteId) {
          client.send("inviteFriend", { playerObjectId: d.inviteId });
          b.disabled = true;
          b.textContent = "Приглашён";
        }
        if (d.defaultPhoto && myId) {
          client.send("setDefaultPhoto", { photo: d.defaultPhoto, playerObjectId: myId });
          myPhoto = d.defaultPhoto;
          toast("Аватар обновлён.");
        }
        if (d.activateItem) client.send("activateBackpackItem", { item: { itemId: d.activateItem } });
        if (d.removeItem && confirm("Выбросить предмет?"))
          client.send("removeBackpackItem", { item: { itemId: d.removeItem } });
        if (d.toggleVipIcon) {
          const next = d.hidden === "1" ? 0 : 1;
          client.send("updateBackpackItem", { item: { itemId: d.toggleVipIcon, params: { 0: next } } });
        }
        if (d.equipDec) client.send("activateBackpackDecoration", { item: { itemId: d.equipDec } });
        if (d.unequipDec) client.send("removeActiveDecoration", { item: { itemId: d.unequipDec } });
        if (d.removeDec && confirm("Выбросить украшение?"))
          client.send("removeBackpackDecoration", { item: { itemId: d.removeDec } });
        if (d.buyItem) {
          client.send("buyMarketItem", {
            purchase: { itemId: Number(d.buyItem), offerId: Number(d.offer), params: {} }
          });
        }
        if (d.buyDec) {
          client.send("buyMarketDecoration", {
            purchase: { decorationId: Number(d.buyDec), offerId: Number(d.offer), params: {} }
          });
        }
        if (d.buySilver) client.send("buySilverPack", { productId: d.buySilver });
        if (d.ratingType) {
          ratingType = d.ratingType;
          client.send("getRating", { type: ratingType, mode: ratingMode });
          renderRatings();
        }
        if (d.ratingMode) {
          ratingMode = d.ratingMode;
          client.send("getRating", { type: ratingType, mode: ratingMode });
          renderRatings();
        }
        if (d.mmSize) {
          mmPlayersAmount = Number(d.mmSize);
          client.send("getMatchmakingOnline", { playersAmount: mmPlayersAmount });
          renderMatchmaking();
        }
        if (d.mmRole) {
          const roleId = Number(d.mmRole);
          const selected = new Set(mmRoles?.selected || []);
          if (selected.has(roleId)) {
            client.send("unselectMatchmakingRole", { role: roleId });
            selected.delete(roleId);
          } else {
            client.send("selectMatchmakingRole", { role: roleId });
            selected.add(roleId);
          }
          if (mmRoles) mmRoles.selected = [...selected];
          renderMatchmaking();
        }
        if (d.joinRoom) {
          const found = rooms.find((x) => x.id === d.joinRoom);
          if (found) details(found);
          else toast("Комната не найдена в списке.");
        }
      });
      dialog.oncancel = (e) => {
        if (pending) e.preventDefault();
      };
      document.addEventListener("keydown", (e) => {
        if (e.key !== "Escape" || dialog.open || document.fullscreenElement) return;
        if (document.body.classList.contains("roster")) document.body.classList.remove("roster");
        else if (wide || page === "chat") toggleChat();
      });
      function disconnected(error) {
        client.close();
        stopLoading();
        clearTimeout(waitTimer);
        live = false;
        pending = null;
        active = null;
        myId = void 0;
        me = "";
        host = "";
        level = 1;
        dialog.onclose = null;
        dialog.close();
        rooms = [];
        messages = [];
        totalChat = void 0;
        friends = [];
        friendRequests = [];
        sentRequests = [];
        searchUsers = [];
        friendsTab = "list";
        searchUserQuery = "";
        pmChat = null;
        pmMessages = [];
        pmTyping = false;
        myStats = {};
        coins2 = { gold: 0, silver: 0 };
        newPmCount = 0;
        friendReqCount = 0;
        roomRoleCounts = null;
        playersStat = null;
        kickVote = null;
        lastReward = null;
        myTargets.clear();
        phaseVotes.clear();
        expectingSentRequests = false;
        previewRoomId = null;
        previewPlayers = null;
        inviteList = [];
        viewedProfile = null;
        defaultPhotos = [];
        backpackData = null;
        marketData = null;
        mmStatus = null;
        mmOnline = null;
        mmSearching = false;
        mmAccept = null;
        mmRoles = null;
        mmRoleCounts = {};
        mmBanned = null;
        phase = {};
        wide = false;
        page = "lobby";
        players = [];
        loading = false;
        login(error);
      }
      function normalize(r) {
        return {
          ...r,
          password: !!r.password,
          playersNum: r.playersNum ?? 0,
          maxPlayers: r.maxPlayers ?? 0,
          minLevel: r.minLevel ?? 1,
          title: r.title || "Без названия",
          status: r.status ?? 0
        };
      }
      function asPlayer(item) {
        const u = item.user?.playerUser || item.user || item.playerUser || item;
        const name = u.username || "Игрок", id = u.playerObjectId || item.playerObjectId;
        const photo = keepPhoto(id, u.photo || item.photo) || u.photo || item.photo;
        const mine = !!id && id === myId;
        return { id, name, photo: photo || (mine ? myPhoto : void 0), i: mine ? myAvatar : hash(name) % 16 };
      }
      function updatePlayers(items) {
        for (const entry of items || []) {
          const match = players.find((p) => p.id && p.id === entry.playerObjectId);
          if (!match) continue;
          const wasAlive = match.alive !== false;
          if (match.id === myId && phase.status === 3 && entry.affectedByRoles) {
            for (const role of entry.affectedByRoles) {
              if (![2, 3, 4, 5, 9, 11].includes(role) || match.affectedByRoles?.includes(role)) continue;
              post({ text: "Ночной визит · " + roles[role] }, true, true);
              feed();
            }
          }
          for (const [k, v] of Object.entries(entry)) if (v != null) match[k] = v;
          if (wasAlive && entry.alive === false && match.role) {
            post({ text: `[${match.name}] выбыл · ${roles[match.role] || ""}` }, true, true);
            feed();
          }
        }
      }
      var sequence = 0;
      function signature(m) {
        if (m.id) return "id-" + m.id;
        return JSON.stringify([m.type, m.user?.playerObjectId, m.user?.username, m.text, m.targets, m.sticker]);
      }
      function post(m, now = false, derived = false) {
        if (m.id && messages.some((row) => row.serverId === m.id)) return;
        const parsedAuthor = m.user ? asPlayer(m.user) : void 0;
        const entry = chatEntry(
          m,
          parsedAuthor,
          (id) => players.find((p) => p.id === id)?.name
        );
        if (!entry) return;
        if (parsedAuthor?.id) entry.playerId = parsedAuthor.id;
        recordVote(m, parsedAuthor);
        const stamp = Date.now();
        if (now && entry.system && messages.slice(-12).some(
          (row) => row.system && row.text === entry.text && row.derived !== derived && stamp - row.stamp < 3500
        ))
          return;
        messages.push({
          ...entry,
          signature: signature(m),
          seq: ++sequence,
          derived,
          stamp,
          serverId: m.id,
          time: now ? clock(stamp) : ""
        });
        if (messages.length > 200) messages.shift();
      }
      function announce(type, name) {
        post({ type, user: name ? { username: name } : void 0 }, true, true);
        feed();
      }
      var joinErrors = {
        roomPasswordWrong: "Неверный пароль комнаты.",
        gameAlreadyStarted: "Партия уже началась.",
        userInAnotherRoom: "Ты уже в другой комнате.",
        userDoubleAccount: "Сервер отклонил повторный вход из одной сети.",
        userLevelNotEnough: "Недостаточный уровень.",
        userKicked: "Доступ в комнату закрыт.",
        roomFull: "Свободных мест нет.",
        userNotVip: "Нужен VIP."
      };
      function receive(name, d) {
        if (name === "recovering") {
          stopLoading();
          live = false;
          rooms = [];
          friends = [];
          messages = [];
          myId = void 0;
          login("Вход был подтверждён, но связь прервалась. Повторяем подключение один раз. " + d.diagnostic);
          signing(true);
          return;
        }
        if (name === "userProfile" && checkingProfile && inLobby()) {
          checkingProfile = false;
          fetchRooms(4);
          return;
        }
        if (name === "roomsInvalid") {
          if (loading) invalidList = true;
          return;
        }
        if (name === "signedIn") {
          live = true;
          const shouldAuto = !!pendingSave || !!selectedId;
          rememberConfirmed(d);
          if (shouldAuto) save("autoLogin", true);
          loginForm.reset();
          identity.value = password.value = "";
          document.body.classList.remove("signedOut");
          me = d.username || "Игрок";
          myId = void 0;
          rooms = [];
          friends = [];
          messages = [];
          totalChat = void 0;
          stopLoading();
          page = "lobby";
          wide = false;
          resetFilters();
          dialog.onclose = null;
          dialog.close();
          render();
          client.send("addClientToDashboard");
          fetchRooms();
          return;
        }
        if (name === "dashboard") {
          const db = d.dashboard;
          const u = db.user;
          me = u.username || me;
          level = u.level ?? 1;
          myId = u.playerObjectId ?? myId;
          myPhoto = keepPhoto(myId, u.photo) || u.photo || myPhoto;
          myStats = { ...myStats, ...u };
          if (db.coins) coins2 = { ...coins2, ...db.coins };
          if (db.friendshipRequests != null) friendReqCount = Number(db.friendshipRequests) || 0;
          if (db.newMessages != null) newPmCount = Number(db.newMessages) || 0;
          if (profileTarget) {
            const name2 = me, photo = photoUrl(myPhoto);
            accountWrite = profileTarget.then((id) => id && updateProfile(id, name2, photo)).catch(() => toast("Не удалось обновить сохранённый профиль."));
            profileTarget = void 0;
          }
          if (waitingProfile && inLobby()) fetchRooms();
          if (page !== "chat" && !active) render();
          return;
        }
        if (name === "userProfile") {
          viewedProfile = d.profile;
          renderUserProfile();
          return;
        }
        if (name === "usernameSet") {
          if (d.username) me = d.username;
          toast("Никнейм изменён.");
          render();
          return;
        }
        if (name === "usernameWrongSymbols") return toast("Никнейм содержит недопустимые символы.");
        if (name === "usernameExists") return toast("Этот никнейм уже занят.");
        if (name === "usernameOutOfBounds") return toast("Неподходящая длина никнейма.");
        if (name === "usernameEmpty") return toast("Никнейм не может быть пустым.");
        if (name === "usernameNoCoins") return toast("Недостаточно монет для смены ника.");
        if (name === "photoRemoved") {
          myPhoto = "";
          toast("Фото профиля удалено.");
          render();
          return;
        }
        if (name === "defaultPhotos") {
          defaultPhotos = d.photos?.ids || [];
          renderDefaultPhotos();
          return;
        }
        if (name === "defaultPhotoSet") {
          toast("Аватар сохранён.");
          render();
          return;
        }
        if (name === "wrongFileType") return toast("Неподдерживаемый формат файла.");
        if (name === "serverLanguageSet") return toast("Язык сервера обновлён.");
        if (name === "serverLanguageTimeError")
          return toast(`Сменить язык можно через ${formatDuration(d.time)}.`);
        if (name === "playersInRoom" && previewRoomId) {
          previewPlayers = d.players || [];
          renderRoomPreview();
          return;
        }
        if (name === "inviteList") {
          inviteList = d.friends || [];
          renderInviteList();
          return;
        }
        if (name === "friendInvited") return toast("Приглашение отправлено.");
        if (name === "inviteNeedsVip") return toast("Приглашать друзей может только VIP.");
        if (name === "searchResults") {
          searchUsers = (d.users || []).map((u) => ({ ...asPlayer(u), online: u.isOnline }));
          if (page === "friends") renderFriends();
          return;
        }
        if (name === "friendAdded") {
          toast("Друг добавлен / заявка принята.");
          client.send("addClientToFriendsList");
          return;
        }
        if (name === "friendRemoved") {
          toast("Удалено из друзей.");
          client.send("addClientToFriendsList");
          return;
        }
        if (name === "friendshipListFull") return toast(`Список друзей полон (макс. ${d.limit}).`);
        if (name === "privateChatMessages" && pmChat) {
          pmMessages = d.messages || [];
          renderPmFeed(true);
          return;
        }
        if (name === "privateChatMessage" && pmChat) {
          pmMessages.push(d.message);
          pmTyping = false;
          renderPmFeed();
          return;
        }
        if (name === "privateMessageRemoved" && pmChat) {
          pmMessages = pmMessages.filter((m) => m.id !== d.messageId);
          renderPmFeed();
          return;
        }
        if (name === "privateTypingStarted" && pmChat) {
          pmTyping = true;
          const el = $("aside .livePhase");
          if (el) el.textContent = "Печатает…";
          return;
        }
        if (name === "privateTypingStopped" && pmChat) {
          pmTyping = false;
          const el = $("aside .livePhase");
          if (el) el.textContent = "";
          return;
        }
        if (name === "backpack") {
          backpackData = d.backpack;
          renderBackpack();
          return;
        }
        if ([
          "backpackItemActivated",
          "backpackDecorationActivated",
          "backpackDecorationRemoved",
          "backpackActiveDecorationRemoved",
          "backpackItemUpdated",
          "backpackItemRemoved"
        ].includes(name)) {
          toast("Рюкзак обновлён.");
          client.send("getBackpack");
          return;
        }
        if (name === "market" || name === "marketFor") {
          marketData = d.market;
          if (d.market?.account) coins2 = { ...coins2, ...d.market.account };
          renderMarket();
          return;
        }
        if (name === "marketItemBought") {
          if (d.account) coins2 = { ...coins2, ...d.account };
          toast(`Куплено: ${d.title || "предмет"}.`);
          renderMarket();
          return;
        }
        if (name === "marketDecorationBought") {
          if (d.account) coins2 = { ...coins2, ...d.account };
          toast("Украшение куплено.");
          renderMarket();
          return;
        }
        if (name === "backpackFull") return toast(`Рюкзак полон (${d.amount ?? ""}/${d.size ?? ""}).`);
        if (name === "rating") {
          ratingUsers = d.users || [];
          renderRatings();
          return;
        }
        if (name === "matchmakingOnline") {
          mmOnline = d.online;
          renderMatchmaking();
          return;
        }
        if (name === "matchmakingStatus") {
          mmStatus = d.status;
          mmBanned = null;
          renderMatchmaking();
          return;
        }
        if (name === "matchmakingInLine") {
          mmSearching = true;
          renderMatchmaking();
          return;
        }
        if (name === "matchmakingStopped") {
          mmSearching = false;
          renderMatchmaking();
          return;
        }
        if (name === "matchmakingAccept") {
          mmSearching = false;
          mmAccept = { secondsLeft: d.secondsLeft, accepted: d.accepted };
          renderMatchmaking();
          return;
        }
        if (name === "matchmakingAccepted" && mmAccept) {
          mmAccept.accepted = d.accepted;
          renderMatchmaking();
          return;
        }
        if (name === "matchmakingAcceptedByMe") {
          toast("Вы приняли игру. Ждём остальных…");
          return;
        }
        if (name === "matchmakingNotAccepted") {
          mmAccept = null;
          mmSearching = false;
          toast("Не все игроки приняли игру.");
          renderMatchmaking();
          return;
        }
        if (name === "matchmakingNoEnergy") {
          mmSearching = false;
          toast("Недостаточно энергии для соревновательной игры.");
          renderMatchmaking();
          return;
        }
        if (name === "matchmakingLevelTooLow") {
          mmSearching = false;
          toast(`Нужен минимум ${d.level ?? ""} уровень.`);
          renderMatchmaking();
          return;
        }
        if (name === "matchmakingRoles") {
          mmAccept = null;
          mmRoles = { secondsLeft: d.secondsLeft, selected: d.selected || [] };
          renderMatchmaking();
          return;
        }
        if (name === "matchmakingRoleCounts") {
          mmRoleCounts = d.counts || {};
          renderMatchmaking();
          return;
        }
        if (name === "matchmakingRoom") {
          mmAccept = mmRoles = null;
          mmSearching = false;
          const room = normalize({ id: d.room.id, roles: d.room.roles || [], title: "Соревновательная" });
          startRoom(room);
          return;
        }
        if (name === "matchmakingBanned") {
          mmSearching = false;
          mmBanned = { reason: d.reason, seconds: d.seconds };
          renderMatchmaking();
          return;
        }
        if (pending && joinErrors[name]) {
          clearTimeout(waitTimer);
          pending = null;
          $("#modal .error").textContent = joinErrors[name];
          $("#modal .primary").disabled = false;
          $("#modal .primary").textContent = "Повторить";
          if (inLobby()) fetchRooms();
          return;
        }
        if (pending && (name === "roomEntered" || name === "roomCreated" || name === "roomStatistics")) {
          const next = normalize({ ...pending, ...d.room });
          if (!next.id) return disconnected("Сервер не сообщил номер комнаты.");
          startRoom(next);
        }
        if (name === "friendshipList") {
          const entries = d.list?.entries || [];
          const parsedFriends = [];
          const parsedIncoming = [];
          const parsedSent = [];
          for (const f of entries) {
            if (f.accepted === 0) {
              if (f.user) parsedIncoming.push({ ...asPlayer(f.user), friendshipId: f.id });
              else if (f.friend) parsedSent.push({ ...asPlayer(f.friend), friendshipId: f.id });
            } else {
              const u = f.friend || f.user || {};
              parsedFriends.push({
                ...asPlayer(u),
                online: u.isOnline,
                friendshipId: f.id,
                newMessages: f.newMessages || 0,
                room: f.room
              });
            }
          }
          if (expectingSentRequests && !parsedFriends.length && !parsedIncoming.length) {
            sentRequests = parsedSent;
            expectingSentRequests = false;
          } else {
            friends = parsedFriends;
            friendRequests = parsedIncoming;
            if (parsedSent.length) sentRequests = parsedSent;
            expectingSentRequests = false;
          }
          if (page === "friends" && !active) renderFriends();
          return;
        }
        if (active || page === "chat") {
          if (name === "chatMessages") {
            messages = [];
            d.messages.forEach((m) => post(m));
            feed(true);
            return;
          }
          if (name === "chatMessage") {
            if (clearChatOnStart && active && d.message?.type === 4) {
              messages = [];
            }
            post(d.message, true);
            feed();
            if (active && [10, 14, 27].includes(d.message?.type)) {
              renderGame();
              renderQuickPlayers();
            }
            return;
          }
          if (!active && name === "chatUsers") {
            totalChat = d.users.length;
            const n = $(".onlineNum");
            if (n) n.textContent = totalChat;
            else $(".chatTop h3").insertAdjacentHTML("afterend", `<span class="onlineNum">${totalChat}</span>`);
            return;
          }
        }
        if (active) {
          switch (name) {
            case "roomStatistics": {
              const s = d.statistics;
              if (s.players?.length || phase.status < 3 && s.players) {
                const previous = new Map(players.map((p) => [p.id, p]));
                players = s.players.map(asPlayer).filter((p) => p.id).map((p) => ({ ...previous.get(p.id), ...p }));
              }
              if (s.gameStatus) phase = { ...phase, ...s.gameStatus };
              if (s.roleCounts) roomRoleCounts = s.roleCounts;
              if (s.messages) {
                const firstLoad = messages.length === 0;
                const batch = [];
                for (const raw of s.messages) {
                  try {
                    batch.push(parseChatMessage(raw));
                  } catch {
                  }
                }
                const prior = new Set(messages.map((m) => m.signature));
                for (const m of batch) {
                  if (!prior.has(signature(m))) post(m);
                }
                feed(firstLoad);
              }
              updatePlayers(s.playersData);
              break;
            }
            case "chatUsers":
              if (phase.status < 3) players = d.users.map(asPlayer);
              break;
            case "gameStatus":
              if (clearChatOnStart && phase.status < 3 && d.status?.status === 3) {
                messages = [];
                feed(true);
              }
              phase = { ...phase, ...d.status };
              break;
            case "gameDayTime":
              if (d.dayTime !== phase.dayTime) {
                myTargets.clear();
                phaseVotes.clear();
                announce([6, 7, 8, 9][d.dayTime]);
              }
              phase = { ...phase, ...d };
              break;
            case "playersStat":
              playersStat = {
                ...d,
                canGiveUp: d.canGiveUp === void 0 ? void 0 : Boolean(d.canGiveUp)
              };
              break;
            case "rolesRevealed":
              for (const item of d.roles || []) {
                const target = players.find((p) => p.id === item.userObjectId);
                if (target && item.role) target.role = item.role;
              }
              break;
            case "kickVoteStarted":
              kickVote = { playerObjectId: d.playerObjectId, timer: d.timer };
              break;
            case "kickVoteTimer":
              if (kickVote) kickVote.timer = d.timer;
              break;
            case "kickAlreadyStarted":
              toast("Голосование за исключение уже идёт.");
              return;
            case "kickGameStarted":
              toast("Нельзя начать исключение во время игры.");
              return;
            case "kickNotInRoom":
              toast("Игрок уже покинул комнату.");
              return;
            case "kickPrice":
              toast(`Для исключения нужно ${d.silver} серебра.`);
              return;
            case "kickNotEnough":
              toast(`Недостаточно авторитета (${d.mine} < ${d.theirs}).`);
              return;
            case "timer":
              phase.timer = d.seconds;
              if ($("#timer")) $("#timer").textContent = d.seconds;
              updateChatStatus();
              return;
            case "playerJoined": {
              const p = asPlayer(d.player);
              if (p.id && !players.some((x) => x.id === p.id)) {
                players.push(p);
                announce(2, p.name);
              }
              break;
            }
            case "playerLeft":
              if (players.some((p) => p.id === d.playerObjectId))
                announce(3, players.find((p) => p.id === d.playerObjectId).name);
              players = players.filter((p) => p.id !== d.playerObjectId);
              break;
            case "userData":
              updatePlayers(d.players);
              break;
            case "knownRoles":
              if (d.reset) {
                for (const p of players) {
                  if (p.id !== myId) delete p.role;
                }
              }
              updatePlayers(d.players);
              break;
            case "gameFinished":
              if ([0, 1, 2].includes(d.team)) announce([22, 16, 17][d.team]);
              lastReward = {
                experience: d.experience,
                silver: d.silver,
                activity: d.activity,
                rating: d.rating
              };
              phase = {
                status: 4,
                result: ["Ничья", "Победили мирные", "Победила мафия"][d.team] || "Партия завершена"
              };
              break;
            default:
              return;
          }
          renderGame();
          return;
        }
        switch (name) {
          case "rooms":
            if (!inLobby()) return;
            stopLoading();
            rooms = d.rooms.filter((r) => r.id).map(normalize);
            if (d.skipped) loadMessage = "Часть комнат не удалось прочитать (" + d.skipped + ").";
            break;
          case "roomAdded":
            if (d.room.id) rooms = [normalize(d.room), ...rooms.filter((r) => r.id !== d.room.id)];
            break;
          case "roomRemoved":
            rooms = rooms.filter((r) => r.id !== d.roomId);
            break;
          case "roomPlayersChanged":
          case "roomStatusChanged": {
            const r = rooms.find((x) => x.id === (d.roomId || d.state?.roomId));
            if (r) {
              r.status = d.status ?? r.status;
              r.playersNum = d.state?.playersInRoom ?? r.playersNum;
              if (d.state?.invited !== void 0) {
                r.invited = !!d.state.invited;
                if (d.state.inviter) r.inviter = d.state.inviter;
              }
            }
            break;
          }
          default:
            return;
        }
        renderList();
      }
      document.body.classList.toggle("compact", load("compact", false));
      applyTheme(theme);
      window.addEventListener("popstate", () => {
        if (!live || !active) return;
        if (document.body.classList.contains("roster")) {
          document.body.classList.remove("roster", "typing");
          delete document.body.dataset.phase;
        } else if (!dialog.open) {
          leave();
        }
        try {
          history.pushState({ noirRoom: active.id }, "");
        } catch {
        }
      });
      login();
      if (load("autoLogin", false) === true) {
        listAccounts().then((accounts) => {
          if (!accounts.length || live || submit.disabled) return;
          return readAccount(accounts[0].id).then((creds) => {
            if (live || submit.disabled) return;
            selectedId = accounts[0].id;
            connect(creds);
          });
        }).catch(() => {
        });
      }
    }
  });
  require_main();
})();
/*! Bundled license information:

js-md5/build/md5.mjs:
  (**
   * [js-md5]{@link https://github.com/emn178/js-md5}
   *
   * @namespace md5
   * @version 0.9.2
   * @author Chen, Yi-Cyuan [emn178@gmail.com]
   * @copyright Chen, Yi-Cyuan 2014-2026
   * @license MIT
   *)

lucide/dist/esm/icons/arrow-down.mjs:
lucide/dist/esm/icons/arrow-left.mjs:
lucide/dist/esm/icons/backpack.mjs:
lucide/dist/esm/icons/ban.mjs:
lucide/dist/esm/icons/bomb.mjs:
lucide/dist/esm/icons/castle.mjs:
lucide/dist/esm/icons/check-check.mjs:
lucide/dist/esm/icons/check.mjs:
lucide/dist/esm/icons/chevron-down.mjs:
lucide/dist/esm/icons/chevron-right.mjs:
lucide/dist/esm/icons/coins.mjs:
lucide/dist/esm/icons/crosshair.mjs:
lucide/dist/esm/icons/crown.mjs:
lucide/dist/esm/icons/drama.mjs:
lucide/dist/esm/icons/eye.mjs:
lucide/dist/esm/icons/face-slightly-smiling.mjs:
lucide/dist/esm/icons/flag.mjs:
lucide/dist/esm/icons/flame.mjs:
lucide/dist/esm/icons/fullscreen.mjs:
lucide/dist/esm/icons/gem.mjs:
lucide/dist/esm/icons/ghost.mjs:
lucide/dist/esm/icons/heart-pulse.mjs:
lucide/dist/esm/icons/heart.mjs:
lucide/dist/esm/icons/layout-grid.mjs:
lucide/dist/esm/icons/lock-keyhole.mjs:
lucide/dist/esm/icons/log-out.mjs:
lucide/dist/esm/icons/mail.mjs:
lucide/dist/esm/icons/maximize-2.mjs:
lucide/dist/esm/icons/megaphone.mjs:
lucide/dist/esm/icons/message-square.mjs:
lucide/dist/esm/icons/minimize-2.mjs:
lucide/dist/esm/icons/moon.mjs:
lucide/dist/esm/icons/newspaper.mjs:
lucide/dist/esm/icons/play.mjs:
lucide/dist/esm/icons/plus.mjs:
lucide/dist/esm/icons/rotate-ccw-clock.mjs:
lucide/dist/esm/icons/search.mjs:
lucide/dist/esm/icons/send.mjs:
lucide/dist/esm/icons/settings.mjs:
lucide/dist/esm/icons/shield-check.mjs:
lucide/dist/esm/icons/shield.mjs:
lucide/dist/esm/icons/shopping-bag.mjs:
lucide/dist/esm/icons/shrink.mjs:
lucide/dist/esm/icons/skull.mjs:
lucide/dist/esm/icons/sliders-horizontal.mjs:
lucide/dist/esm/icons/spade.mjs:
lucide/dist/esm/icons/star.mjs:
lucide/dist/esm/icons/sun.mjs:
lucide/dist/esm/icons/swords.mjs:
lucide/dist/esm/icons/trash.mjs:
lucide/dist/esm/icons/trophy.mjs:
lucide/dist/esm/icons/upload.mjs:
lucide/dist/esm/icons/user-cog.mjs:
lucide/dist/esm/icons/user-minus.mjs:
lucide/dist/esm/icons/user-plus.mjs:
lucide/dist/esm/icons/user.mjs:
lucide/dist/esm/icons/users.mjs:
lucide/dist/esm/icons/wine.mjs:
lucide/dist/esm/icons/x.mjs:
lucide/dist/esm/icons/zap.mjs:
lucide/dist/esm/lucide.mjs:
  (**
   * @license lucide v1.94.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)
*/
