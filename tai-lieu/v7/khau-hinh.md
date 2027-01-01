# V7 nhóm 12: khẩu hình

Điểm tự chấm sau khi xem hình: **7,5/10, PASS**. Chưa nghe bằng tai: độ khớp mới kiểm bằng ảnh, phổ tiếng và số đo.

## Cách làm
1. **Giờ từng âm lấy từ mô hình giọng**, không cần bộ căn lời ngoài, không thêm gói hay model.
   - Kokoro (Anh, Nhật) tự tính độ dài từng âm trong mạng nhưng không xuất ra. `mo_dau_ra` nối thêm một đầu ra vào file ONNX lúc nạp, trọng số không đổi. Giờ trong mạng trễ 50 ms so với tiếng, đã bù (`TRE_KOKORO`).
   - VieNeu (Việt) không có độ dài, nhưng lớp chú ý số 6 bám đúng âm vị đang đọc, mỗi khung 80 ms. Lấy ba đầu chú ý làm mốc cho khỏi lạc câu, ranh giới do tiếng quyết.
   - WAV có sẵn: căn bằng tiếng. So với giờ của Kokoro, lệch đầu âm giữa là 14 ms, 90% dưới 50 ms.
   - Tiếng đọc ra giống bản trước từng byte (đối chiếu 4 câu kiểu cũ).
2. **Chỗ khép môi đặt theo đoạn tắc nghe được** ở dải 350–4500 Hz, không theo độ to.
3. **Trộn theo mức trội** (đồng cấu âm): h k g t mượn hình âm bên cạnh, môi chúm trước tiếng. Tiếng Việt: ong, ông, ung, óc khép môi ở cuối; ư không chúm.
4. **Lớp `dong-co/lop/khau.js`**: hòa từ nét mặt vào lời và ra khỏi lời, lấy hơi trước câu, mức gắng giọng theo `kieu`.
5. **`dau.js`**: O U tròn và hẹp lại, lưỡi lên ở L N T Đ, răng hàm tối đi, nét mặt sợ không còn giữ miệng há ở âm U.

## Lệnh kịch bản mới
`TÊN (t=… kieu=to): …` và `kieu=het`. `kieu=thi-tham` giờ có hình miệng riêng: hàm gần đứng yên, môi rõ hơn.

## Cache
`giong.json` có thêm `gio` và `gioTu` (`mo-hinh` hoặc `can-tieng`). Sửa hình miệng thì tăng `KHAU_PHIEN`: tính lại từ `gio` đã lưu, không đọc lại giọng. Sửa cách lấy giờ thì tăng `GIO_PHIEN`: đọc lại một lần. Action `giong` cài thêm `vi`, khóa cache đổi theo; CHƯA chạy thử trên Actions.

## Kiểm
```
node kinhdi.mjs lam V709
node cong-cu/anh-khau.mjs V709                  # ảnh miệng đúng giây từng âm, ra tam/khau/
node qa/v7.mjs --phim V709                      # đo nhóm 12
node --test thu/v7-khau-hinh.test.js            # có gài lỗi: môi trễ, môi không khép, A không mở
```
Phép đo so khe môi trên lưới mặt thật với WAV, bằng mã tách riêng với `khau.py`. V709: 45 mốc, lệch giữa 0,22 khung, 90% dưới 1,08, lớn nhất 1,86 (giới hạn 2). Âm M B P nào cũng có ít nhất một khung khép. Câu trong bản trộn lệch 0 ms.

V710 (hai người nói): 7 mốc, lớn nhất 0,48 khung. Đo trên phim này lộ ra M cuối lời ("name", "Mom") lấy nhầm khoảng im sau lời làm đáy, nên môi ngậm trễ hoặc bật ra sớm; đã sửa, môi ngậm tới khi hết tiếng. Phép đo "I phải bè" nay lấy bề ngang lớn nhất trong âm, vì đầu âm còn mang hình chúm của W ("wind"); I chúm suốt vẫn bị bắt, có bài gài lỗi.

## Còn lại
- V709 18,9 s: "trong phòng", âm ph dính vào chỗ khép môi của "trong" nên không thấy răng chạm môi.
- V709 8,5 s và 18,3 s: câu nói to, khe môi đổi tới 18 mm trong một khung, hơi gắt.
- US01 13,1 s: người ở xa và câu không có M B P, khẩu hình đúng nhưng nhỏ. Phóng to bản 1080 còn một vệt xám ở răng dưới. Cú này mới xem ảnh tĩnh từng âm, chưa dựng lại cả phim.
- V710: cảnh xa, miệng quá nhỏ để chấm bằng mắt, mới kiểm bằng số đo.
- Tiếng Nhật lấy được giờ, chưa có phim kiểm hình.
