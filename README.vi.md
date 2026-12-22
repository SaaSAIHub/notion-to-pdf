[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · Tiếng Việt · [Português (Brasil)](README.pt-BR.md)

[![Notion to PDF — Thêm vào Chrome](docs/images/vi-landing.webp)](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=vi)

[↓ Thêm vào Chrome](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=vi)

# Notion to PDF — Lưu trang Notion dưới dạng PDF

Lưu biên bản họp, kế hoạch dự án hoặc lịch trình du lịch để đọc khi ngoại tuyến. Xuất ngay trên trang Notion và kiểm tra chỗ ngắt trang trong cửa sổ xem trước khi in của Chrome.

**Xuất ngay trên máy · Không cần đăng ký gói · Chrome 120 trở lên trên máy tính · 9 ngôn ngữ**

![Mùa xuân ở Kyoto — PDF](docs/images/vi-workspace.webp)

*Tệp PDF này được xuất từ một ghi chú du lịch giả định. Lịch trình và danh sách việc cần làm được giữ lại, còn thanh công cụ của Notion không xuất hiện trong bản in.*

## Tài liệu Notion dễ in và dễ đọc hơn

- **Tránh ngắt ảnh giữa các trang** · Bật tùy chọn ngắt trang ảnh để hạn chế một ảnh bị cắt giữa các trang. Ảnh quá cao có thể được thu nhỏ.
- **Mở nội dung thu gọn khi xuất** · Mở các khối thu gọn và nội dung lồng nhau được hỗ trợ khi xuất. Sau khi xử lý, trạng thái ban đầu được khôi phục.
- **Tỷ lệ in** · Chọn các mức tỷ lệ có sẵn từ 50% đến 100%. Điều chỉnh khổ giấy, hướng và phạm vi trang trong cửa sổ xem trước khi in.

## Cách lưu trang Notion thành PDF

1. Cài tiện ích từ [Cửa hàng Chrome trực tuyến](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=vi) rồi tải lại thẻ Notion.
2. Mở tài liệu ở chế độ toàn trang. Nhấn vào biểu tượng tiện ích để điều chỉnh các tùy chọn in.
3. Nhấn **Xuất PDF** ở góc trên bên phải. Giữ thẻ mở và kiểm tra các cảnh báo nếu có.
4. Chọn Lưu dưới dạng PDF trong cửa sổ in của trình duyệt. Kiểm tra bố cục và lưu tệp.

![Mùa xuân ở Kyoto — Xuất PDF](docs/images/vi-export.webp)

*Vòng tròn đỏ đánh dấu nút xuất trên trang minh họa.*

## Dùng lại cài đặt cho lần sau

![Tùy chọn in — Chọn ngôn ngữ](docs/images/vi-settings.webp)

Ngôn ngữ và tùy chọn in được lưu trên thiết bị này. Việc đổi ngôn ngữ giao diện không làm thay đổi nội dung tài liệu. Tiện ích dùng quyền `storage` của Chrome để lưu tùy chọn. Giao diện mặc định dùng ngôn ngữ của trình duyệt. Bạn có thể chọn ngôn ngữ khác.

**Mặc định** · Tránh ngắt ảnh giữa các trang (bật) · Mở nội dung thu gọn khi xuất (tắt) · Tỷ lệ in (100%)

## Mẹo khi in

- Nội dung chưa đọc đầy đủ sẽ được thông báo trước khi in. Cơ sở dữ liệu, ảnh được bảo vệ và nội dung nhúng bên ngoài có thể bị giới hạn.
- Chrome áp dụng thêm tỷ lệ in của trình duyệt. Đặt tỷ lệ của Chrome ở 100% để chỉ dùng tỷ lệ đã chọn trong tiện ích.

## Xử lý trên máy và quyền riêng tư

**Notion** · `app.notion.com` · `notion.so` · `notion.site`

Nội dung được xử lý cục bộ, không tải lên dịch vụ chuyển đổi từ xa. Việc tải trang Notion và ảnh vẫn có thể truy cập nguồn gốc của chúng. [Xem chính sách quyền riêng tư của tiện ích](https://cdn.pdftranslator.org/tam/cdn/chrome-notion-to-pdf-ext/privacy-policy.html)

## Bạn cần dịch tệp PDF?

Liên kết [PDFTranslator.org](https://pdftranslator.org/vi) mở một dịch vụ riêng và không chứa nội dung tài liệu. Bạn có thể tự quyết định có tải tệp PDF đã lưu lên dịch vụ đó hay không.

## Tạo bản dựng từ mã nguồn

Node.js 22+ · npm

```sh
npm ci
npm run build
```

Bật chế độ dành cho nhà phát triển tại `chrome://extensions`, chọn **Tải tiện ích đã giải nén** rồi chọn thư mục `dist`. Chạy các lệnh sau để kiểm thử và tạo tệp ZIP.

```sh
npx playwright install chromium
npm run check
npm run zip
```

[Lịch sử cập nhật](CHANGELOG.md)
