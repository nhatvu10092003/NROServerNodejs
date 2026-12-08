# NRO NVStudio Server

<div align="center">

**Máy chủ game Ngọc Rồng Online do NVStudio phát triển bằng Node.js (ES Module)**

![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-339933?style=flat-square&logo=node.js&logoColor=white)
![Version](https://img.shields.io/badge/version-1.0.0-blue?style=flat-square)
![License](https://img.shields.io/badge/license-UNLICENSED-lightgrey?style=flat-square)

Máy chủ TCP hiệu năng cao, chạy trực tiếp bằng Node.js không cần framework,
tương thích giao thức với client hiện tại và dùng bộ dữ liệu trong thư mục `Data/`.

</div>

---

## Mục lục

- [Giới thiệu](#giới-thiệu)
- [Tính năng chính](#tính-năng-chính)
- [Yêu cầu hệ thống](#yêu-cầu-hệ-thống)
- [Cài đặt và chạy nhanh](#cài-đặt-và-chạy-nhanh)
- [Cấu hình](#cấu-hình)
- [Database](#database)
- [Lệnh console](#lệnh-console)
- [Giao thức mạng](#giao-thức-mạng)
- [Cấu trúc thư mục](#cấu-trúc-thư-mục)
- [Scripts và công cụ](#scripts-và-công-cụ)
- [Kiểm thử](#kiểm-thử)
- [Công cụ biên tập bản đồ](#công-cụ-biên-tập-bản-đồ)
- [Trạng thái phát triển](#trạng-thái-phát-triển)
- [Tác giả và liên hệ](#tác-giả-và-liên-hệ)
- [Donate / Ủng hộ](#donate--ủng-hộ)
- [Bản quyền](#bản-quyền)

---

## Giới thiệu

**NRO NVStudio Server** là máy chủ game Ngọc Rồng Online được viết hoàn toàn bằng
**Node.js ES Module**, vận hành qua TCP với giao thức riêng **NVStudioNetwork**.
Server khởi động trong vài giây, tự nạp toàn bộ template, bản đồ, cửa hàng và dữ liệu
người chơi, sau đó lắng nghe tại cổng **14445** mặc định.

Điểm nổi bật:

- Không cần framework, không cần bước build — chạy trực tiếp bằng `node Src/Index.js`.
- Hỗ trợ hai backend dữ liệu: **JSON** (mặc định, chạy ngay không cần cài thêm) và
  **MySQL** qua connection pool `mysql2`.
- Kiến trúc module rõ ràng theo từng nghiệp vụ: mạng, mô hình dữ liệu, dịch vụ game,
  cửa hàng ký gửi, giao thức khuyến mãi (giftcode, nạp thẻ...).
- Tương thích đầy đủ luồng đăng nhập, tạo nhân vật, vào bản đồ và chơi game của client.

---

## Tính năng chính

### Lõi gameplay

- Đăng nhập / đăng ký tài khoản, tạo nhân vật, tải và lưu toàn bộ dữ liệu nhân vật.
- Di chuyển, chat kênh chung / riêng / bang hội, đổi khu vực và đổi bản đồ.
- Chiến đấu với quái và người chơi: kỹ năng chủ động, kỹ năng đặc biệt, buff, hồi sinh.
- Nhiệm vụ chính giai đoạn đầu, nhiệm vụ phụ hằng ngày, luyện tập và mở giới hạn sức mạnh.
- Đệ tử (Pet): tạo mới, đổi hình thái, các trạng thái đi theo / bảo vệ / tấn công / về nhà.
- Nội tại theo hành tinh, cây thần, trứng MaBu, trứng Bill, radar card và aura.

### Cộng đồng và bang hội

- Bang hội đầy đủ: thành lập, kết nạp, chức vụ/quyền hạn, hiến tặng, quản lý thành viên,
  giải tán bang, bảng xếp hạng sức mạnh của bang.
- Bạn bè và kẻ thù: kết bạn, hủy kết bạn, chat riêng, dịch chuyển đến bạn bè bằng Yardrat.
- Bảng xếp hạng (Top) sức mạnh, sức đánh, HP/KI, nhiệm vụ, sự kiện, PVP.
- Thông báo toàn server, thông báo bảng tin và thông báo nổi từ admin.

### Kinh tế, cửa hàng và NPC

- Cửa hàng theo từng hành tinh (Bulma, Dende, Appule...), cửa hàng Santa, Panchy, Uron.
- **Cửa hàng ký gửi**: đăng bán (phí 5 hồng ngọc), mua vật phẩm, hủy bán, nhận tiền
  (trừ 5% phí giao dịch), đưa vật phẩm lên trang đầu (50 hồng ngọc), phân trang theo tab.
- Bà Hạt Mít: ép sao trang bị, pha lê hóa, nâng cấp/mở chỉ số bông tai Porata, nhập ngọc rồng, bùa.
- Giao dịch giữa người chơi, vòng quay may mắn, rương đồ và rương sự kiện.
- Giftcode, nạp thẻ qua cổng thanh toán thẻ, rút thỏi vàng bằng tiền nạp.
- Gọi rồng thần 1 sao và ước nguyện, săn ngọc rồng Namec trên bản đồ, cây thần thu hoạch đậu.

### Vận hành máy chủ

- Giới hạn số kết nối theo IP, chống đăng nhập sai liên tiếp, giới hạn số người chơi tối đa.
- Bảo trì tự động có đếm ngược thông báo toàn server; tự lưu dữ liệu bang hội và ký gửi khi tắt.
- Lệnh console quản trị trực tiếp trên terminal (bảo trì, tặng đồ, thông báo, xem số người chơi...).
- Chạy bằng JSON thuần hoặc MySQL tùy cấu hình, chuyển đổi linh hoạt khi vận hành.

---

## Yêu cầu hệ thống

| Thành phần | Phiên bản | Ghi chú |
|---|---|---|
| Node.js | >= 18 (đã kiểm chứng với Node 26) | Bắt buộc |
| npm | Đi kèm Node.js | Dùng để cài `mysql2` khi chạy lần đầu |
| MySQL / MariaDB | Tuỳ chọn | Chỉ cần khi chọn backend MySQL (`NRO_DB_TYPE=mysql`) |
| Hệ điều hành | Windows / Linux / macOS | Đã kiểm chứng trên Windows với Node 26 |

---

## Cài đặt và chạy nhanh

```bash
# 1. Di chuyển vào thư mục project
cd D:\NRO\Nodejs-Server

# 2. Cài đặt dependencies (mysql2)
npm install

# 3. Khởi động server
npm start
```

Server sẽ tự nạp cấu hình từ `Data/NVStudio/nvstudio.properties`, nạp toàn bộ template,
khởi tạo bản đồ và lắng nghe tại cổng **14445**:

```text
Config: name=NRO NVStudio port=14445 server=1 maxPlayer=1000 maxPerIp=10 exp=30 db=json
JsonDatabase: da nap 9 bang tu Data/db-store
Load map template thành công (203)
Init map thành công!
Server NVStudio (Node.js) đang chạy tại port 14445
ServerManager: khoi dong hoan tat luc ...
```

Chế độ phát triển (tự khởi động lại khi sửa code):

```bash
npm run dev
```

---

## Cấu hình

Cấu hình được đọc từ hai file thuộc tính (định dạng `key=value`):

| File | Nội dung |
|---|---|
| `Data/NVStudio/nvstudio.properties` | Tên server, cổng lắng nghe, số máy chủ, thời gian chờ đăng nhập lại, giới hạn account/IP, giới hạn người chơi, hệ số exp, chế độ local |
| `Data/Config/nvstudiodb.properties` | Thông tin kết nối MySQL (host, cổng, tên database, tài khoản, mật khẩu) — chỉ dùng khi `NRO_DB_TYPE=mysql` |

Các khóa chính trong `nvstudio.properties`:

| Khóa | Ý nghĩa | Mặc định |
|---|---|---|
| `server.nvstudio.name` | Tên hiển thị của máy chủ | `NRO NVStudio` |
| `server.nvstudio.port` | Cổng TCP lắng nghe | `14445` |
| `server.nvstudio.sv` | Số hiệu máy chủ hiện tại | `1` |
| `server.nvstudio.sv1` | Chuỗi liên kết máy chủ (tên:IP:cổng...) | `NRO NVStudio:127.0.0.1:14445:0,0,0` |
| `server.nvstudio.waitlogin` | Số giây chờ tối thiểu giữa hai lần đăng nhập | `0` |
| `server.nvstudio.maxperip` | Số kết nối tối đa từ một địa chỉ IP | `10` |
| `server.nvstudio.maxplayer` | Số người chơi online tối đa | `1000` |
| `server.nvstudio.expserver` | Hệ số kinh nghiệm / tiềm năng | `30` |
| `server.nvstudio.local` | Chế độ chỉ lưu trữ (không cho đăng nhập) | Tắt |

### Biến môi trường ghi đè

Mọi cấu hình trên đều ghi đè được bằng biến môi trường (ưu tiên cao hơn file):

| Biến môi trường | Ý nghĩa |
|---|---|
| `NRO_PORT` | Cổng TCP lắng nghe |
| `NRO_NAME` | Tên máy chủ |
| `NRO_SERVER` | Số hiệu máy chủ |
| `NRO_LOCAL` | Bật chế độ local (`true`/`false`) |
| `NRO_RANDOM_KEY` | Sinh khóa giao thức ngẫu nhiên cho mỗi phiên (`true`/`false`) |
| `NRO_DB_TYPE` | Backend dữ liệu: `json` (mặc định) hoặc `mysql` |
| `NRO_DB_HOST` / `NRO_DB_PORT` | Host và cổng MySQL |
| `NRO_DB_NAME` | Tên database MySQL (mặc định `nvstudio`) |
| `NRO_DB_USER` / `NRO_DB_PASS` | Tài khoản và mật khẩu MySQL |
| `NRO_NO_STDIN=1` | Tắt đọc lệnh console từ stdin (dùng khi chạy nền/service) |
| `NRO_NO_EXIT_ON_CLOSE=1` | Không thoát tiến trình khi bảo trì xong |
| `NRO_HOST` | Địa chỉ máy chủ cho test client (mặc định `127.0.0.1`) |
| `NRO_TEST_USER` / `NRO_TEST_PASS` | Tài khoản dùng cho test client |

---

## Database

### Chế độ JSON (mặc định)

Dữ liệu runtime nằm trong `Data/db-store/*.json`, dữ liệu tĩnh trong `Data/templates/*.json`.
Bộ dữ liệu này được tạo từ dump gốc `Database/NVStudio.sql`, có thể tạo lại bất cứ lúc nào:

```bash
npm run convert-sql
# NVStudio.sql -> Data/templates/*.json + Data/db-store/*.json
```

- `Data/templates/` — dữ liệu tĩnh: item, map, skill, mob, npc, shop, radar...
- `Data/db-store/` — dữ liệu biến động: account, player, clan, shop_ky_gui, giftcode...

Định dạng các cột JSON trong bảng `player` giữ nguyên cấu trúc cột của MySQL
(các chuỗi JSON-array lồng nhau, xem `Src/Database/Daos/PlayerDAO.js`) nên hai backend
dùng chung một schema và một bộ DAO.

### Chế độ MySQL

Khi đặt `NRO_DB_TYPE=mysql`, server lấy toàn bộ dữ liệu từ MySQL qua connection pool
(`mysql2`): cả dữ liệu runtime lẫn template tĩnh. Nếu một bảng template không đọc được,
server tự fallback sang file JSON tương ứng trong `Data/templates/`.

```bash
# 1. Tạo database và import dump dữ liệu gốc
mysql -uroot -e "CREATE DATABASE nvstudio CHARACTER SET utf8mb4;"
mysql -uroot nvstudio < Database/NVStudio.sql

# 2. Kiểm tra kết nối và dữ liệu (sửa thông tin trong Data/Config/nvstudiodb.properties nếu cần)
npm run test:mysql

# 3. Chạy server với MySQL (Windows)
set NRO_DB_TYPE=mysql
npm start
```

Trên Linux/macOS dùng `export NRO_DB_TYPE=mysql` thay cho `set`.

---

## Lệnh console

Khi server chạy tương tác, quản trị viên gõ lệnh trực tiếp trên terminal:

| Lệnh | Tác dụng |
|---|---|
| `baotri` | Bắt đầu bảo trì sau 120 giây (thông báo toàn server mỗi giây) |
| `nplayer` | In số người chơi đang online |
| `bang` | Lưu toàn bộ bang hội xuống database ngay |
| `a <nội dung>` | Gửi thông báo tới toàn bộ người chơi |
| `admin` | Kick toàn bộ người chơi và đóng server |
| `qua=playerId-quantity-itemId-optionSql=optionId-param...=` | Tặng vật phẩm kèm chỉ số cho người chơi online |

Ví dụ tặng đồ: `qua=12345-1-457-1=30-1` — người chơi 12345 nhận 1x vật phẩm 457
(kèm chỉ số 30 = 1).

---

## Giao thức mạng

Giao thức **NVStudioNetwork** là giao thức TCP riêng của máy chủ:

- **Trước trao đổi khóa**: `[cmd:1][kích thước:uint16 BE][dữ liệu]`
- **Sau trao đổi khóa**: lệnh, kích thước và dữ liệu đều được XOR với khóa xoay vòng
  theo từng phiên (`curR` phục vụ chiều đọc, `curW` phục vụ chiều ghi).
- **Trao đổi khóa**: client gửi lệnh `-27` không dữ liệu; server trả khóa dạng
  `[độ dài][key0][key1^key0][key2^key1]...` (gửi thô, trước khi bật XOR),
  sau đó gửi tiếp phiên bản resource (`-74`). Khóa mặc định của phiên là `NVStudio75`.
- **Lệnh lớn** `[-32, -66, -74, 11, -67, -87, 66]`: dùng header kích thước 3 byte,
  mỗi byte cộng/trừ 128 sau XOR để truyền dữ liệu dung lượng lớn.
- Hàng đợi ghi của mỗi phiên giới hạn 200 tin nhắn để chống nghẽn khi mạng chậm.

Chi tiết triển khai xem `Src/Network/MessageSendCollect.js`.

---

## Cấu trúc thư mục

```text
Src/
  Index.js           Điểm khởi động (tương đương ServerManager.main)
  Config/            Đọc cấu hình từ Data/NVStudio/*.properties
  Core/              BinaryReader/Writer, Logger, Util, TimeUtil, registry
  Network/           GameServer, Session, Message, MessageSendCollect, KeyHandler
  Consts/            ConstPlayer, ConstMap, ConstNpc, ConstTask, ConstMob...
  Models/            Player/Pet, Item, Map/Zone, Mob, Npc, Clan, Skill, Task, Shop...
  Data/              DataGame (gửi version/res/map/skill/item), ItemData
  Database/          Database facade (JSON/MySQL), DAO (GodGK, PlayerDAO, ShopDAO...)
  Services/          Service, SkillService, ClanService, TaskService, Func/*
  Arriety/           Card (Radar), MaQuaTang (giftcode)
  KyGui/             Cửa hàng ký gửi (ItemKyGui, ShopKyGuiManager, ShopKyGuiService)
  Server/            Manager, ServerManager, Controller, Client, MySession, Maintenance
  Utils/             SkillUtil
Data/                Dữ liệu game: NVStudio/ (tài nguyên), templates/, db-store/, Config/
Database/            NVStudio.sql (dump dữ liệu gốc)
Tools/               convertSqlToJson.mjs, testClient.mjs, stripComments.mjs, checkMysqlConnection.mjs
Test/                Unit test
node_modules/        Thư viện bên ngoài (mysql2)
```

---

## Scripts và công cụ

| Lệnh | Mô tả |
|---|---|
| `npm start` | Chạy máy chủ |
| `npm run dev` | Chạy máy chủ với chế độ tự khởi động lại khi sửa code |
| `npm test` | Chạy unit test khung giao thức |
| `npm run test:client` | Test client TCP: trao đổi khóa → đăng nhập → vào bản đồ |
| `npm run test:mysql` | Kiểm tra kết nối MySQL và đếm dữ liệu các bảng chính |
| `npm run convert-sql` | Chuyển dump `Database/NVStudio.sql` thành JSON trong `Data/` |
| `node Tools/stripComments.mjs` | Xóa toàn bộ comment trong mã nguồn và thêm header copyright Nhat Vu ở đầu mỗi file |
| `node Tools/stripComments.mjs --dry-run` | Chỉ xem trước những file sẽ thay đổi |
| `node Tools/stripComments.mjs --check` | Kiểm tra còn comment sót hoặc thiếu header (thoát mã 1 nếu chưa sạch) |

---

## Kiểm thử

```bash
npm test             # Unit test: BinaryReader/Writer, đóng gói MessageSendCollect, ConstTask
npm run test:client  # Test client: kết nối TCP, trao đổi khóa (-27), đăng nhập (-29), vào map (-24)
npm run test:mysql   # Kiểm tra kết nối MySQL, ping, phiên bản server, số dòng từng bảng
```

- `test:client` dùng tài khoản đầu tiên có nhân vật trong `Data/db-store/account.json`
  (ghi đè bằng `NRO_TEST_USER` / `NRO_TEST_PASS`), in ra khóa nhận được, version resource
  và danh sách lệnh đã nhận; kết thúc bằng dòng `TEST CLIENT THANH CONG` khi đăng nhập thành công.
- `test:mysql` in thông tin kết nối, kết quả ping, phiên bản MySQL và số dòng của các bảng
  `account`, `player`, `item_template`, `map_template`...; nếu không kết nối được sẽ báo rõ
  mã lỗi (ví dụ `ECONNREFUSED`) kèm hướng dẫn cấu hình.

---

## Công cụ biên tập bản đồ

Bên cạnh máy chủ, NVStudio còn có ứng dụng desktop **NVStudio Map Editor** (Electron)
nằm ở thư mục `../NVStudioMapEditor` để xem và sửa trực tiếp hai loại file dữ liệu
bản đồ trong `Data/NVStudio/map/`: vật phẩm nền (`item_bg_map_data/<mapId>`) và
hiệu ứng bản đồ (`eff_map/<mapId>`), kèm xem trước bằng ảnh PNG thật trong Data
theo chuẩn hiển thị của Server (lớp Tile/Top/Waypoint/Mob/NPC/BG/Eff), sửa bảng số liệu,
chỉnh vị trí NPC/quái trên bản đồ, tra cứu và sửa kho vật phẩm (`item_template`) kèm icon thật,
xem Hex, lưu kèm sao lưu `.bak`, kết nối MySQL để lấy metadata bản đồ từ bảng `map_template`
và tuỳ chỉnh giao diện của chính editor (theme, màu nhấn, tỷ lệ, bố cục).

```bash
cd D:\NRO\NVStudioMapEditor
npm install
npm start
```

Chi tiết xem [README của Map Editor](../NVStudioMapEditor/README.md).

---

## Trạng thái phát triển

Phần lõi đã vận hành đầy đủ: đăng nhập/tạo nhân vật, vào map, di chuyển, chat,
chiến đấu, túi đồ, cửa hàng, ký gửi, bang hội, bạn bè/thù địch, giao dịch,
nhiệm vụ giai đoạn đầu, luyện tập, mở giới hạn sức mạnh, giftcode, nạp thẻ/thỏi vàng,
ngọc rồng Namec, bảng xếp hạng, radar card, gọi rồng thần, cây thần, trứng MaBu/Bill...

Các hệ thống đang phát triển tiếp theo (hội thoại NPC còn lại, hệ thống Boss sự kiện,
ghép đồ các trường hợp nâng cao, sự kiện PVP/Đại Hội Võ Thuật/đại chiến ngọc rồng đen...)
được liệt kê chi tiết trong [ROADMAP.md](./ROADMAP.md).

---

## Tác giả và liên hệ

| Thông tin | Chi tiết |
|---|---|
| **Tác giả** | Nhat Vu |
| **Thương hiệu** | NVStudio |
| **Email** | [nhatvu10092003@outlook.com](mailto:nhatvu10092003@outlook.com) |
| **Số điện thoại** | 0348253995 |

Mọi góp ý, báo lỗi hoặc trao đổi về vận hành máy chủ, vui lòng liên hệ qua email
hoặc số điện thoại trên.

---

## Donate / Ủng hộ

Nếu bạn thấy dự án hữu ích và muốn ủng hộ tác giả tiếp tục phát triển, xin cảm ơn
vì đã donate qua tài khoản ngân hàng sau:

| Thông tin | Chi tiết |
|---|---|
| **Ngân hàng** | Techcombank |
| **Số tài khoản** | **8010092003** |
| **Chủ tài khoản** | Nhat Vu |
| **Nội dung chuyển khoản** | NRO NVStudio |

```text
Ngân hàng:  Techcombank
Số TK:      8010092003
Chủ TK:     Nhat Vu
Nội dung:   NRO NVStudio
```

Mọi khoản ủng hộ đều được trân trọng và là động lực để NVStudio hoàn thiện thêm
các tính năng trong [ROADMAP.md](./ROADMAP.md). Xin chân thành cảm ơn!

---

## Bản quyền

© 2026 Nhat Vu (NVStudio). Toàn bộ mã nguồn trong dự án thuộc bản quyền của tác giả —
từ đầu mỗi file đều có header copyright với email `nhatvu10092003@outlook.com`
và số điện thoại `0348253995` để xác thực quyền sở hữu.

Giấy phép: **UNLICENSED** (xem `package.json`) — nghiêm cấm sao chép, phân phối
hoặc sử dụng lại một phần hay toàn bộ mã nguồn khi chưa có sự cho phép bằng văn bản
của tác giả.
