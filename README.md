# ISO 286 Tolerance & Fits Calculator (TCVN 2244-99)

**Live Demo / Trải nghiệm trực tiếp:** https://huynhtruongtmt-art.github.io/Tolerance-Fits-Calculator/

---

## English

A precision mechanical engineering web application for calculating **ISO 286-1 / ISO 286-2** limits and fits alongside **ISO 2768-1** general tolerances, built with an *Industrial Precision* interface, full **EN / VI** bilingual support, and **Dark / Light** mode.

### Key Features
- **Complete ISO 286-1 / 286-2 Engine (`1 – 3150 mm`)**:
  - Supports all 21 ISO standard diameter steps (`1–3` through `>2500–3150 mm`) and fundamental deviation sub-steps.
  - Standard tolerance grades **IT1 – IT18** using tolerance factors $i = 0.45\sqrt[3]{D} + 0.001D$ ($D \le 500\text{ mm}$) and $I = 0.004D + 2.1$ ($D > 500\text{ mm}$).
  - Full hole (`A–ZC`) and shaft (`a–zc`) tolerance classes, including the exact $\Delta$ adjustment rule (`K, M, N` up to IT8; `P–ZC` up to IT7) and symmetric `JS / js` deviations.
  - Automatic fit classification (**Clearance**, **Transition**, **Interference**), $S_{max}/S_{min}$, $N_{max}/N_{min}$, and fit tolerance $T_f$.
- **Dynamic Pure-SVG Tolerance Zone Diagram**:
  - Auto-scaled relative to the Zero Line (`0`), displaying proportional Hole (blue) and Shaft (orange) zones, edge deviations (`ES, EI, es, ei`), and clearance/interference dimension arrows.
- **Workshop Productivity**:
  - **Hole Basis (H)** / **Shaft Basis (h)** toggle, ISO Preferred Fit presets (`H7/g6`, `H7/h6`, `H7/k6`, `H7/m6`, `H7/p6`, `H8/f7`, `H11/c11`), `µm` / `mm` unit switching, one-click CAD drawing callout copy, and practical assembly notes.
- **ISO 2768-1 General Tolerances Tab**:
  - Interactive lookup and full reference tables for untoleranced linear dimensions, external radii/chamfers, and angular dimensions across classes `f`, `m`, `c`, and `v`.

### Local Development
```bash
npm install
npm test
npm run dev
npm run build
```

---

## Tiếng Việt

Ứng dụng web kỹ thuật cơ khí chính xác giúp tính toán dung sai và lắp ghép theo tiêu chuẩn **ISO 286-1 / ISO 286-2 (TCVN 2244-99)** cùng bảng **dung sai chung ISO 2768-1 (TCVN 2263-1)**, hỗ trợ đầy đủ song ngữ **EN / VI** và giao diện **Tối / Sáng**.

### Tính năng nổi bật
- **Động cơ tính toán ISO 286-1 / 286-2 đầy đủ (`1 – 3150 mm`)**:
  - Bao phủ toàn bộ 21 khoảng kích thước danh nghĩa chuẩn và các khoảng chia nhỏ sai lệch cơ bản.
  - Cấp chính xác **IT1 – IT18**, đầy đủ 28 miền dung sai lỗ (`A–ZC`) và 28 miền dung sai trục (`a–zc`), tuân thủ quy tắc hiệu chỉnh $\Delta$ và miền đối xứng `JS / js`.
  - Tự động phân loại **Lắp lỏng**, **Lắp trung gian**, **Lắp chặt**, tính $S_{max}/S_{min}$, $N_{max}/N_{min}$ và dung sai lắp ghép $T_f$.
- **Sơ đồ Miền Dung sai SVG động**:
  - Tự động căn tỷ lệ theo Đường không (`0`), hiển thị miền Lỗ (xanh dương), Trục (cam), giá trị `ES, EI, es, ei` và mũi tên kích thước độ hở/độ dôi.
- **Tiện ích Xưởng & Bản vẽ CAD**:
  - Chuyển đổi nhanh **Hệ thống Lỗ (H)** / **Hệ thống Trục (h)**, các kiểu lắp ưu tiên ISO, đơn vị `µm` / `mm`, sao chép ký hiệu CAD một chạm và ghi chú ứng dụng/lắp ráp thực tế.
- **Tab Dung sai chung ISO 2768-1**:
  - Tra cứu nhanh kích thước dài, bán kính lượn/vát mép và kích thước góc cho các cấp `f`, `m`, `c`, `v`.
