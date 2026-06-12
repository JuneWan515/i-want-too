insert into public.profiles (id, city, job, bio)
values
  ('11111111-1111-4111-8111-111111111111', '冰岛', '地质学家', '每年有几个月住在无人区，和火山、冰川做邻居。'),
  ('22222222-2222-4222-8222-222222222222', '东京', '动画师', '白天画分镜，深夜在便利店门口看城市发光。'),
  ('33333333-3333-4333-8333-333333333333', '新疆', '牧民', '清晨赶着羊群穿过山谷，晚上听风从帐篷边经过。'),
  ('44444444-4444-4444-8444-444444444444', '上海', '审计', '一年有四个月在出差，常常在陌生城市醒来。'),
  ('55555555-5555-4555-8555-555555555555', '杭州', '设计师', '喜欢在湖边散步，把日常里的光影收进草稿本。'),
  ('66666666-6666-4666-8666-666666666666', '三亚', '摄影师', '每天追着海面上的光，等一场刚刚好的日落。'),
  ('77777777-7777-4777-8777-777777777777', '成都', '咖啡师', '把一间小店开到巷子深处，记住很多人的口味。'),
  ('88888888-8888-4888-8888-888888888888', '柏林', '声音设计师', '收集地铁、雨声和旧楼梯的回音，做成电影里的风。')
on conflict (id) do update
set
  city = excluded.city,
  job = excluded.job,
  bio = excluded.bio;

insert into public.wishes (id, creator_id, content, wish_code, status)
values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '44444444-4444-4444-8444-444444444444', '去新疆看一次星空', 'IWT-AURORA-027', 'active'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '66666666-6666-4666-8666-666666666666', '学会潜水', 'IWT-WAVE-233', 'active'),
  ('cccccccc-cccc-4ccc-8ccc-cccccccccccc', '55555555-5555-4555-8555-555555555555', '开一家很小的咖啡店', 'IWT-SKY-118', 'active'),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddddd', '22222222-2222-4222-8222-222222222222', '去冰岛看一次极光', 'IWT-LIGHT-041', 'active'),
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee', '77777777-7777-4777-8777-777777777777', '学会做一道拿手菜', 'IWT-FIRE-306', 'active'),
  ('ffffffff-ffff-4fff-8fff-ffffffffffff', '88888888-8888-4888-8888-888888888888', '一个人坐长途火车', 'IWT-RAIL-512', 'active'),
  ('99999999-9999-4999-8999-999999999999', '33333333-3333-4333-8333-333333333333', '在草原露营一晚', 'IWT-FIELD-089', 'active'),
  ('12121212-1212-4121-8121-121212121212', '11111111-1111-4111-8111-111111111111', '拍一张真正喜欢的照片', 'IWT-LENS-764', 'active')
on conflict (id) do update
set
  creator_id = excluded.creator_id,
  content = excluded.content,
  wish_code = excluded.wish_code,
  status = excluded.status;
