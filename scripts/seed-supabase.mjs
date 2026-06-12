import { readFileSync, existsSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

function loadEnvFile(path) {
  if (!existsSync(path)) return;

  const content = readFileSync(path, "utf8");

  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const separator = trimmed.indexOf("=");
    if (separator === -1) continue;

    const key = trimmed.slice(0, separator).trim();
    const value = trimmed.slice(separator + 1).trim().replace(/^['"]|['"]$/g, "");

    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(".env.local");

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const profiles = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    city: "冰岛",
    job: "地质学家",
    bio: "每年有几个月住在无人区，和火山、冰川做邻居。"
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    city: "东京",
    job: "动画师",
    bio: "白天画分镜，深夜在便利店门口看城市发光。"
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    city: "新疆",
    job: "牧民",
    bio: "清晨赶着羊群穿过山谷，晚上听风从帐篷边经过。"
  },
  {
    id: "44444444-4444-4444-8444-444444444444",
    city: "上海",
    job: "审计",
    bio: "一年有四个月在出差，常常在陌生城市醒来。"
  },
  {
    id: "55555555-5555-4555-8555-555555555555",
    city: "杭州",
    job: "设计师",
    bio: "喜欢在湖边散步，把日常里的光影收进草稿本。"
  },
  {
    id: "66666666-6666-4666-8666-666666666666",
    city: "三亚",
    job: "摄影师",
    bio: "每天追着海面上的光，等一场刚刚好的日落。"
  },
  {
    id: "77777777-7777-4777-8777-777777777777",
    city: "成都",
    job: "咖啡师",
    bio: "把一间小店开到巷子深处，记住很多人的口味。"
  },
  {
    id: "88888888-8888-4888-8888-888888888888",
    city: "柏林",
    job: "声音设计师",
    bio: "收集地铁、雨声和旧楼梯的回音，做成电影里的风。"
  }
];

const wishes = [
  {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    creator_id: "44444444-4444-4444-8444-444444444444",
    content: "去新疆看一次星空",
    wish_code: "IWT-AURORA-027",
    status: "active"
  },
  {
    id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    creator_id: "66666666-6666-4666-8666-666666666666",
    content: "学会潜水",
    wish_code: "IWT-WAVE-233",
    status: "active"
  },
  {
    id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    creator_id: "55555555-5555-4555-8555-555555555555",
    content: "开一家很小的咖啡店",
    wish_code: "IWT-SKY-118",
    status: "active"
  },
  {
    id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    creator_id: "22222222-2222-4222-8222-222222222222",
    content: "去冰岛看一次极光",
    wish_code: "IWT-LIGHT-041",
    status: "active"
  },
  {
    id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
    creator_id: "77777777-7777-4777-8777-777777777777",
    content: "学会做一道拿手菜",
    wish_code: "IWT-FIRE-306",
    status: "active"
  },
  {
    id: "ffffffff-ffff-4fff-8fff-ffffffffffff",
    creator_id: "88888888-8888-4888-8888-888888888888",
    content: "一个人坐长途火车",
    wish_code: "IWT-RAIL-512",
    status: "active"
  },
  {
    id: "99999999-9999-4999-8999-999999999999",
    creator_id: "33333333-3333-4333-8333-333333333333",
    content: "在草原露营一晚",
    wish_code: "IWT-FIELD-089",
    status: "active"
  },
  {
    id: "12121212-1212-4121-8121-121212121212",
    creator_id: "11111111-1111-4111-8111-111111111111",
    content: "拍一张真正喜欢的照片",
    wish_code: "IWT-LENS-764",
    status: "active"
  }
];

const { error: profilesError } = await supabase
  .from("profiles")
  .upsert(profiles, { onConflict: "id", ignoreDuplicates: true });

if (profilesError) {
  console.error("Failed to seed profiles:", profilesError.message);
  process.exit(1);
}

const { error: wishesError } = await supabase
  .from("wishes")
  .upsert(wishes, { onConflict: "id", ignoreDuplicates: true });

if (wishesError) {
  console.error("Failed to seed wishes:", wishesError.message);
  process.exit(1);
}

console.log(`Seeded ${profiles.length} profiles and ${wishes.length} wishes.`);
