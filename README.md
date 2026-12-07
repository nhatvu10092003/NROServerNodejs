# NRO Node.js Server

Server game Ngọc Rồng Online do **NVStudio** phát triển bằng **Node.js (ES Module)**, tương thích giao thức với client hiện tại và dùng bộ dữ liệu trong thư mục `Data/`.

- Port mặc định: **14445** (đọc từ `Data/NVStudio/nvstudio.properties`, ghi đè bằng biến môi trường `NRO_PORT`)
- Mặc định chạy bằng backend JSON (không cần MySQL). `mysql2` đã có sẵn trong `dependencies` khi muốn dùng MySQL.
- Yêu cầu: Node.js >= 18 (đã kiểm chứng với Node 26).

## Chạy server

```bash
cd D:\NRO\Nodejs-Server
npm start
```

Server sẽ tự nạp cấu hình, template, map, shop ký gửi... rồi lắng nghe tại port 14445.

Chế độ dev (tự restart khi sửa code):

```bash
npm run dev
```

## Kiểm thử

```bash
npm test             # unit test khung giao thuc (BinaryReader/Writer, MessageSendCollect, ConstTask)
npm run test:client  # client TCP thu: key exchange (-27) -> dang nhap (-29) -> vao map (-24)
npm run test:mysql   # kiem tra ket noi MySQL + dem du lieu cac bang chinh
```

`test:client` dùng tài khoản đầu tiên có nhân vật trong `Data/db-store/account.json`
(ghi đè bằng `NRO_TEST_USER` / `NRO_TEST_PASS`).

## Cấu hình

Cấu hình gốc được đọc từ:

- `Data/NVStudio/nvstudio.properties` — tên server, port, giới hạn đăng nhập, exp...
- `Data/Config/nvstudiodb.properties` — thông tin MySQL (chỉ dùng khi `NRO_DB_TYPE=mysql`)

Biến môi trường ghi đè (xem `Src/Config/Config.js`): `NRO_PORT`, `NRO_NAME`, `NRO_SERVER`,
`NRO_LOCAL`, `NRO_RANDOM_KEY`, `NRO_DB_TYPE` (`json`|`mysql`), `NRO_DB_HOST/PORT/NAME/USER/PASS`,
`NRO_NO_STDIN=1` (tắt lệnh console), `NRO_NO_EXIT_ON_CLOSE=1` (không thoát process khi bảo trì).

## Database

Mặc định dùng **JSON** trong `Data/db-store/*.json` (được convert từ `Database/NVStudio.sql`):

```bash
npm run convert-sql   # chuyển lại NVStudio.sql -> Data/templates/*.json + Data/db-store/*.json
```

- `Data/templates/` — dữ liệu tĩnh (item, map, skill, mob, npc, shop...)
- `Data/db-store/` — dữ liệu runtime (account, player, clan, shop_ky_gui, giftcode...)

### Dùng MySQL

Khi đặt `NRO_DB_TYPE=mysql`, server lấy toàn bộ dữ liệu từ MySQL qua connection pool
(`mysql2`): cả dữ liệu runtime (account, player, clan, ký gửi, giftcode...) lẫn
template tĩnh (item, map, skill, mob, npc, radar...). Nếu một bảng template lỗi thì
tự fallback sang file JSON tương ứng trong `Data/templates/`.

```bash
# 1. Tạo database + import dump dữ liệu gốc
mysql -uroot -e "CREATE DATABASE nvstudio CHARACTER SET utf8mb4;"
mysql -uroot nvstudio < Database/NVStudio.sql

# 2. Kiểm tra kết nối + dữ liệu (sửa host/user/pass trong Data/Config/nvstudiodb.properties nếu cần)
npm run test:mysql

# 3. Chạy server với MySQL
set NRO_DB_TYPE=mysql
npm start
```

Trên Linux/macOS dùng `export NRO_DB_TYPE=mysql` thay cho `set`. Cũng có thể ghi đè
từng thông tin kết nối bằng `NRO_DB_HOST`, `NRO_DB_PORT`, `NRO_DB_NAME`, `NRO_DB_USER`, `NRO_DB_PASS`.

Định dạng cột JSON trong `player` giữ nguyên cấu trúc cột của MySQL
(các chuỗi JSON-array lồng nhau, xem `Src/Database/Daos/PlayerDAO.js`).

## Lệnh console (stdin)

`baotri` (bảo trì sau 120 giây), `nplayer` (số người chơi),
`bang` (lưu bang hội), `admin` (kick toàn bộ), `a <text>` (thông báo toàn server),
`qua=playerId-quantity-itemId-optionSql=optId-param...=` (tặng vật phẩm).

## Giao thức mạng

Giao thức mạng NVStudioNetwork:

- Trước trao đổi khóa: `[cmd:1][size:uint16 BE][payload]`
- Sau trao đổi khóa: cmd/size/payload XOR với khóa xoay vòng theo từng session
  (`curR`/`curW` riêng cho đọc/ghi); các cmd lớn `[-32,-66,-74,11,-67,-87,66]`
  dùng header size 3 byte (mỗi byte `-128` sau XOR).
- Trao đổi khóa: cmd **-27**, payload `[len][key0][key1^key0]...` gửi plain,
  sau đó server gửi version res (-74). Khóa mặc định của session là `NVStudio75`.

Chi tiết xem `Src/Network/MessageSendCollect.js`.

## Cấu trúc thư mục

```
Src/
  Index.js           entry point (tương đương ServerManager.main)
  Config/            đọc nvstudio.properties + nvstudiodb.properties
  Core/              BinaryReader/Writer, Logger, Util, TimeUtil, registry
  Network/           GameServer, Session, Message, MessageSendCollect, KeyHandler
  Consts/            ConstPlayer/Map/Npc/Task/Mob...
  Models/            Player/Pet, Item, Map/Zone, Mob, Npc, Clan, Skill, Task...
  Data/              DataGame (gửi version/res/map/skill), ItemData
  Database/          Database facade (JSON/MySQL), DAO (GodGK, PlayerDAO, ShopDAO...)
  Services/          Service, SkillService, ClanService, TaskService, Func/*
  Arriety/           Card (Radar), MaQuaTang (giftcode)
  KyGui/             shop ký gửi (ItemKyGui, ShopKyGuiManager/Service)
  Server/            Manager, ServerManager, Controller, Client, MySession, Maintenance
  Utils/             SkillUtil
Data/                dữ liệu game + templates/ + db-store/
Database/            NVStudio.sql (dump dữ liệu gốc)
Tools/               convertSqlToJson.mjs, testClient.mjs, stripComments.mjs, checkMysqlConnection.mjs
Test/                unit test
```

## Trạng thái phát triển

Phần lõi đã chạy được: đăng nhập/tạo nhân vật, vào map, di chuyển, chat,
đánh quái/boss thường, dùng skill, túi đồ, shop, ký gửi, bang hội, bạn bè/thù địch,
giao dịch, nhiệm vụ đầu (0–11), luyện tập, mở giới hạn sức mạnh, giftcode, nạp thẻ/thỏi vàng,
ngọc rồng Namec, top, radar card, gọi rồng thần (1 sao), cây thần, trứng MaBu/Bill...

Các hệ thống đang phát triển tiếp theo được liệt kê trong [ROADMAP.md](./ROADMAP.md).
