# NVStudio Server — Lộ trình phát triển

Tài liệu này mô tả kiến trúc hệ thống, các tính năng đã hoàn thiện và các hạng mục
đang phát triển tiếp theo của máy chủ NRO NVStudio (Node.js).

## Kiến trúc

- **Runtime**: Node.js ES Module, TCP server thuần (`node:net`), không cần framework.
- **Giao thức mạng NVStudioNetwork**: khung tin nhắn gồm lệnh + kích thước + dữ liệu;
  sau khi trao đổi khóa (lệnh `-27`) toàn bộ header và dữ liệu được XOR với khóa xoay
  vòng theo từng phiên; các lệnh lớn dùng header kích thước 3 byte.
- **Registry service** (`Src/Core/registry.js`): điểm đăng ký các service singleton
  (`getService('Service')`, `getService('Manager')`...) để các module gọi nhau mà
  không tạo vòng import. Mỗi service vẫn giữ API `gI()` quen thuộc.
- **Database hai lớp**: facade `Src/Database/Database.js` chọn backend JSON
  (`Data/db-store/`) hoặc MySQL (`mysql2`, xem `Data/Config/nvstudiodb.properties`).
  Cấu trúc cột của hai backend dùng chung một schema.
- **Vòng lặp thời gian thực** bằng `setInterval`: cập nhật map/zone mỗi giây,
  quản lý phiên và người chơi online mỗi 800ms, làm mới bảng xếp hạng, sự kiện
  ngọc rồng Namec và bảo trì hệ thống mỗi giây.
- **Dữ liệu nhị phân** (ảnh, map, hiệu ứng...) được đọc/ghi trực tiếp bằng Buffer
  trong thư mục `Data/NVStudio/`.

## Tính năng đã hoàn thiện

- Khởi động server, giới hạn kết nối theo IP, chống đăng nhập sai nhiều lần.
- Đăng nhập, đăng ký tài khoản, tạo nhân vật, tải nhân vật và lưu dữ liệu khi thoát.
- Vào map, di chuyển, chat (kênh chung, riêng, bang hội), đổi khu vực và đổi map.
- Chiến đấu: đánh quái, đánh người chơi, kỹ năng chủ động/bị động/buff, hồi sinh.
- Túi đồ, rương đồ, trang bị, cửa hàng theo hành tinh, cửa hàng ký gửi
  (đăng bán, mua, hủy bán, nhận tiền, lên trang đầu, phân trang theo tab).
- Bang hội: tạo/bang chủ, kết nạp, quyền hạn, chức vụ, hiến tặng, quản lý thành viên.
- Bạn bè và kẻ thù, kết bạn/hủy kết bạn, chat riêng, dịch chuyển Yardrat.
- Nhiệm vụ chính các giai đoạn đầu và hệ thống nhiệm vụ phụ hằng ngày.
- Luyện tập, mở giới hạn sức mạnh cho nhân vật và đệ tử.
- Đệ tử (Pet): tạo mới, đổi hình thái, trạng thái đi theo/bảo vệ/tấn công/về nhà.
- Nội tại (Intrinsic) cho từng hành tinh, cây thần, trứng MaBu và trứng Bill.
- Radar card: hiển thị, kích hoạt thẻ, aura.
- Gọi rồng thần 1 sao (ước nguyện), ngọc rồng Namec trên bản đồ, top thành tích.
- Giftcode, nạp thẻ, rút thỏi vàng, giao dịch giữa người chơi, vòng quay may mắn.
- NPC cửa hàng ký gửi, Bulma, Dende, Appule, Santa, Panchy, Bư Han, Uron,
  Bà Hạt Mít (ép sao, bông tai Porata, bùa), Rồng Namec (đổi trứng),
  cùng menu điều hành qua NPC Con Mèo và Rồng Thiêng.

## Đang phát triển

1. **Hội thoại NPC còn lại**: Quy Lão Kame (kho báu dưới biển), Ông Gohan/Moori/Paragus,
   Thượng Đế, Thần Vũ Trụ, Kibit, Osin, Lính Canh, Quốc Vương, Bulma TL,
   Rồng Omega, Rồng 1–7 sao, BoMong, Karin, Whis/Bill/Vados, Jaco, CaliChick,
   Ghi Danh, Dr.Drieff, Cargo, Cui, Chopper/Nami/Franky, Đường Tăng, Lý Tiểu Nương...
   Các NPC này hiện dùng menu mặc định trong `Src/Models/Npc/NpcFactory.js`.

2. **Hệ thống Boss theo sự kiện**: hiển thị danh sách boss, tạo boss theo map
   (Dr. Bui Bui, Ya Con, Mabu 12h... ở các map 114–120). Điểm gọi đã chừa sẵn
   trong `GameMap.initBoss()`.

3. **Ghép đồ (Combine) các trường hợp còn lại**: ép sao trang bị, pha lê hóa,
   chuyển hóa trang bị, nâng cấp vật phẩm, nhập ngọc rồng, chế tạo đồ thiên sứ,
   luyện hóa chiến linh, nâng cấp linh thú, phân rã đồ thần linh.
   Nhóm Bông Tai Porata (cấp 1→2→3→4, mở chỉ số) đã hoàn thiện.

4. **Sự kiện và phụ bản lớn**: thách đấu PVP, Đại Hội Võ Thuật, đại chiến ngọc rồng
   đen, map MaBu, Doanh Trại, Bản Đồ Kho Báu, KhiGas/BDKB. Các lệnh tương ứng
   hiện báo “Chức năng đang bảo trì” thay vì lỗi.

5. **Hội thoại nhiệm vụ giai đoạn sau**: cơ chế đếm tiến trình đã chạy cho mọi
   nhiệm vụ; thoại chi tiết của các nhiệm vụ lớn hơn 11 đang được bổ sung.

6. **Mở hộp quà và kỹ năng đặc biệt qua vật phẩm**: các biến thể mở SKH/đồ sự kiện,
   kỹ năng theo hành tinh khi dùng item, giao bóng đổi thưởng sự kiện,
   mở các rương thưởng sự kiện.

7. **Hiệu ứng da (EffectSkin) chi tiết** và các hiệu ứng hiển thị nhỏ theo sau.

## Kiểm chứng

- Kiểm tra cú pháp toàn bộ mã nguồn (`node --check` trên toàn bộ `Src/`, `Test/`, `Tools/`).
- Chạy unit test khung giao thức: `npm test`.
- Kiểm tra đăng nhập thật bằng test client: `npm run test:client`
  (trao đổi khóa → đăng nhập → nhận thông tin phiên → vào map).
- Kiểm tra kết nối dữ liệu MySQL: `npm run test:mysql`.
