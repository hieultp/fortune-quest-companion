// Bilingual (EN / VI) localization for ROKR Fortune Quest Companion.
// Stored per-device in localStorage so EN and VI phones play together in the same live room.

const LANG_KEY = "fq_lang";

export function getLang() {
  try {
    return localStorage.getItem(LANG_KEY) === "vi" ? "vi" : "en";
  } catch {
    return "en";
  }
}

export function setLang(lang) {
  const clean = lang === "vi" ? "vi" : "en";
  try {
    localStorage.setItem(LANG_KEY, clean);
  } catch { /* ignore in restricted environments */ }
  return clean;
}

// Strip Vietnamese diacritics for forgiving search (e.g. "xa hang" matches "Xả Hàng").
export function normSearch(str) {
  return String(str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

export function cardTitle(enName, viName, lang = getLang()) {
  if (lang === "vi" && viName) return `${enName} — ${viName}`;
  return enName;
}

export const COLOR_VI = {
  red: "Đỏ",
  yellow: "Vàng",
  blue: "Xanh dương",
  green: "Xanh lá"
};

export const RENT_LEVEL_LABELS_VI = [
  "Cơ bản",
  "Đủ bộ màu (×2)",
  "1 Nhà (Cấp 1)",
  "2 Nhà (Cấp 2)",
  "Công trình biểu tượng"
];

// Keep physical English city names for fast board matching; localize landmarks & color sets.
export const CITY_VI = {
  kl: { name: "Kuala Lumpur", landmark: "Tháp Đôi Petronas", group: "Xanh Ô-liu" },
  rio: { name: "Rio de Janeiro", landmark: "Tượng Chúa Cứu Thế", group: "Xanh Ô-liu" },
  delhi: { name: "Delhi", landmark: "Cổng Ấn Độ (India Gate)", group: "Vàng" },
  dubai: { name: "Dubai", landmark: "Tháp Burj Khalifa", group: "Vàng" },
  sydney: { name: "Sydney", landmark: "Tháp Sydney", group: "Xanh Da Trời" },
  tokyo: { name: "Tokyo", landmark: "Cổng Torii", group: "Xanh Da Trời" },
  moscow: { name: "Moscow", landmark: "Nhà thờ Thánh Basil", group: "Đỏ" },
  shanghai: { name: "Shanghai", landmark: "Tháp Minh Châu Phương Đông", group: "Đỏ" },
  pisa: { name: "Pisa", landmark: "Tháp Nghiêng Pisa", group: "Xanh Ngọc" },
  zurich: { name: "Zurich", landmark: "Nhà thờ Grossmünster", group: "Xanh Ngọc" },
  paris: { name: "Paris", landmark: "Tháp Eiffel", group: "Tím" },
  cologne: { name: "Cologne", landmark: "Nhà thờ Cologne", group: "Tím" },
  amsterdam: { name: "Amsterdam", landmark: "Cối Xay Gió Hà Lan", group: "Cam" },
  london: { name: "London", landmark: "Tháp Big Ben (Elizabeth)", group: "Cam" },
  toronto: { name: "Toronto", landmark: "Tháp CN", group: "Xanh Dương Đậm" },
  newyork: { name: "New York", landmark: "Tòa nhà Empire State", group: "Xanh Dương Đậm" }
};

export const EVENT_VI = {
  "rent-hike": { viName: "Tăng Tiền Thuê", text: "Mọi ô đất đều tăng thêm $20 tiền thuê." },
  "rent-aid": { viName: "Hỗ Trợ Tiền Thuê", text: "Mọi ô đất đều được giảm $20 tiền thuê." },
  "bad-weather": { viName: "Thời Tiết Xấu", text: "Tất cả người chơi bị -1 bước ở lượt kế tiếp." },
  "weekday": { viName: "Ngày Thường", text: "Tất cả người chơi được đi thêm 1 bước ở lượt kế tiếp." },
  "lucky-day": { viName: "Ngày May Mắn", text: "Tất cả người chơi rút 1 thẻ Cơ Hội (Chance)." },
  "quiz-day": { viName: "Ngày Đố Vui", text: "Tất cả người chơi rút 1 thẻ Đố Vui (Q&A)." },
  "travel-day": { viName: "Ngày Du Lịch", text: "Tất cả người chơi di chuyển tới Sân Bay (Airport)." },
  "shopping-day": { viName: "Ngày Mua Sắm", text: "Tất cả người chơi di chuyển tới Cửa Hàng (Shop)." },
  "earthquake": { viName: "Động Đất", text: "Tất cả công trình bị giảm 1 cấp (tối thiểu cấp 1)." },
  "snitch": { viName: "Mách Lẻo", text: "Tất cả người chơi bị đưa vào Tù (Đảo Hoang)." }
};

export const CHANCE_VI = {
  "Aid the Poor": { viName: "Cứu Trợ Người Nghèo", text: "Chuyển $200 cho người chơi ít tiền nhất." },
  "Big Buyer": { viName: "Khách Mua Lớn", text: "Trả $50 cho mỗi người chơi khác." },
  "Big Spender": { viName: "Chi Tiêu Mạnh Tay", text: "Trả gấp đôi chi phí ($200) để mua 1 thẻ Vật Phẩm (Item) — bắt buộc thực hiện." },
  "Build Crew": { viName: "Đội Xây Dựng", text: "Nâng cấp 1 công trình của bạn thêm 1 cấp (tối đa cấp 3). Cần sở hữu đủ bộ màu không thế chấp." },
  "Burglary": { viName: "Trộm Cắp", text: "Bị bắt quả tang ăn trộm. Vào Tù ngay lập tức." },
  "Charity Fund": { viName: "Quỹ Từ Thiện", text: "Quay 1 lần. Đóng góp $10 × số quay được cho Ngân hàng." },
  "Debt Crisis": { viName: "Khủng Hoảng Nợ", text: "Bảo hiểm phá sản: Nhận ngay $100 từ Ngân hàng." },
  "Demolition": { viName: "Phá Dỡ", text: "Một công trình của bạn bị giảm 1 cấp (tối thiểu cấp 1)." },
  "Dividend": { viName: "Chia Cổ Tức", text: "Thu $50 từ mỗi người chơi khác." },
  "Flight Delay": { viName: "Trễ Chuyến Bay", text: "Do thời tiết xấu, đứng yên tại chỗ ở lượt kế tiếp." },
  "Free Flight": { viName: "Chuyến Bay Miễn Phí", text: "Chọn một thành phố bất kỳ và bay thẳng tới đó miễn phí." },
  "Jackpot": { viName: "Trúng Độc Đắc", text: "Bạn thắng lớn! Nhận ngay $100." },
  "Lucky Draw": { viName: "Rút Thăm May Mắn", text: "Rút 1 thẻ tùy chọn từ chồng Sự Kiện (Event), Đố Vui (Q&A), hoặc Vật Phẩm (Item)." },
  "Lucky Turn": { viName: "Lượt May Mắn", text: "Quay thêm 1 lần nữa và di chuyển đúng số bước đó." },
  "Robin Hood": { viName: "Robin Hood", text: "Lấy $200 từ người chơi giàu nhất." },
  "Shopping Time": { viName: "Giờ Mua Sắm", text: "Đang hên! Đi thẳng đến ô Cửa Hàng (Shop)." },
  "Surcharge": { viName: "Phụ Thu", text: "Quay 1 lần. Chọn 1 người chơi mục tiêu để họ mất $10 × số quay được." },
  "Take Back": { viName: "Đi Lùi", text: "Quay 1 lần và di chuyển lùi lại đúng số bước đó." },
  "Tax Check": { viName: "Kiểm Tra Thuế", text: "Bị tố cáo trốn thuế: nộp phạt $100 cho Ngân hàng." },
  "Visa Denied": { viName: "Bị Từ Chối Visa", text: "Quay về ô Bắt Đầu (GO). Bạn không nhận được tiền thưởng." }
};

export const ITEM_VI = {
  "Arrest": { viName: "Bắt Giữ", text: "Đưa một người chơi mục tiêu vào Tù (Đảo Hoang)." },
  "Back Tax": { viName: "Truy Thu Thuế", text: "Một người chơi mục tiêu phải trả $50 cho mỗi ô đất họ sở hữu." },
  "Build": { viName: "Xây Dựng (+2)", text: "Chọn 1 ô đất của bạn để tăng +2 cấp công trình. Cần sở hữu đủ bộ màu không thế chấp." },
  "Clearance Sale": { viName: "Xả Hàng", text: "Chọn 2 thành phố liền kề nhau (cùng màu hay khác màu đều được). Công trình trên cả 2 ô bị giảm 1 cấp (chỉ giảm nhà/biểu tượng, về tối đa cấp 0; không mất đất)." },
  "Demolish": { viName: "Phá Hủy", text: "Giảm 1 cấp công trình của một người chơi mục tiêu (chỉ giảm nhà/biểu tượng, về tối đa cấp 0; không mất đất)." },
  "Freeze": { viName: "Đóng Băng", text: "Một người chơi mục tiêu không thể di chuyển ở lượt tiếp theo." },
  "Immunity": { viName: "Miễn Nhiễm", text: "Hủy bỏ 1 hiệu ứng bất lợi bất kỳ (được dùng phản công bất cứ lúc nào; không chặn tiền thuê thường). Cũng dùng để ra Tù ngay." },
  "Loot Item": { viName: "Cướp Vật Phẩm", text: "Rút ngẫu nhiên (úp mặt) 1 thẻ Vật Phẩm (Item) từ tay một người chơi mục tiêu." },
  "Lucky Turn": { viName: "Lượt May Mắn", text: "Dùng trước khi quay: người chơi ngồi bên trái sẽ trả tiền thuê thay bạn trong lượt này." },
  "Relocation": { viName: "Đổi Đất", text: "Hoán đổi 1 ô đất của bạn với 1 ô đất của đối thủ (nếu có nhà trên đất, chủ cũ bán lại nhà cho Ngân hàng bằng nửa giá trước)." },
  "Slowpoke": { viName: "Rùa Bò", text: "Kết quả quay của một người chơi mục tiêu luôn là 1 trong 2 lượt kế tiếp." },
  "Spin Control": { viName: "Điều Khiển Vòng Quay", text: "Tự chọn con số (1–6) mong muốn cho lượt quay kế tiếp." },
  "Split": { viName: "Chia Đôi Tiền", text: "Gộp tiền của bạn với 1 người chơi mục tiêu rồi chia đôi tổng số tiền (nếu lẻ $1, người dùng thẻ giữ)." },
  "Swap": { viName: "Hoán Đổi Vị Trí", text: "Dùng trước khi quay: đổi chỗ với người chơi khác (không ở trong Tù), sau đó quay đi từ vị trí mới." },
  "Wealth": { viName: "Phát Tài", text: "Nhận ngay $500 từ Ngân hàng." }
};

export const RULES_VI = [
  {
    title: "Một Lượt Chơi Diễn Ra Như Thế Nào? (Ví Dụ)",
    items: [
      "1. Trước khi quay (Tùy chọn): Bạn có thể dùng 1 thẻ Vật Phẩm (Item) bí mật (tối đa 1 thẻ/lượt, CHỈ trước khi quay). Ví dụ: Minh quyết định giữ thẻ Split lại để dùng sau.",
      "2. Quay bi & Di chuyển: Quay vòng bi số 1–6 → vào ô số 4. Đi 4 bước theo chiều kim đồng hồ. (Nếu đi qua hoặc dừng tại GO, bấm ngay Qua GO (+$200) và rút 1 thẻ Item.)",
      "3. Xử lý ô dừng chân: Đất trống (vd: Shanghai $400) → mua $400 HOẶC từ chối để mở Đấu giá 50% (khởi điểm $200). Đất đối thủ → trả tiền thuê (nếu chủ quên đòi trước lượt quay tiếp theo thì được miễn phí!). Ô chức năng → rút Chance/Event/Item/Q&A. Ô đặc biệt → Cửa Hàng ($100), Sân Bay ($150) hoặc Đảo Hoang.",
      "4. Thao tác bất cứ lúc nào (Tùy chọn): Xây/bán nhà hoặc Biểu tượng trên bộ màu đủ, thế chấp/chuộc đất, hoặc thương lượng giao dịch đất với người khác.",
      "5. Kết thúc lượt: Chuyển lượt sang người ngồi bên trái bạn."
    ]
  },
  {
    title: "Chuẩn bị & Tiền khởi điểm ($2,000)",
    items: [
      "Mỗi người chơi khởi đầu với $2,000 (5×$1, 1×$5, 2×$10, 1×$20, 3×$50, 3×$100, 3×$500) và 2 thẻ Vật Phẩm (Item) giữ bí mật.",
      "Xáo riêng 4 chồng thẻ Item, Chance, Event, Q&A và đặt úp lên bàn cờ; thả 1 viên bi thép vào vòng quay 1–6.",
      "Quay chọn thứ tự lượt: người có số lớn nhất đi trước, sau đó xoay vòng sang bên trái (theo chiều kim đồng hồ)."
    ]
  },
  {
    title: "Mua đất, Đấu giá & Tiền thuê",
    items: [
      "Vào ô đất chưa có chủ: mua theo giá niêm yết, HOẶC ô đất sẽ lập tức đem ra đấu giá công khai.",
      "Đấu giá khởi điểm ở 50% giá bán (bước giá tối thiểu $1, trả giá tự do). Không ai trả giá = trả lại Ngân hàng.",
      "Sở hữu đủ 2 thành phố cùng màu = tiền thuê tăng gấp đôi, và được phép xây nhà & công trình biểu tượng.",
      "Luật quên thu tiền thuê: nếu chủ đất không đòi tiền thuê trước khi người tiếp theo quay vòng, người ở nhờ được miễn phí!"
    ]
  },
  {
    title: "Ô Đặc Biệt & Đảo Hoang (Nhà Tù)",
    items: [
      "Điểm Bắt Đầu (GO): đi qua hoặc dừng tại đây → nhận $200 từ Ngân hàng + rút 1 thẻ Vật Phẩm (Item).",
      "Cửa Hàng (Shop): trả $100 để chọn rút 1 thẻ bất kỳ từ 1 trong 4 chồng thẻ.",
      "Sân Bay (Airport): trả $150 để bay thẳng tới ô đất bất kỳ (bay thẳng — không nhận thưởng GO).",
      "Đảo Hoang (Nhà Tù): kết thúc lượt ngay lập tức. Khi ở tù vẫn được thu tiền thuê, đấu giá, xây/thế chấp & giao dịch đất.",
      "Cách ra Tù: (1) nộp phạt $50 đầu lượt, (2) dùng thẻ Miễn Nhiễm (Immunity), hoặc (3) quay trúng số 6 (số lớn nhất trên vòng 1–6; tối đa 3 lượt, hết 3 lượt buộc nộp $50 và đi theo số vừa quay)."
    ]
  },
  {
    title: "4 Ô Chức Năng (4 Chồng Thẻ)",
    items: [
      "Cơ Hội (Chance): thực hiện hiệu ứng ngay lập tức, sau đó đặt lại xuống đáy chồng thẻ.",
      "Sự Kiện (Event): đặt ngửa lên bàn; hiệu ứng duy trì cho đến khi có thẻ Sự Kiện mới xuất hiện.",
      "Vật Phẩm (Item): giữ kín trên tay; tối đa 1 thẻ mỗi lượt, và CHỈ được dùng trước khi bắt đầu lượt của bạn (trừ Immunity).",
      "Đố Vui (Q&A): trả lời đúng thưởng $100 từ Ngân hàng; trả lời sai không bị phạt."
    ]
  },
  {
    title: "Xây dựng, Công trình Biểu tượng & Giao dịch",
    items: [
      "Phải sở hữu ĐỦ các ô đất cùng màu và không có ô nào đang thế chấp mới được xây (kể cả khi dùng thẻ Build / Build Crew).",
      "Luật xây đều: cả 2 thành phố cùng màu phải có Cấp 1 trước khi xây Cấp 2; cả 2 phải có Cấp 2 mới được lên Cấp 3 (Biểu tượng).",
      "Nâng cấp Biểu tượng (Cấp 3): trả nhà về Ngân hàng và nhấn ô biểu tượng để bật mô hình 3D lên. Không nhấn nhiều công trình cùng lúc.",
      "Giao dịch đất: phải bán hết nhà của bộ màu đó về Ngân hàng trước. Đất đang thế chấp vẫn giao dịch được; chủ mới phải chọn chuộc ngay (+10%) hoặc trả 10% giá trị thế chấp để giữ nợ."
    ]
  },
  {
    title: "Xoay vốn, Thế chấp & Phá sản",
    items: [
      "Bán công trình/nhà lại cho Ngân hàng bằng nửa giá mua, bán giảm dần từng cấp (công trình biểu tượng hạ xuống Cấp 2).",
      "Thế chấp: phải bán hết nhà trên ô đó trước, úp thẻ chủ quyền xuống để nhận tiền thế chấp. Chuộc lại = tiền thế chấp + 10%.",
      "Đất thế chấp không thu được tiền thuê, nhưng ô còn lại cùng màu (không thế chấp) vẫn giữ tiền thuê gấp đôi.",
      "Phá sản do nợ người chơi: chuyển hết đất thế chấp + thẻ Item (chủ mới chuộc ngay hoặc nộp 10%). Phá sản do nợ Ngân hàng: trả toàn bộ đất (xóa thế chấp) → đấu giá ngay lập tức."
    ]
  },
  {
    title: "Giải Đáp Luật & Thẻ Bài Hay Nhầm (FAQ)",
    items: [
      "Immunity (Miễn Nhiễm): Ngoại lệ DUY NHẤT về thời điểm dùng Item — được dùng phản công bất cứ lúc nào để chặn thẻ Item, Chance hoặc Event bất lợi nhắm vào bạn (hoặc ra Tù). KHÔNG chặn tiền thuê đất thông thường.",
      "Build (+2) & Build Crew (+1): Nâng cấp miễn phí (tối đa Cấp 3 Biểu tượng) khi đã đủ bộ màu không thế chấp; được phép bỏ qua luật xây đều trên ô đất được chọn.",
      "Relocation (Đổi Đất): Đổi 1 ô đất của bạn lấy 1 ô đất của đối thủ (phải đang sở hữu ít nhất 1 ô đất). Nếu ô đất có nhà, chủ cũ phải bán nhà về Ngân hàng bằng nửa giá trước.",
      "Clearance Sale & Demolish vs. Earthquake/Demolition: Chỉ tác động lên công trình (không bao giờ mất quyền sở hữu đất). Clearance Sale & Demolish có thể hạ thẳng về Cấp 0 (đất trống); còn Earthquake & Demolition chỉ hạ tối thiểu về Cấp 1. Hai thành phố liền kề = bất kỳ hai ô thành phố nào kề nhau theo vòng bàn cờ (cùng màu hay khác màu đều được).",
      "Loot Item (Cướp Vật Phẩm): Rút mù ngẫu nhiên — mục tiêu xòe úp bài Item để bạn rút 1 lá (không được chọn người không có thẻ Item nào).",
      "Swap & Lucky Turn (Item): Đều phải dùng TRƯỚC KHI QUAY. Swap không được đổi với người trong Tù; không kích hoạt ô vừa đổi tới mà quay đi ngay từ đó. Lucky Turn dùng như khiên đặt trước lượt (nếu vào đất đối thủ lượt đó thì người còn chơi bên trái trả tiền thuê thay).",
      "Big Spender, Robin Hood & Aid the Poor: Big Spender bắt buộc trả $200 (gấp đôi giá Shop) lấy 1 thẻ Item. Robin Hood & Aid the Poor xét theo tiền mặt; hòa tiền thì người rút thẻ chọn; nếu chính bạn giàu/nghèo nhất thì nhắm tới người giàu/nghèo thứ nhì.",
      "Thẻ Event tức thì, Bay thẳng & Take Back: Các thẻ Event kích hoạt tức thì (Travel/Shopping/Lucky/Quiz Day, Earthquake, Snitch) nổ 1 lần ngay khi rút, rồi đặt ngửa thay thế thẻ Event cũ. Mọi hiệu ứng bay/dịch chuyển thẳng và đi lùi (Take Back) đều KHÔNG nhận thưởng GO."
    ]
  },
  {
    title: "Mẹo Phần Cứng & Luật Chơi Nhanh",
    items: [
      "Bật nguồn: nhấn tất cả 16 công trình biểu tượng xuống hết cỡ trước, sau đó cắm cáp USB-C (5V ≥ 1000mA).",
      "Đèn bị lỗi: nhấn công trình có đèn lỗi xuống hết cỡ và giữ yên 3 giây rồi thả ra để đặt lại.",
      "Chơi nhanh chuẩn hãng: không thêm luật tự chế, không mua đất là bắt buộc đấu giá, không cho vay tiền, không miễn tiền thuê."
    ]
  }
];

// All 116 built-in Q&A translations (16 official + 100 expanded).
// Option A and B strictly align 1-to-1 with data.js so synced `swapped` works identically across EN & VI phones!
export const QA_VI = {
  // 16 Official Q&A Cards (01-16)
  "off-01": { city: "Toronto", landmark: "Tháp CN", q: "Tháp CN ở Toronto bị sét đánh khoảng bao nhiêu lần mỗi năm?", a: "75 lần", b: "50 lần", fact: "Hệ thống cột thu lôi kim loại trên đỉnh tháp hấp thụ an toàn khoảng 75 cú sét mỗi năm." },
  "off-02": { city: "New York", landmark: "Tòa nhà Empire State", q: "Tòa nhà Empire State mất bao nhiêu ngày để xây dựng?", a: "590 ngày", b: "410 ngày", fact: "Được xây với tốc độ kỷ lục giai đoạn 1930–1931 chỉ trong 1 năm 45 ngày (410 ngày)." },
  "off-03": { city: "Shanghai", landmark: "Tháp Minh Châu Phương Đông", q: "Tháp Minh Châu Phương Đông ở Thượng Hải hoàn thành vào năm nào?", a: "1992", b: "1994", fact: "Công trình hoàn tất vào tháng 10 năm 1994 và mở cửa đón khách vào năm 1995." },
  "off-04": { city: "Tokyo", landmark: "Cổng Torii", q: "Tại Nhật Bản có khoảng bao nhiêu cổng Torii?", a: "Khoảng 50.000", b: "Hơn 100.000", fact: "Nhật Bản có hơn 80.000 đền Thần đạo, nhiều đền sở hữu hàng loạt cổng Torii nên tổng số vượt xa 100.000." },
  "off-05": { city: "London", landmark: "Tháp Big Ben", q: "Quả chuông Big Ben nằm bên trong tòa tháp nào?", a: "Tháp Elizabeth", b: "Tháp Luân Đôn", fact: "Big Ben là biệt danh của quả chuông lớn bên trong Tháp Elizabeth tại cung điện Westminster." },
  "off-06": { city: "Delhi", landmark: "Cổng Ấn Độ (India Gate)", q: "Cổng Ấn Độ (India Gate) tọa lạc trên con đường nào?", a: "Aurobindo Marg", b: "Kartavya Path", fact: "Trước đây gọi là đại lộ Rajpath, con đường nghi lễ này được đổi tên thành Kartavya Path năm 2022." },
  "off-07": { city: "Zurich", landmark: "Nhà thờ Grossmünster", q: "Nghệ sĩ hiện đại Thụy Sĩ nào đã thiết kế cửa sổ kính màu cho Nhà thờ Zurich?", a: "Mondrian", b: "Giacometti", fact: "Danh họa Thụy Sĩ Augusto Giacometti đã sáng tác bộ kính màu nổi tiếng của Grossmünster năm 1932." },
  "off-08": { city: "Kuala Lumpur", landmark: "Tháp Đôi Petronas", q: "Tầng cao nhất mà thang máy lên tới được trong Tháp Đôi Petronas là tầng mấy?", a: "Tầng 88", b: "Tầng 86", fact: "Tuy tháp có 88 tầng nhưng thang máy chỉ chở khách lên tới đài quan sát ở tầng 86." },
  "off-09": { city: "Rio de Janeiro", landmark: "Tượng Chúa Cứu Thế", q: "Tượng Chúa Cứu Thế tọa lạc trên ngọn núi nào?", a: "Núi Sugarloaf", b: "Núi Corcovado", fact: "Bức tượng sừng sững trên đỉnh núi Corcovado cao 700 m giữa Công viên Quốc gia Tijuca." },
  "off-10": { city: "Pisa", landmark: "Tháp Nghiêng Pisa", q: "Mục đích ban đầu khi xây dựng Tháp Nghiêng Pisa là gì?", a: "Tháp chuông (Campanile)", b: "Tháp cổng nhà thờ", fact: "Tháp được thiết kế làm tháp chuông đứng độc lập (campanile) cho Nhà thờ chính tòa Pisa." },
  "off-11": { city: "Sydney", landmark: "Tháp Sydney", q: "Tổng chiều cao chính thức của Tháp Sydney là bao nhiêu?", a: "259 m", b: "309 m", fact: "Tháp Sydney cao 309 m ngay giữa trung tâm, là công trình độc lập cao nhất thành phố Sydney." },
  "off-12": { city: "Dubai", landmark: "Tháp Burj Khalifa", q: "Tòa tháp cao nhất ở Dubai tên là gì?", a: "Burj Khalifa", b: "Tháp Eiffel", fact: "Với chiều cao 828 m, Burj Khalifa là công trình nhân tạo cao nhất thế giới." },
  "off-13": { city: "Cologne", landmark: "Nhà thờ Cologne", q: "Nhà thờ Cologne được xây theo phong cách kiến trúc nào?", a: "Gothic", b: "Baroque", fact: "Khởi công từ năm 1248, Nhà thờ Cologne là tuyệt tác của kiến trúc High Gothic." },
  "off-14": { city: "Moscow", landmark: "Nhà thờ Thánh Basil", q: "Ngày nay Nhà thờ Thánh Basil chủ yếu được dùng làm gì?", a: "Nhà thờ", b: "Bảo tàng", fact: "Từ năm 1928 đến nay, công trình hoạt động chủ yếu như một chi nhánh của Bảo tàng Lịch sử Quốc gia Nga." },
  "off-15": { city: "Paris", landmark: "Tháp Eiffel", q: "Màn trình diễn ánh sáng lấp lánh của Tháp Eiffel ra mắt lần đầu nhân dịp nào?", a: "Chào thiên niên kỷ 2000", b: "Triển lãm Paris 1889", fact: "Hệ thống 20.000 bóng đèn nhấp nháy ra mắt đúng đêm giao thừa đón năm 2000." },
  "off-16": { city: "Amsterdam", landmark: "Cối Xay Gió Hà Lan", q: "Ngày Cối Xay Gió Quốc gia Hà Lan diễn ra vào cuối tuần thứ mấy của tháng 5?", a: "Cuối tuần thứ hai", b: "Cuối tuần thứ ba", fact: "Hằng năm vào cuối tuần thứ hai của tháng 5, hàng trăm cối xay gió cổ trên khắp Hà Lan mở cửa đón khách." },

  // 100 Expanded Trivia Questions (exp-01..exp-100)
  // Kuala Lumpur (6)
  "exp-01": { city: "Kuala Lumpur", landmark: "Tháp Đôi Petronas", q: "Cây cầu kính Skybridge nối hai tòa Tháp Đôi Petronas nằm ở tầng nào?", a: "Tầng 41 và 42", b: "Tầng 60 và 61", fact: "Cây cầu hai tầng Skybridge nối tầng 41 và 42 ở độ cao 170 m so với mặt đất." },
  "exp-02": { city: "Kuala Lumpur", landmark: "Tháp Đôi Petronas", q: "Kiến trúc sư trưởng thiết kế Tháp Đôi Petronas là ai?", a: "César Pelli", b: "Norman Foster", fact: "Kiến trúc sư người Mỹ gốc Argentina César Pelli đã thiết kế tháp theo họa tiết hình học Hồi giáo." },
  "exp-03": { city: "Kuala Lumpur", landmark: "Tháp Đôi Petronas", q: "Mặt bằng mỗi tòa Tháp Đôi Petronas có hình học gì?", a: "Ngôi sao 8 cánh", b: "Hình lục giác đều", fact: "Mặt bằng lấy cảm hứng từ biểu tượng Rub el Hizb — ngôi sao 8 cánh tượng trưng cho sự đoàn kết và hài hòa." },
  "exp-04": { city: "Kuala Lumpur", landmark: "Tháp Đôi Petronas", q: "Chiều cao tính cả chóp nhọn của Tháp Đôi Petronas là khoảng bao nhiêu?", a: "452 m", b: "320 m", fact: "Với độ cao 451,9 m, đây vẫn là tòa tháp đôi cao nhất thế giới." },
  "exp-05": { city: "Kuala Lumpur", landmark: "Tháp Đôi Petronas", q: "Vì sao cầu Skybridge không được bắt vít cứng vào hai tòa tháp Petronas?", a: "Để hai tháp đung đưa theo gió", b: "Để hạ xuống mặt đất bảo trì", fact: "Cầu đặt trên gối trượt khổng lồ giúp cầu dịch chuyển linh hoạt khi hai tháp lắc nhẹ độc lập trong gió lớn." },
  "exp-06": { city: "Kuala Lumpur", landmark: "Tháp Đôi Petronas", q: "Tên gọi 'Kuala Lumpur' trong tiếng Mã Lai nghĩa đen là gì?", a: "Ngã ba sông bùn lầy", b: "Bến cảng vàng", fact: "Thành phố hình thành tại nơi hợp lưu đục phù sa của hai con sông Gombak và Klang." },

  // Rio de Janeiro (6)
  "exp-07": { city: "Rio de Janeiro", landmark: "Tượng Chúa Cứu Thế", q: "Tượng Chúa Cứu Thế được tạc theo phong cách nghệ thuật nào?", a: "Art Deco", b: "Tân cổ điển", fact: "Đây là một trong những tác phẩm điêu khắc phong cách Art Deco lớn nhất thế giới." },
  "exp-08": { city: "Rio de Janeiro", landmark: "Tượng Chúa Cứu Thế", q: "Mặt ngoài Tượng Chúa Cứu Thế được ốp bằng hàng triệu mảnh đá màu nhạt nào?", a: "Đá xà phòng (Soapstone)", b: "Đá cẩm thạch trắng", fact: "Sáu triệu mảnh đá xà phòng bảo vệ lõi bê tông cốt thép khỏi mưa nhiệt đới và sét đánh." },
  "exp-09": { city: "Rio de Janeiro", landmark: "Tượng Chúa Cứu Thế", q: "Tượng Chúa Cứu Thế chính thức khánh thành vào năm nào?", a: "1931", b: "1954", fact: "Bức tượng khánh thành ngày 12/10/1931 sau chín năm thi công." },
  "exp-10": { city: "Rio de Janeiro", landmark: "Tượng Chúa Cứu Thế", q: "Sải tay dang rộng của Tượng Chúa Cứu Thế dài bao nhiêu?", a: "28 m", b: "14 m", fact: "Bức tượng cao 30 m (chưa tính bệ 8 m) với sải tay rộng ấn tượng tới 28 m." },
  "exp-11": { city: "Rio de Janeiro", landmark: "Tượng Chúa Cứu Thế", q: "Vườn quốc gia nào bao quanh núi Corcovado tại Rio?", a: "Vườn quốc gia Tijuca", b: "Vườn quốc gia Iguazu", fact: "Tijuca là một trong những khu rừng mưa đô thị lớn nhất thế giới, được trồng lại từ thế kỷ 19." },
  "exp-12": { city: "Rio de Janeiro", landmark: "Tượng Chúa Cứu Thế", q: "Tên thành phố 'Rio de Janeiro' dịch ra nghĩa là gì?", a: "Dòng sông tháng Giêng", b: "Vịnh hoàng hôn", fact: "Các nhà thám hiểm Bồ Đào Nha đến đây ngày 1/1/1502 và tưởng nhầm vịnh Guanabara là cửa sông." },

  // Delhi (6)
  "exp-13": { city: "Delhi", landmark: "Cổng Ấn Độ (India Gate)", q: "Ai là kiến trúc sư thiết kế Cổng Ấn Độ ở New Delhi?", a: "Sir Edwin Lutyens", b: "Gustave Eiffel", fact: "Kiến trúc sư người Anh Sir Edwin Lutyens thiết kế India Gate cùng phần lớn trung tâm New Delhi." },
  "exp-14": { city: "Delhi", landmark: "Cổng Ấn Độ (India Gate)", q: "Cổng Ấn Độ ban đầu được xây để tưởng niệm binh sĩ Ấn Độ hy sinh trong cuộc chiến nào?", a: "Thế chiến thứ nhất", b: "Thế chiến thứ hai", fact: "Hơn 13.000 tên binh sĩ hy sinh trong Thế chiến I và Chiến tranh Anh–Afghanistan lần thứ 3 được khắc lên cổng." },
  "exp-15": { city: "Delhi", landmark: "Cổng Ấn Độ (India Gate)", q: "Cổng Ấn Độ cao bao nhiêu mét?", a: "42 m", b: "75 m", fact: "Cao 42 m, công trình thường được ví như Khải Hoàn Môn của Paris." },
  "exp-16": { city: "Delhi", landmark: "Cổng Ấn Độ (India Gate)", q: "Loại đá nào tạo nên sắc vàng-đỏ ấm áp của Cổng Ấn Độ?", a: "Đá sa thạch Bharatpur", b: "Đá travertine Ý", fact: "Màu sắc ấm đặc trưng đến từ đá sa thạch vàng và đỏ khai thác ở bang Rajasthan." },
  "exp-17": { city: "Delhi", landmark: "Cổng Ấn Độ (India Gate)", q: "Đại lộ Kartavya Path trước khi đổi tên năm 2022 có tên là gì?", a: "Rajpath", b: "Janpath", fact: "Rajpath ('Con đường của Vua') được đổi thành Kartavya Path ('Con đường Bổn phận') vào tháng 9/2022." },
  "exp-18": { city: "Delhi", landmark: "Cổng Ấn Độ (India Gate)", q: "Cổng Ấn Độ chính thức khánh thành vào năm nào?", a: "1931", b: "1947", fact: "Đặt viên đá đầu tiên năm 1921 và khánh thành đúng 10 năm sau đó vào năm 1931." },

  // Dubai (6)
  "exp-19": { city: "Dubai", landmark: "Tháp Burj Khalifa", q: "Tháp Burj Khalifa tính cả phần chóp nhọn cao bao nhiêu?", a: "828 m", b: "682 m", fact: "Ở độ cao 828 m, tháp phá vỡ kỷ lục thế giới trước đó hơn 300 mét." },
  "exp-20": { city: "Dubai", landmark: "Tháp Burj Khalifa", q: "Trong suốt thời gian xây dựng trước lễ khánh thành, Burj Khalifa có tên là gì?", a: "Burj Dubai", b: "Tháp Al-Noor", fact: "Tháp được đổi tên thành Burj Khalifa vào lễ khai trương năm 2010 để vinh danh Tổng thống UAE Khalifa bin Zayed Al Nahyan." },
  "exp-21": { city: "Dubai", landmark: "Tháp Burj Khalifa", q: "Hình dáng tự nhiên nào truyền cảm hứng cho mặt bằng chữ Y của Burj Khalifa?", a: "Hoa thủy tiên sa mạc", b: "Lá cọ", fact: "Mặt bằng 3 cánh chữ Y mô phỏng loài hoa Hymenocallis bản địa và giúp giảm lực cản gió." },
  "exp-22": { city: "Dubai", landmark: "Tháp Burj Khalifa", q: "Tháp Burj Khalifa chính thức khai trương vào năm nào?", a: "2010", b: "2015", fact: "Burj Khalifa khánh thành với màn pháo hoa hoành tráng ngày 4/1/2010." },
  "exp-23": { city: "Dubai", landmark: "Tháp Burj Khalifa", q: "Burj Khalifa có bao nhiêu tầng sử dụng được (habitable floors)?", a: "163 tầng", b: "118 tầng", fact: "Tháp có 163 tầng sử dụng cùng hàng chục tầng kỹ thuật bên trong phần chóp." },
  "exp-24": { city: "Dubai", landmark: "Tháp Burj Khalifa", q: "Vì sao người ở các tầng trên cùng của Burj Khalifa kết thúc giờ nhịn ăn tháng Ramadan muộn hơn mặt đất?", a: "Họ thấy mặt trời lặn lâu hơn", b: "Tòa nhà dùng múi giờ riêng", fact: "Nhờ độ cao cực lớn, mặt trời vẫn còn thấy thêm khoảng 2–3 phút nữa từ các tầng cao." },

  // Sydney (6)
  "exp-25": { city: "Sydney", landmark: "Tháp Sydney", q: "Tháp Sydney mở cửa đón công chúng vào năm nào?", a: "1981", b: "1999", fact: "Khởi công năm 1975 và phần đài quan sát mạ vàng mở cửa đón khách vào tháng 8/1981." },
  "exp-26": { city: "Sydney", landmark: "Tháp Sydney", q: "Thân tháp mảnh mai của Tháp Sydney được giữ ổn định trước gió lớn bằng cách nào?", a: "56 dây cáp thép căng chéo", b: "4 trụ bê tông chống bên ngoài", fact: "Khung lưới gồm 56 sợi cáp thép khổng lồ tạo nên dáng đồng hồ cát đặc trưng của tháp." },
  "exp-27": { city: "Sydney", landmark: "Tháp Sydney", q: "Lối đi bộ ngoài trời bao quanh đỉnh Tháp Sydney có tên là gì?", a: "SKYWALK", b: "Harbour Ledge", fact: "SKYWALK đưa du khách đeo dây bảo hộ bước ra ngoài trời ở độ cao 268 m phía trên trung tâm Sydney." },
  "exp-28": { city: "Sydney", landmark: "Tháp Sydney", q: "Tháp Sydney chống rung lắc do gió ở phần đỉnh bằng thiết bị gì?", a: "Một bể nước khổng lồ trên đỉnh", b: "Động cơ phản lực đẩy gió", fact: "Bể nước 162.000 lít đóng vai trò con lắc giảm chấn (kiêm nguồn nước chữa cháy khẩn cấp)." },
  "exp-29": { city: "Sydney", landmark: "Tháp Sydney", q: "Công trình nổi tiếng hình cánh buồm trắng nào có thể ngắm về phía bắc từ Tháp Sydney?", a: "Nhà hát Opera Sydney", b: "Vòng quay Melbourne Star", fact: "Cả Nhà hát Opera Sydney lẫn Cầu Cảng Sydney đều thu trọn trong tầm mắt từ đài quan sát." },
  "exp-30": { city: "Sydney", landmark: "Tháp Sydney", q: "Sydney có phải là thủ đô của nước Úc không?", a: "Không (là Canberra)", b: "Đúng vậy", fact: "Sydney là thành phố đông dân nhất nước Úc, còn Canberra mới là thủ đô quốc gia." },

  // Tokyo (6)
  "exp-31": { city: "Tokyo", landmark: "Cổng Torii", q: "Cổng Torii truyền thống của Nhật Bản đánh dấu lối vào nơi linh thiêng nào?", a: "Đền Thần đạo (Shinto)", b: "Lâu đài Samurai", fact: "Cổng Torii tượng trưng cho ranh giới bước từ thế giới trần tục vào không gian linh thiêng của Thần đạo." },
  "exp-32": { city: "Tokyo", landmark: "Cổng Torii", q: "Loại sắc tố đỏ-cam truyền thống thường dùng sơn cổng Torii gọi là màu gì?", a: "Đỏ chu sa (Vermilion)", b: "Xanh chàm (Indigo)", fact: "Màu đỏ chu sa (shu-iro) từ xưa được tin là giúp xua đuổi tà khí và bảo vệ gỗ." },
  "exp-33": { city: "Tokyo", landmark: "Cổng Torii", q: "Trước khi đổi tên vào năm 1868, Tokyo có tên là gì?", a: "Edo", b: "Kyoto", fact: "Khi kinh đô chuyển từ Kyoto về Edo năm 1868, Edo được đổi thành Tokyo ('Đông Kinh')." },
  "exp-34": { city: "Tokyo", landmark: "Cổng Torii", q: "Ngôi đền Thần đạo nào ở Tokyo nổi tiếng với những cổng Torii gỗ bách cao lớn giữa khu rừng?", a: "Đền Meiji Jingu", b: "Chùa Senso-ji", fact: "Meiji Jingu nằm trong khu rừng yên bình rộng 70 ha ngay sát khu phố Harajuku nhộn nhịp." },
  "exp-35": { city: "Tokyo", landmark: "Cổng Torii", q: "Tháp Tokyo Skytree — công trình cao nhất Nhật Bản — cao bao nhiêu mét?", a: "634 m", b: "412 m", fact: "Con số 634 m được chọn vì đọc theo âm Nhật '6-3-4' là 'Mu-sa-shi', tên vùng đất lịch sử nơi đây." },
  "exp-36": { city: "Tokyo", landmark: "Cổng Torii", q: "Khu phố nào ở Tokyo nổi tiếng với cổng Kaminarimon ('Cổng Sấm') treo đèn lồng đỏ khổng lồ?", a: "Asakusa", b: "Shibuya", fact: "Chiếc đèn lồng giấy đỏ khổng lồ ở Kaminarimon án ngữ lối vào ngôi chùa cổ Senso-ji tại Asakusa." },

  // Moscow (6)
  "exp-37": { city: "Moscow", landmark: "Nhà thờ Thánh Basil", q: "Nhà thờ Thánh Basil tọa lạc tại quảng trường nổi tiếng nào ở Moscow?", a: "Quảng trường Đỏ", b: "Quảng trường Cung điện", fact: "Nhà thờ nằm ở đầu phía nam Quảng trường Đỏ, ngay bên ngoài tường thành Điện Kremlin." },
  "exp-38": { city: "Moscow", landmark: "Nhà thờ Thánh Basil", q: "Vị Sa hoàng Nga nào đã ra lệnh xây dựng Nhà thờ Thánh Basil năm 1555?", a: "Ivan Bạo Chúa", b: "Pie Đại Đế", fact: "Sa hoàng Ivan IV xây công trình này để kỷ niệm chiến thắng chiếm thành Kazan." },
  "exp-39": { city: "Moscow", landmark: "Nhà thờ Thánh Basil", q: "Những mái vòm sặc sỡ biểu tượng trên đỉnh Nhà thờ Thánh Basil có hình dáng gì?", a: "Hình củ hành", b: "Hình cầu trắc địa", fact: "Các mái vòm hình củ hành mới được sơn màu sắc rực rỡ khoảng một thế kỷ sau khi xây xong." },
  "exp-40": { city: "Moscow", landmark: "Nhà thờ Thánh Basil", q: "Vật liệu xây dựng chính của Nhà thờ Thánh Basil là gì?", a: "Gạch", b: "Gỗ", fact: "Chín nhà nguyện của công trình được xây bằng gạch trên nền móng đá trắng." },
  "exp-41": { city: "Moscow", landmark: "Nhà thờ Thánh Basil", q: "Trong tiếng Nga cổ, từ 'krasnaya' trong 'Quảng trường Đỏ' vốn còn mang nghĩa gì?", a: "Đẹp đẽ", b: "Hoàng gia", fact: "Trong tiếng Nga xưa, 'krasny' vừa có nghĩa là 'đỏ' vừa có nghĩa là 'đẹp' — từ rất lâu trước thời Xô Viết." },
  "exp-42": { city: "Moscow", landmark: "Nhà thờ Thánh Basil", q: "Con sông nào uốn lượn ngay cạnh Điện Kremlin và Nhà thờ Thánh Basil?", a: "Sông Moskva", b: "Sông Volga", fact: "Thành phố Moscow được đặt tên theo chính con sông Moskva chảy qua trung tâm." },

  // Shanghai (6)
  "exp-43": { city: "Shanghai", landmark: "Tháp Minh Châu Phương Đông", q: "Con sông nào ngăn cách Tháp Minh Châu Phương Đông với Bến Thượng Hải?", a: "Sông Hoàng Phố", b: "Sông Châu Giang", fact: "Ngọn tháp vươn lên ở khu Lục Gia Chủy (Phố Đông), đối diện trực tiếp Bến Thượng Hải qua sông Hoàng Phố." },
  "exp-44": { city: "Shanghai", landmark: "Tháp Minh Châu Phương Đông", q: "Thiết kế của Tháp Minh Châu Phương Đông gồm tất cả bao nhiêu quả cầu lớn nhỏ?", a: "11 quả cầu", b: "3 quả cầu", fact: "Ngoài hai quả cầu lớn nhất, thiết kế còn có tổng cộng 11 quả cầu lấy cảm hứng từ một câu thơ thời Đường." },
  "exp-45": { city: "Shanghai", landmark: "Tháp Minh Châu Phương Đông", q: "Tháp Minh Châu Phương Đông ở Thượng Hải cao bao nhiêu mét?", a: "468 m", b: "295 m", fact: "Với chiều cao 468 m, tháp từng là công trình cao nhất Trung Quốc từ năm 1994 đến 2007." },
  "exp-46": { city: "Shanghai", landmark: "Tháp Minh Châu Phương Đông", q: "Bảo tàng nào nằm ngay bên trong phần đế của Tháp Minh Châu Phương Đông?", a: "Bảo tàng Lịch sử Thượng Hải", b: "Bảo tàng Nghệ thuật Trung Hoa", fact: "Bảo tàng Lịch sử Đô thị Thượng Hải tọa lạc ngay tầng trệt bên dưới chân tháp." },
  "exp-47": { city: "Shanghai", landmark: "Tháp Minh Châu Phương Đông", q: "Trải nghiệm mạo hiểm nào nằm ở độ cao 259 m của Tháp Minh Châu Phương Đông?", a: "Hành lang sàn kính trong suốt", b: "Bệ nhảy bungee", fact: "Du khách có thể đi dạo trên hành lang sàn kính 360 độ trong suốt ở độ cao 259 m phía trên Phố Đông." },
  "exp-48": { city: "Shanghai", landmark: "Tháp Minh Châu Phương Đông", q: "Tòa nhà chọc trời nào ở Phố Đông hiện là tòa nhà cao nhất Trung Quốc?", a: "Tháp Thượng Hải (Shanghai Tower)", b: "Tháp Kim Mậu (Jin Mao)", fact: "Tòa Tháp Thượng Hải dáng xoắn cao 632 m nằm cách Tháp Minh Châu Phương Đông chỉ vài phút đi bộ." },

  // Pisa (6)
  "exp-49": { city: "Pisa", landmark: "Tháp Nghiêng Pisa", q: "Vì sao Tháp Nghiêng Pisa bắt đầu bị nghiêng ngay khi đang xây?", a: "Nền đất sét mềm và cát", b: "Động đất năm 1180", fact: "Phần móng chỉ sâu 3 m đặt trên lớp đất sét mềm, cát mịn và vỏ sò bị lún không đều." },
  "exp-50": { city: "Pisa", landmark: "Tháp Nghiêng Pisa", q: "Tháp Nghiêng Pisa được khởi công vào thế kỷ nào?", a: "Thế kỷ 12 (1173)", b: "Thế kỷ 15 (1473)", fact: "Công trình khởi công năm 1173 và kéo dài gần 200 năm do chiến tranh và tạm dừng xử lý kỹ thuật." },
  "exp-51": { city: "Pisa", landmark: "Tháp Nghiêng Pisa", q: "Trên gác chuông đỉnh Tháp Nghiêng Pisa treo bao nhiêu quả chuông?", a: "7 quả chuông", b: "2 quả chuông", fact: "Bảy quả chuông được chỉnh âm ứng với 7 nốt nhạc của một âm giai trưởng." },
  "exp-52": { city: "Pisa", landmark: "Tháp Nghiêng Pisa", q: "Quảng trường nổi tiếng bao quanh Tháp Nghiêng Pisa có tên là gì?", a: "Piazza dei Miracoli", b: "Piazza San Marco", fact: "Piazza dei Miracoli ('Quảng trường Kỳ diệu') là Di sản Thế giới được UNESCO công nhận." },
  "exp-53": { city: "Pisa", landmark: "Tháp Nghiêng Pisa", q: "Nhà khoa học Ý sinh ra tại Pisa gắn liền với giai thoại thí nghiệm trọng lực trên tháp là ai?", a: "Galileo Galilei", b: "Leonardo da Vinci", fact: "Tương truyền Galileo thả hai quả cầu khác khối lượng từ tháp để chứng minh chúng rơi chạm đất cùng lúc." },
  "exp-54": { city: "Pisa", landmark: "Tháp Nghiêng Pisa", q: "Các kỹ sư thập niên 1990 đã ổn định Tháp Nghiêng Pisa bằng cách nào?", a: "Rút bớt đất bên phía cao", b: "Đổ đầy chì vào lõi tháp", fact: "Kỹ thuật rút đất cẩn trọng dưới móng phía bắc giúp giảm độ nghiêng an toàn khoảng 44 cm." },

  // Zurich (6)
  "exp-55": { city: "Zurich", landmark: "Nhà thờ Grossmünster", q: "Tên tiếng Đức của nhà thờ hai tháp biểu tượng tại Zurich là gì?", a: "Grossmünster", b: "Fraumünster", fact: "Grossmünster ('Đại Tu viện') nằm đối diện Fraumünster bên kia bờ sông." },
  "exp-56": { city: "Zurich", landmark: "Nhà thờ Grossmünster", q: "Con sông nào chảy ngay bên cạnh Nhà thờ Grossmünster ở trung tâm Zurich?", a: "Sông Limmat", b: "Sông Danube", fact: "Sông Limmat bắt nguồn từ Hồ Zurich chảy xuyên qua khu Phố Cổ lịch sử." },
  "exp-57": { city: "Zurich", landmark: "Nhà thờ Grossmünster", q: "Nhà cải cách tôn giáo Thụy Sĩ nào đã thuyết giảng tại Grossmünster từ năm 1519?", a: "Huldrych Zwingli", b: "Martin Luther", fact: "Những bài giảng của Huldrych Zwingli tại Grossmünster đã châm ngòi cho cuộc Cải cách Kháng nghị Thụy Sĩ." },
  "exp-58": { city: "Zurich", landmark: "Nhà thờ Grossmünster", q: "Phong cách kiến trúc chủ đạo của phần thân chính Nhà thờ Grossmünster là gì?", a: "Romanesque", b: "Art Nouveau", fact: "Được xây dựng khoảng năm 1100–1220, Grossmünster là công trình kiến trúc Romanesque tiêu biểu của Thụy Sĩ." },
  "exp-59": { city: "Zurich", landmark: "Nhà thờ Grossmünster", q: "Theo truyền thuyết, vị hoàng đế Trung cổ nào đã sáng lập Nhà thờ Grossmünster?", a: "Hoàng đế Charlemagne", b: "Julius Caesar", fact: "Truyền thuyết kể rằng con ngựa của Charlemagne đã quỳ xuống mộ các vị thánh bảo trợ Zurich, dẫn tới việc xây nhà thờ." },
  "exp-60": { city: "Zurich", landmark: "Nhà thờ Grossmünster", q: "Zurich có phải là thủ đô của Thụy Sĩ không?", a: "Không (Bern là thủ đô thực tế)", b: "Đúng vậy", fact: "Zurich là thành phố lớn nhất và trung tâm tài chính của Thụy Sĩ, còn Bern là thành phố đặt trụ sở liên bang." },

  // Paris (6)
  "exp-61": { city: "Paris", landmark: "Tháp Eiffel", q: "Tháp Eiffel ban đầu được xây dựng vào năm 1889 cho sự kiện lớn nào?", a: "Hội chợ Thế giới (World's Fair)", b: "Thế vận hội Mùa hè", fact: "Tháp là cổng chào hoành tráng cho Triển lãm Thế giới 1889 (Exposition Universelle)." },
  "exp-62": { city: "Paris", landmark: "Tháp Eiffel", q: "Kim loại chính dùng để chế tạo Tháp Eiffel là gì?", a: "Sắt rèn (wrought iron)", b: "Nhôm", fact: "Hơn 7.300 tấn sắt rèn được ghép nối chặt chẽ bằng 2,5 triệu đinh tán." },
  "exp-63": { city: "Paris", landmark: "Tháp Eiffel", q: "Điều gì xảy ra với chiều cao Tháp Eiffel vào những ngày hè nắng nóng?", a: "Tháp cao thêm khoảng 15 cm", b: "Tháp co ngắn lại một chút", fact: "Hiện tượng giãn nở nhiệt khiến khung giàn sắt vươn cao đáng kể trong nắng hè." },
  "exp-64": { city: "Paris", landmark: "Tháp Eiffel", q: "Tháp Eiffel được sơn lại định kỳ bao lâu một lần để chống gỉ sét?", a: "Khoảng mỗi 7 năm", b: "Mỗi 30 năm", fact: "Mỗi đợt sơn thủ công tiêu tốn khoảng 60 tấn sơn." },
  "exp-65": { city: "Paris", landmark: "Tháp Eiffel", q: "Điều gì đã cứu Tháp Eiffel khỏi bị tháo dỡ sau khi hết giấy phép 20 năm?", a: "Giá trị làm cột ăng-ten vô tuyến", b: "Một sắc lệnh hoàng gia", fact: "Gustave Eiffel đã lắp trạm phát sóng vô tuyến và điện báo trên đỉnh tháp, biến nó thành điểm chiến lược quan trọng." },
  "exp-66": { city: "Paris", landmark: "Tháp Eiffel", q: "Tính cả cột ăng-ten phát sóng hiện nay, Tháp Eiffel cao khoảng bao nhiêu mét?", a: "330 m", b: "210 m", fact: "Ban đầu tháp cao 300 m, đợt nâng cấp ăng-ten phát thanh năm 2022 đưa đỉnh tháp lên 330 m." },

  // Cologne (6)
  "exp-67": { city: "Cologne", landmark: "Nhà thờ Cologne", q: "Từ lúc khởi công (1248) đến khi hoàn thiện (1880), Nhà thờ Cologne kéo dài mấy thế kỷ?", a: "Hơn 6 thế kỷ", b: "Khoảng 1 thế kỷ", fact: "Việc xây dựng bị đình trệ quanh năm 1560 và được nối lại vào thế kỷ 19 theo đúng bản vẽ Trung cổ ban đầu." },
  "exp-68": { city: "Cologne", landmark: "Nhà thờ Cologne", q: "Hai ngọn tháp đôi của Nhà thờ Cologne cao bao nhiêu mét?", a: "157 m", b: "95 m", fact: "Khi hoàn thành năm 1880, hai tháp cao 157 m giúp nó giữ kỷ lục tòa nhà cao nhất thế giới trong 4 năm." },
  "exp-69": { city: "Cologne", landmark: "Nhà thờ Cologne", q: "Con sông lớn nào của châu Âu chảy cách Nhà thờ Cologne chỉ vài bước chân?", a: "Sông Rhine", b: "Sông Elbe", fact: "Cologne (Köln) là một trong những thành phố lâu đời và lớn nhất dọc sông Rhine." },
  "exp-70": { city: "Cologne", landmark: "Nhà thờ Cologne", q: "Hòm thánh tích bằng vàng nổi tiếng nào thời Trung cổ được lưu giữ trong Nhà thờ Cologne?", a: "Hòm Thánh tích Ba Vua", b: "Vương miện Charlemagne", fact: "Chiếc quan tài ba ngăn bằng vàng này theo truyền thống lưu giữ thánh tích của Ba Nhà Thông Thái trong Kinh Thánh." },
  "exp-71": { city: "Cologne", landmark: "Nhà thờ Cologne", q: "Dòng nước hoa nổi tiếng nào lấy tên từ thành phố Cologne?", a: "Eau de Cologne", b: "Chanel No. 5", fact: "Nhà chế tác nước hoa Johann Maria Farina sáng tạo ra Eau de Cologne ('Nước hoa xứ Cologne') tại đây năm 1709." },
  "exp-72": { city: "Cologne", landmark: "Nhà thờ Cologne", q: "Tên tiếng Đức của Nhà thờ Cologne là gì?", a: "Kölner Dom", b: "Berliner Dom", fact: "Kölner Dom là địa danh thu hút du khách đông nhất nước Đức." },

  // Amsterdam (6)
  "exp-73": { city: "Amsterdam", landmark: "Cối Xay Gió Hà Lan", q: "Ngoài việc xay ngũ cốc, cối xay gió cổ Hà Lan còn làm nhiệm vụ sống còn nào?", a: "Bơm thoát nước cho vùng đất trũng", b: "Phát điện cho thành phố", fact: "Cối xay bơm nước hút nước khỏi các vùng đất lấn biển (polder) để tạo đất canh tác và khu dân cư khô ráo." },
  "exp-74": { city: "Amsterdam", landmark: "Cối Xay Gió Hà Lan", q: "Tên thành phố Amsterdam bắt nguồn từ con sông nào?", a: "Sông Amstel", b: "Sông Rhine", fact: "Amsterdam khởi đầu vào thế kỷ 12 như một con đập chắn ngang sông Amstel ('Amstelredamme')." },
  "exp-75": { city: "Amsterdam", landmark: "Cối Xay Gió Hà Lan", q: "Ngôi làng Di sản UNESCO nào ở Hà Lan nổi tiếng với hàng 19 chiếc cối xay gió cổ?", a: "Kinderdijk", b: "Cảng Rotterdam", fact: "Xây dựng quanh năm 1740, cụm 19 cối xay gió tại Kinderdijk là quần thể còn sót lại lớn nhất Hà Lan." },
  "exp-76": { city: "Amsterdam", landmark: "Cối Xay Gió Hà Lan", q: "Phương tiện nào ở Amsterdam nổi tiếng có số lượng nhiều hơn cả dân số thành phố?", a: "Xe đạp", b: "Xe điện (Tram)", fact: "Amsterdam có nhiều xe đạp hơn người dân, cùng hàng trăm km làn đường dành riêng cho xe đạp." },
  "exp-77": { city: "Amsterdam", landmark: "Cối Xay Gió Hà Lan", q: "Chiếc cối xay gió bằng gỗ cổ nào ở Amsterdam nằm ngay cạnh một xưởng bia thủ công nổi tiếng?", a: "De Gooyer", b: "Moulin Rouge", fact: "De Gooyer là cối xay gió bằng gỗ cao nhất Hà Lan, nằm cạnh xưởng bia Brouwerij 't IJ." },
  "exp-78": { city: "Amsterdam", landmark: "Cối Xay Gió Hà Lan", q: "Người thợ xay gió Hà Lan xưa báo tin vui hay tin buồn bằng cánh quạt như thế nào?", a: "Bằng góc dừng của cánh quạt", b: "Bằng cách sơn màu lên cánh quạt", fact: "Dừng cánh ngay trước vị trí thẳng đứng báo tin vui (cưới hỏi, sinh con); dừng quá vị trí thẳng đứng báo tin buồn." },

  // London (6)
  "exp-79": { city: "London", landmark: "Tháp Big Ben", q: "Nói chính xác thì cái tên 'Big Ben' dùng để chỉ thứ gì?", a: "Quả chuông lớn bên trong tháp", b: "Kim giờ của đồng hồ", fact: "Quả chuông nặng khoảng 13,7 tấn; còn bản thân tòa tháp có tên là Tháp Elizabeth." },
  "exp-80": { city: "London", landmark: "Tháp Big Ben", q: "Tòa tháp đồng hồ được đổi tên thành 'Tháp Elizabeth' vào năm nào?", a: "2012", b: "1952", fact: "Tháp được đổi tên năm 2012 nhân dịp Đại lễ Kim Cương 60 năm trị vì của Nữ hoàng Elizabeth II." },
  "exp-81": { city: "London", landmark: "Tháp Big Ben", q: "Thợ đồng hồ tinh chỉnh tốc độ quả lắc khổng lồ của Big Ben bằng cách nào?", a: "Thêm hoặc bớt đồng xu cũ", b: "Chỉnh vi mạch thạch anh số", fact: "Đặt thêm một đồng xu cổ lên quả lắc giúp đồng hồ chạy nhanh thêm 0,4 giây mỗi ngày." },
  "exp-82": { city: "London", landmark: "Tháp Big Ben", q: "Đồng hồ Big Ben bắt đầu chạy bấm giờ lần đầu tiên vào năm nào?", a: "1859", b: "1776", fact: "Chiếc Đại Đồng Hồ bắt đầu điểm nhịp vào ngày 31/5/1859." },
  "exp-83": { city: "London", landmark: "Tháp Big Ben", q: "Tháp Elizabeth có tổng cộng bao nhiêu mặt đồng hồ?", a: "4 mặt", b: "2 mặt", fact: "Mỗi trong bốn mặt đồng hồ bằng sắt và kính trắng sữa có đường kính tới 7 m." },
  "exp-84": { city: "London", landmark: "Tháp Big Ben", q: "Tháp Elizabeth nằm ở đầu phía bắc của công trình nổi tiếng nào tại London?", a: "Cung điện Westminster", b: "Cung điện Buckingham", fact: "Cung điện Westminster là trụ sở Quốc hội Anh nằm ngay bờ bắc sông Thames." },

  // Toronto (6)
  "exp-85": { city: "Toronto", landmark: "Tháp CN", q: "Hai chữ cái 'CN' trong tên Tháp CN ban đầu là viết tắt của gì?", a: "Canadian National (Đường sắt Quốc gia Canada)", b: "Central North (Trung Bắc)", fact: "Hãng Đường sắt Quốc gia Canada xây tháp nhằm khắc phục tình trạng nhiễu sóng truyền hình từ các tòa cao ốc." },
  "exp-86": { city: "Toronto", landmark: "Tháp CN", q: "Tháp CN tại Toronto cao bao nhiêu mét?", a: "553,3 m", b: "380 m", fact: "Tháp từng giữ kỷ lục công trình độc lập cao nhất thế giới suốt 32 năm (1975–2007)." },
  "exp-87": { city: "Toronto", landmark: "Tháp CN", q: "Tháp CN chính thức mở cửa đón khách vào năm nào?", a: "1976", b: "1991", fact: "Tháp mở cửa ngày 26/6/1976 và nhanh chóng trở thành biểu tượng của Toronto." },
  "exp-88": { city: "Toronto", landmark: "Tháp CN", q: "Trải nghiệm đi bộ ngoài trời không tay vịn ở độ cao 356 m trên Tháp CN gọi là gì?", a: "EdgeWalk", b: "CloudStep", fact: "EdgeWalk cho phép du khách đeo dây bảo hộ nghiêng người hẳn ra ngoài mép mái ngắm trọn Toronto." },
  "exp-89": { city: "Toronto", landmark: "Tháp CN", q: "Hồ lớn nào trong Ngũ Đại Hồ nằm ngay phía nam Tháp CN?", a: "Hồ Ontario", b: "Hồ Superior", fact: "Vào những ngày trời quang, bạn thậm chí có thể nhìn thấy làn sương thác Niagara bên kia Hồ Ontario." },
  "exp-90": { city: "Toronto", landmark: "Tháp CN", q: "Cầu thang bộ thoát hiểm bên trong Tháp CN (dùng cho giải leo cầu thang từ thiện) có khoảng bao nhiêu bậc?", a: "1.776 bậc", b: "650 bậc", fact: "Chinh phục toàn bộ 1.776 bậc thang lên đài quan sát chính là sự kiện từ thiện rất được yêu thích ở Toronto." },

  // New York (6)
  "exp-91": { city: "New York", landmark: "Tòa nhà Empire State", q: "Tòa nhà Empire State có tất cả bao nhiêu tầng?", a: "102 tầng", b: "78 tầng", fact: "Du khách có thể đi thang máy lên cả hai đài quan sát ở tầng 86 và tầng 102." },
  "exp-92": { city: "New York", landmark: "Tòa nhà Empire State", q: "Phần chóp nhọn trên mái Tòa nhà Empire State ban đầu được dự định dùng để làm gì?", a: "Cột neo đậu khinh khí cầu", b: "Đèn hải đăng", fact: "Chủ đầu tư từng hình dung các chuyến khinh khí cầu xuyên Đại Tây Dương sẽ cập bến trên đỉnh, nhưng gió lớn khiến việc này bất khả thi." },
  "exp-93": { city: "New York", landmark: "Tòa nhà Empire State", q: "Tòa nhà Empire State nằm trên đại lộ nổi tiếng nào của Manhattan?", a: "Đại lộ Số 5 (Fifth Avenue)", b: "Phố Wall (Wall Street)", fact: "Địa chỉ chính thức của tòa nhà là 350 Fifth Avenue, giữa phố 33 và phố 34." },
  "exp-94": { city: "New York", landmark: "Tòa nhà Empire State", q: "Tòa nhà Empire State khánh thành vào năm nào?", a: "1931", b: "1919", fact: "Tổng thống Herbert Hoover đã nhấn nút bật sáng tòa nhà từ xa vào ngày 1/5/1931." },
  "exp-95": { city: "New York", landmark: "Tòa nhà Empire State", q: "Tổng chiều cao của Tòa nhà Empire State tính đến đỉnh ăng-ten là bao nhiêu?", a: "443 m", b: "312 m", fact: "Mái tòa nhà cao 381 m và cột ăng-ten biểu tượng nâng tổng chiều cao lên 443,2 m." },
  "exp-96": { city: "New York", landmark: "Tòa nhà Empire State", q: "Bộ phim quái vật kinh điển năm 1933 nào có cảnh cao trào trên đỉnh Tòa nhà Empire State?", a: "King Kong", b: "Godzilla", fact: "King Kong đã trèo lên tòa nhà mới 2 năm tuổi trong phân cảnh huyền thoại của bộ phim năm 1933." },

  // 4 Cross-City World Trivia Bonus Questions
  "exp-97": { city: "Thế giới", landmark: "Câu hỏi mở rộng", q: "Thành phố nào trong hai thành phố Fortune Quest sau đây nằm ở Nam Bán Cầu?", a: "Rio de Janeiro", b: "Kuala Lumpur", fact: "Rio de Janeiro nằm ở 22,9° Nam, trong khi Kuala Lumpur nằm ngay phía bắc đường Xích đạo ở 3,1° Bắc." },
  "exp-98": { city: "Thế giới", landmark: "Câu hỏi mở rộng", q: "Công trình biểu tượng nào trong Fortune Quest cao hơn?", a: "Burj Khalifa (828 m)", b: "Tháp CN (553 m)", fact: "Tháp Burj Khalifa ở Dubai cao hơn Tháp CN của Toronto tới 275 mét." },
  "exp-99": { city: "Thế giới", landmark: "Câu hỏi mở rộng", q: "Công trình nào trong hai biểu tượng Fortune Quest sau hoàn thành trước?", a: "Tháp Nghiêng Pisa", b: "Tháp Eiffel", fact: "Tháp chuông Pisa hoàn thành vào thế kỷ 14 — sớm hơn Tháp Eiffel (1889) hơn 500 năm." },
  "exp-100": { city: "Thế giới", landmark: "Câu hỏi mở rộng", q: "Công trình nào trong hai biểu tượng Fortune Quest sau là kiến trúc tháp đôi?", a: "Tháp Đôi Petronas", b: "Tháp Minh Châu Phương Đông", fact: "Tháp Đôi Petronas tại Kuala Lumpur gồm hai tòa nhà 88 tầng nối với nhau bằng cầu kính Skybridge." }
};

export function resolveLocalizedQA(cur, lang = getLang()) {
  if (!cur) return null;
  if (lang !== "vi") return cur;
  const vi = QA_VI[cur.id];
  if (!vi) return cur;
  // Backward-compatible fallback if an existing room has a question drawn before `swapped` existed.
  const swapped = typeof cur.swapped === "boolean"
    ? cur.swapped
    : (!cur.official && cur.ans === "B");
  return {
    ...cur,
    city: vi.city,
    landmark: vi.landmark,
    q: vi.q,
    a: swapped ? vi.b : vi.a,
    b: swapped ? vi.a : vi.b,
    fact: vi.fact
  };
}

const UI = {
  en: {
    pageTitle: "ROKR Fortune Quest — Companion",
    navBank: "Bank",
    navQA: "Q&A",
    navCities: "Cities",
    navRules: "Rules",
    banker: "Banker",
    bankName: "Bank",
    exit: "Exit",
    leaveTitle: "Leave Room?",
    leaveDesc: "Your balances stay saved in room <strong>{code}</strong>. You can rejoin anytime with the room code.",
    cancel: "Cancel",
    leaveBtn: "Leave Room",
    eventTag: "★ Event",
    eventActiveBadge: "Active",
    change: "Change",
    noActiveEvent: "No active Event card",
    setEvent: "+ Set Event",
    heroKicker: "EGM01 Companion",
    heroSub: "Digital Bank, Rent & Auction Helper, and 116+ Landmark Q&A Trivia — built for the tabletop.",
    cloudBanner: "<strong>Multi-Phone Cloud Sync Ready:</strong> Create a room and have friends scan the QR code on iPhone or Android.",
    localBanner: "<strong>Local / Demo Mode Active:</strong> Works right away on this device (and across browser tabs). Paste your free Firebase Realtime DB config into <code>firebase-config.js</code> to sync across separate phones — see <code>README.md</code>.",
    resumeTitle: "Resume Last Game",
    rejoinBtn: "Rejoin Room {code}",
    joinTitle: "Join an Existing Room",
    joinPlaceholder: "Room code (e.g. K7MP)",
    joinBtn: "Join",
    createTitle: "Create New Room",
    startsEach: "Starts at ${cash} each",
    nPlayers: "{n} Players",
    playerDefault: "Player {n}",
    playerPlaceholder: "Player {n} ({color})",
    startRoomBtn: "Start Room & Show QR Code",
    outTag: "Out",
    youTag: "You",
    bankruptLabel: "Bankrupt",
    tapPayBank: "Tap to pay Bank / receive",
    tapPayOrReq: "Tap to pay or request",
    quickActionsTitle: "Quick Actions ({name})",
    customTx: "Custom Transfer",
    qPassGo: "Pass GO",
    qShop: "Shop",
    qAirport: "Airport",
    qPrison: "Prison",
    groupChance: "Chance Cards",
    groupItem: "Item Cards",
    chipSplit: "⇄ Split Money",
    chipWealth: "Wealth +$500",
    chipJackpot: "Jackpot/Debt +$100",
    chipTaxCheck: "Tax Check -$100",
    chipBigSpender: "Big Spender -$200",
    chipDividend: "Dividend +$50 ea",
    chipBigBuyer: "Big Buyer -$50 ea",
    chipRobin: "Robin Hood +$200",
    chipAid: "Aid Poor -$200",
    chipBackTax: "Back Tax ($50×)",
    chipSpin10: "Spin × $10",
    chipBankrupt: "Bankruptcy",
    rematchBtn: "↻ Rematch",
    managePlayersBtn: "± Players",
    managePlayersTitle: "Manage Players (2–4)",
    managePlayersDesc: "Add a late friend ($2,000 start) or remove someone from this room anytime.",
    removePlayerBtn: "Remove",
    minTwoPlayersNote: "Minimum 2 players required in a room.",
    addPlayerHeader: "Add Player",
    playerNameLabel: "Player Name",
    flagColorLabel: "Flag Color",
    addPlayerConfirm: "+ Add Player ($2,000)",
    roomFullNote: "Room is full (4 / 4 players).",
    toastPlayerAdded: "Added {name} ($2,000)!",
    toastPlayerRemoved: "Removed {name} from room.",
    winnerKicker: "Fortune Quest Champion",
    winnerHeadline: "{name} wins the game!",
    winnerSub: "All other players are bankrupt. Ready for round 2?",
    rematchModalTitle: "Start a Rematch?",
    rematchModalDesc: "Resets every player to $2,000 and clears bankruptcy, active event, and auction. Keeps room <strong>{code}</strong>, connected phones, custom Q&amp;A, and unasked trivia fresh.",
    rematchConfirm: "Reset to $2,000",
    recentActivity: "Recent Activity",
    undoLast: "↶ Undo Last",
    toastGo: "+$200 for GO — remember to draw 1 Item card!",
    toastShop: "Paid $100 at Shop — draw 1 card of your choice.",
    toastAirport: "Paid $150 at Airport — direct flight (no GO bonus).",
    toastPrison: "Paid $50 Prison fine — released!",
    toastWealth: "+$500 from Wealth Item card!",
    toastJackpot: "+$100 from Jackpot / Debt Crisis!",
    toastTaxCheck: "Paid $100 Tax Check to Bank.",
    toastBigSpender: "Paid $200 for Big Spender — draw 1 Item card!",
    toastRematch: "New game started — everyone reset to $2,000!",
    toastUndid: "Undid last transaction.",
    qaTitle: "Landmark Trivia Deck",
    qaFresh: "{rem} / {total} fresh",
    qaResponderLabel: "Answering Player (+$100 if right)",
    qaPractice: "Practice only (no payout)",
    qaSkipDraw: "Skip & Draw Another Card",
    qaDrawNew: "Draw New Q&A Card",
    qaOfficialOn: "✓ Official 16 Included",
    qaOfficialOff: "Official 16 Hidden",
    qaCustomBtn: "+ Custom ({n})",
    qaResetBtn: "Reset",
    qaBadgeOfficial: "Official",
    qaBadgeCustom: "Custom",
    qaBadgeExpanded: "Expanded",
    qaCorrect: "Correct! +$100 awarded.",
    qaWrong: "Incorrect — Answer was {ans}. No penalty!",
    qaDismiss: "Dismiss",
    qaDrawNext: "Draw Next Card",
    qaHint: "Correct = +$100 · Wrong = $0 penalty",
    qaHideAns: "Answer: {ans} (hide)",
    qaReaderPeek: "Reader peek",
    qaEmptyPrompt: "Land on a <strong>Q&amp;A</strong> square or draw <strong>Quiz Day</strong>? Tap <strong>Draw New Q&amp;A Card</strong> above.",
    toastReshuffled: "All questions seen — deck reshuffled!",
    toastQaReset: "Q&A history reset — all questions available again.",
    aucLive: "Live 50% Auction",
    aucStart: "Start: {price}",
    aucHighBid: "High bid: <strong>{bid}</strong> by <strong>{name}</strong>",
    aucNoBids: "No bids yet — opens at <strong>{price}</strong>",
    aucPlaceBid: "Place Bid",
    aucCancel: "No Bids (Bank)",
    aucAward: "Award to Winner",
    rentEventNotice: "<strong>{name} active:</strong> City rent tiers below automatically include <strong>{delta}</strong>.",
    cityRentShort: "Rent <strong>{base}</strong> · Lmk <strong>{lmk}</strong>",
    toastBidPlaced: "Bid placed!",
    toastAucCanceled: "Auction ended — deed remains with Bank.",
    toastAucSettled: "Auction settled!",
    rulesSearchPlaceholder: "Search rules or cards (e.g. Prison, Mortgage, Build, Split)…",
    eventCardsCount: "Event Cards ({n} / 10)",
    chanceCardsCount: "Chance Cards ({n} / 20)",
    itemCardsCount: "Item Cards ({n} / 15 unique · 30 total)",
    joinRoomModal: "Join Room",
    qrLocalWarn: "Running in <strong>Local Mode</strong> — multi-phone sync unlocks once you add your free Firebase config in <code>firebase-config.js</code>.",
    copyLinkBtn: "Copy Room Link",
    toastLinkCopied: "Room link copied!",
    toastRoomCode: "Room code: {code}",
    whoAreYou: "Who are you?",
    whoDesc: "Pick your flag color so quick buttons default to you.",
    bankerScreen: "Banker / Shared Table Screen",
    activeEventTitle: "Active Event Card",
    activeEventDesc: "Events remain face up until replaced by the next Event card.",
    clearActiveEvent: "Clear Active Event",
    toastEventSet: "Active Event: {name}",
    toastEventCleared: "Cleared active event.",
    txTitle: "Money Transfer",
    txFrom: "From",
    txTo: "To",
    txAmount: "Amount ($)",
    txClear: "Clear",
    txNote: "Note (optional)",
    txNotePlaceholder: "e.g. Trade, Rent, Tax Check",
    txSend: "Send Money",
    toastTxDone: "Transfer complete!",
    splitTitle: "Item Card: Split Money",
    splitDesc: "Combine two players' money and split the total evenly.",
    splitPlayerA: "Player A (Card User)",
    splitPlayerB: "Player B",
    splitNeedDiff: "Choose two different players.",
    splitPreview: "Combined {total} → {aName}: {aAmt} · {bName}: {bAmt}",
    splitConfirm: "Confirm Split",
    toastSplitDone: "Balances split!",
    chanceModalTitle: "Chance Card: {name}",
    everyoneCollectDesc: "Collect ${amt} from every other active player.",
    everyonePayDesc: "Pay ${amt} to every other active player.",
    activePlayerLabel: "Active Player",
    applyCardBtn: "Apply {name}",
    toastCardApplied: "{name} applied!",
    backTaxTitle: "Item Card: Back Tax ($50 / property)",
    targetPlayerLabel: "Target Player",
    propsOwnedLabel: "Properties Owned",
    backTaxTotal: "Total: {total} → Bank",
    backTaxBtn: "Pay Back Tax to Bank",
    toastBackTax: "Back Tax paid!",
    spin10Title: "Charity Fund / Surcharge ($10 × Spin)",
    payingPlayerLabel: "Paying Player",
    wheelResultLabel: "Marble Wheel Result",
    spinNumberPlaceholder: "Spin number",
    payBankBtn: "Pay Bank",
    toastPaidBank: "Paid ${amt} to Bank.",
    bankruptTitle: "Declare Bankruptcy",
    bankruptDesc: "Transfers all remaining cash to the creditor and marks the player eliminated (reversible with Undo).",
    bankruptPlayerLabel: "Bankrupt Player",
    owedToLabel: "Owed To",
    bankAuctionOpt: "🏦 Bank (auction properties)",
    creditorOpt: "{name} (transfer mortgaged plots + Item cards)",
    bankruptConfirm: "Confirm Bankruptcy",
    toastBankrupt: "Player marked bankrupt.",
    toastAlreadyWinner: "Game already has a winner!",
    citySetBanner: "{group} Set",
    cityPlotUpgrade: "Plot {price} · Upgrade {upgrade}",
    cityRentHeader: "Tap a Rent Tier to Collect / Pay",
    cityActionsHeader: "Bank & Auction Actions ({name})",
    btnBuyPlot: "Buy Plot ({amt})",
    btnUpgrade: "Upgrade ({amt})",
    btnSellBldg: "Sell Bldg (+{amt})",
    btnMortgage: "Mortgage (+{amt})",
    btnRedeem: "Redeem (-{amt})",
    btnStartAuction: "Start 50% Auction ({amt})",
    toastAuctionStarted: "Auction started for {name}!",
    customQaTitle: "Custom Q&A Questions",
    customQaTopic: "City / Topic",
    customQaTopicPlaceholder: "e.g. Tokyo, Inside Joke, General",
    customQaQuestion: "Question",
    customQaQuestionPlaceholder: "Enter your A/B question…",
    customQaOptA: "Option A",
    customQaOptB: "Option B",
    customQaCorrect: "Correct Answer",
    customQaFact: "Fun Fact (optional)",
    customQaFactPlaceholder: "Shown after answer",
    customQaAdd: "Add to Deck",
    customQaListTitle: "Room Custom Questions ({n})",
    toastCustomAdded: "Custom question added!",
    toastCustomRemoved: "Removed custom question.",
    errRoomNotFound: "Room \"{code}\" not found.",
    errCodeShort: "Enter a 4-letter room code.",
    errNoActivePlayer: "No active player.",
    errNeedTwoActive: "Need at least 2 active players.",
    errActionFailed: "Action failed.",
    errRoomGone: "Room not found.",
    errSync: "Sync error: {msg}",
    errJoin: "Could not join room.",
    errCreate: "Could not create room.",
    errLoad: "Could not load room.",
    selectFallback: "Select",
    langToggleTitle: "Switch language"
  },
  vi: {
    pageTitle: "ROKR Fortune Quest — Ứng dụng Hỗ trợ",
    navBank: "Ngân hàng",
    navQA: "Đố vui",
    navCities: "Thành phố",
    navRules: "Luật chơi",
    banker: "Ngân hàng",
    bankName: "Ngân hàng",
    exit: "Thoát",
    leaveTitle: "Rời phòng?",
    leaveDesc: "Số dư của mọi người vẫn được lưu tại phòng <strong>{code}</strong>. Bạn có thể vào lại bất cứ lúc nào bằng mã phòng.",
    cancel: "Hủy",
    leaveBtn: "Rời phòng",
    eventTag: "★ Sự kiện",
    eventActiveBadge: "Đang hiệu lực",
    change: "Đổi",
    noActiveEvent: "Chưa có thẻ Sự Kiện (Event) nào",
    setEvent: "+ Chọn Sự Kiện",
    heroKicker: "Hỗ trợ EGM01",
    heroSub: "Ngân hàng số, Tính tiền thuê & Đấu giá 50%, cùng 116+ câu Đố Vui địa danh — đồng hành cùng bàn cờ gỗ.",
    cloudBanner: "<strong>Đã sẵn sàng đồng bộ nhiều điện thoại:</strong> Tạo phòng và cho bạn bè quét mã QR trên iPhone hoặc Android.",
    localBanner: "<strong>Đang ở chế độ Cục bộ / Demo:</strong> Chạy ngay trên máy này (và giữa các tab). Dán cấu hình Firebase Realtime DB miễn phí vào <code>firebase-config.js</code> để đồng bộ nhiều điện thoại.",
    resumeTitle: "Tiếp tục ván trước",
    rejoinBtn: "Vào lại phòng {code}",
    joinTitle: "Tham gia phòng có sẵn",
    joinPlaceholder: "Mã phòng (vd: K7MP)",
    joinBtn: "Vào",
    createTitle: "Tạo phòng mới",
    startsEach: "Mỗi người khởi đầu ${cash}",
    nPlayers: "{n} người",
    playerDefault: "Người chơi {n}",
    playerPlaceholder: "Người chơi {n} (Cờ {color})",
    startRoomBtn: "Tạo phòng & Hiện mã QR",
    outTag: "Loại",
    youTag: "Bạn",
    bankruptLabel: "Phá sản",
    tapPayBank: "Chạm để trả Ngân hàng / nhận tiền",
    tapPayOrReq: "Chạm để chuyển hoặc đòi tiền",
    quickActionsTitle: "Thao tác nhanh ({name})",
    customTx: "Chuyển tùy chỉnh",
    qPassGo: "Qua GO",
    qShop: "Cửa hàng",
    qAirport: "Sân bay",
    qPrison: "Ra Tù",
    groupChance: "Thẻ Cơ Hội (Chance)",
    groupItem: "Thẻ Vật Phẩm (Item)",
    chipSplit: "⇄ Chia đôi tiền",
    chipWealth: "Phát tài +$500",
    chipJackpot: "Độc đắc/Nợ +$100",
    chipTaxCheck: "Kiểm tra thuế -$100",
    chipBigSpender: "Chi mạnh tay -$200",
    chipDividend: "Cổ tức +$50/ng",
    chipBigBuyer: "Mua lớn -$50/ng",
    chipRobin: "Robin Hood +$200",
    chipAid: "Cứu trợ -$200",
    chipBackTax: "Truy thuế ($50×)",
    chipSpin10: "Quay × $10",
    chipBankrupt: "Phá sản",
    rematchBtn: "↻ Ván mới",
    managePlayersBtn: "± Người chơi",
    managePlayersTitle: "Quản lý người chơi (2–4)",
    managePlayersDesc: "Thêm bạn vào sau (khởi đầu $2,000) hoặc xóa người chơi khỏi phòng bất cứ lúc nào.",
    removePlayerBtn: "Xóa",
    minTwoPlayersNote: "Phòng cần tối thiểu 2 người chơi.",
    addPlayerHeader: "Thêm người chơi mới",
    playerNameLabel: "Tên người chơi",
    flagColorLabel: "Màu cờ",
    addPlayerConfirm: "+ Thêm người chơi ($2,000)",
    roomFullNote: "Phòng đã đủ tối đa 4 / 4 người chơi.",
    toastPlayerAdded: "Đã thêm {name} ($2,000)!",
    toastPlayerRemoved: "Đã xóa {name} khỏi phòng.",
    winnerKicker: "Nhà Vô Địch Fortune Quest",
    winnerHeadline: "{name} đã chiến thắng!",
    winnerSub: "Tất cả đối thủ đã phá sản. Làm thêm ván nữa chứ?",
    rematchModalTitle: "Bắt đầu ván mới?",
    rematchModalDesc: "Đặt lại số dư mọi người về $2,000, xóa phá sản, sự kiện và đấu giá. Giữ nguyên phòng <strong>{code}</strong>, các máy đang kết nối, câu hỏi tự thêm và bộ Q&amp;A chưa hỏi.",
    rematchConfirm: "Đặt lại $2,000",
    recentActivity: "Lịch sử giao dịch",
    undoLast: "↶ Hoàn tác",
    toastGo: "+$200 qua ô GO — nhớ rút thêm 1 thẻ Vật Phẩm (Item)!",
    toastShop: "Đã trả $100 tại Cửa Hàng — chọn rút 1 thẻ bất kỳ.",
    toastAirport: "Đã trả $150 tại Sân Bay — bay thẳng (không nhận thưởng GO).",
    toastPrison: "Đã nộp phạt $50 — ra khỏi Đảo Hoang!",
    toastWealth: "+$500 từ thẻ Vật Phẩm Phát Tài (Wealth)!",
    toastJackpot: "+$100 từ Trúng Độc Đắc / Khủng Hoảng Nợ!",
    toastTaxCheck: "Đã nộp phạt $100 Kiểm Tra Thuế cho Ngân hàng.",
    toastBigSpender: "Đã trả $200 Chi Tiêu Mạnh Tay — rút 1 thẻ Vật Phẩm (Item)!",
    toastRematch: "Ván mới bắt đầu — mọi người có lại $2,000!",
    toastUndid: "Đã hoàn tác giao dịch gần nhất.",
    qaTitle: "Bộ thẻ Đố Vui Địa Danh",
    qaFresh: "Còn {rem} / {total} câu mới",
    qaResponderLabel: "Người trả lời (+$100 nếu đúng)",
    qaPractice: "Chỉ chơi thử (không cộng tiền)",
    qaSkipDraw: "Bỏ qua & Rút câu khác",
    qaDrawNew: "Rút thẻ Đố Vui mới",
    qaOfficialOn: "✓ Có 16 câu gốc",
    qaOfficialOff: "Ẩn 16 câu gốc",
    qaCustomBtn: "+ Tự thêm ({n})",
    qaResetBtn: "Trộn lại",
    qaBadgeOfficial: "Bản gốc",
    qaBadgeCustom: "Tự thêm",
    qaBadgeExpanded: "Mở rộng",
    qaCorrect: "Chính xác! Đã thưởng +$100.",
    qaWrong: "Chưa đúng — Đáp án là {ans}. Không bị phạt!",
    qaDismiss: "Đóng",
    qaDrawNext: "Rút câu tiếp",
    qaHint: "Đúng = +$100 · Sai = Không phạt",
    qaHideAns: "Đáp án: {ans} (ẩn)",
    qaReaderPeek: "Xem đáp án",
    qaEmptyPrompt: "Vào ô <strong>Q&amp;A</strong> hoặc rút trúng <strong>Ngày Đố Vui (Quiz Day)</strong>? Bấm <strong>Rút thẻ Đố Vui mới</strong> ở trên.",
    toastReshuffled: "Đã hết bộ câu hỏi — tự động xáo lại từ đầu!",
    toastQaReset: "Đã đặt lại bộ Q&A — tất cả câu hỏi sẵn sàng trở lại.",
    aucLive: "Đấu giá 50% trực tiếp",
    aucStart: "Khởi điểm: {price}",
    aucHighBid: "Giá cao nhất: <strong>{bid}</strong> của <strong>{name}</strong>",
    aucNoBids: "Chưa ai trả giá — khởi điểm <strong>{price}</strong>",
    aucPlaceBid: "Trả giá",
    aucCancel: "Không ai mua",
    aucAward: "Chốt cho người thắng",
    rentEventNotice: "<strong>{name} đang hiệu lực:</strong> Mức tiền thuê bên dưới đã tự động cộng/trừ <strong>{delta}</strong>.",
    cityRentShort: "Thuê <strong>{base}</strong> · Biểu tượng <strong>{lmk}</strong>",
    toastBidPlaced: "Đã ghi nhận mức giá!",
    toastAucCanceled: "Kết thúc đấu giá — đất vẫn thuộc Ngân hàng.",
    toastAucSettled: "Đã chốt đấu giá và trừ tiền!",
    rulesSearchPlaceholder: "Tìm luật hoặc thẻ (vd: Tù, Thế chấp, Build, Split, Xả hàng)…",
    eventCardsCount: "Thẻ Sự Kiện — Event ({n} / 10)",
    chanceCardsCount: "Thẻ Cơ Hội — Chance ({n} / 20)",
    itemCardsCount: "Thẻ Vật Phẩm — Item ({n} / 15 loại · tổng 30 thẻ)",
    joinRoomModal: "Tham gia phòng",
    qrLocalWarn: "Đang chạy <strong>Chế độ Cục bộ</strong> — thêm cấu hình Firebase vào <code>firebase-config.js</code> để đồng bộ nhiều điện thoại.",
    copyLinkBtn: "Sao chép đường link phòng",
    toastLinkCopied: "Đã sao chép link phòng!",
    toastRoomCode: "Mã phòng: {code}",
    whoAreYou: "Bạn là người chơi nào?",
    whoDesc: "Chọn màu cờ của bạn để các nút thao tác nhanh mặc định chọn bạn.",
    bankerScreen: "Ngân hàng / Màn hình chung",
    activeEventTitle: "Thẻ Sự Kiện (Event) đang áp dụng",
    activeEventDesc: "Thẻ Sự Kiện giữ ngửa trên bàn cho đến khi có thẻ Sự Kiện mới thay thế.",
    clearActiveEvent: "Xóa thẻ Sự Kiện hiện tại",
    toastEventSet: "Sự kiện đang áp dụng: {name}",
    toastEventCleared: "Đã xóa thẻ Sự Kiện.",
    txTitle: "Chuyển tiền",
    txFrom: "Từ",
    txTo: "Đến",
    txAmount: "Số tiền ($)",
    txClear: "Xóa",
    txNote: "Ghi chú (không bắt buộc)",
    txNotePlaceholder: "vd: Mua đất, Tiền thuê, Nộp thuế",
    txSend: "Chuyển tiền",
    toastTxDone: "Giao dịch thành công!",
    splitTitle: "Thẻ Item: Split — Chia Đôi Tiền",
    splitDesc: "Gộp tiền của 2 người chơi lại và chia đôi tổng số tiền.",
    splitPlayerA: "Người chơi A (Người dùng thẻ)",
    splitPlayerB: "Người chơi B",
    splitNeedDiff: "Hãy chọn 2 người chơi khác nhau.",
    splitPreview: "Tổng {total} → {aName}: {aAmt} · {bName}: {bAmt}",
    splitConfirm: "Xác nhận chia đôi",
    toastSplitDone: "Đã chia đôi số dư!",
    chanceModalTitle: "Thẻ Chance: {name}",
    everyoneCollectDesc: "Thu ${amt} từ mỗi người chơi còn lại.",
    everyonePayDesc: "Trả ${amt} cho mỗi người chơi còn lại.",
    activePlayerLabel: "Người thực hiện",
    applyCardBtn: "Áp dụng {name}",
    toastCardApplied: "Đã áp dụng {name}!",
    backTaxTitle: "Thẻ Item: Back Tax — Truy Thu Thuế ($50/ô đất)",
    targetPlayerLabel: "Người chơi bị áp dụng",
    propsOwnedLabel: "Số ô đất đang sở hữu",
    backTaxTotal: "Tổng cộng: {total} → Ngân hàng",
    backTaxBtn: "Nộp thuế cho Ngân hàng",
    toastBackTax: "Đã nộp Truy Thu Thuế!",
    spin10Title: "Quỹ Từ Thiện / Phụ Thu ($10 × Số quay)",
    payingPlayerLabel: "Người phải trả tiền",
    wheelResultLabel: "Kết quả vòng quay bi",
    spinNumberPlaceholder: "Số quay được",
    payBankBtn: "Trả Ngân hàng",
    toastPaidBank: "Đã trả ${amt} cho Ngân hàng.",
    bankruptTitle: "Tuyên bố Phá sản",
    bankruptDesc: "Chuyển toàn bộ tiền mặt còn lại cho chủ nợ và đánh dấu người chơi bị loại (có thể Hoàn tác nếu bấm nhầm).",
    bankruptPlayerLabel: "Người bị phá sản",
    owedToLabel: "Đang nợ ai",
    bankAuctionOpt: "🏦 Ngân hàng (đấu giá lại toàn bộ đất)",
    creditorOpt: "{name} (chuyển đất thế chấp + thẻ Item)",
    bankruptConfirm: "Xác nhận Phá sản",
    toastBankrupt: "Đã đánh dấu phá sản.",
    toastAlreadyWinner: "Ván đấu đã có người chiến thắng!",
    citySetBanner: "Bộ màu {group}",
    cityPlotUpgrade: "Giá đất {price} · Nâng cấp {upgrade}",
    cityRentHeader: "Chạm mức tiền thuê để thu / trả",
    cityActionsHeader: "Giao dịch Ngân hàng & Đấu giá ({name})",
    btnBuyPlot: "Mua đất ({amt})",
    btnUpgrade: "Nâng cấp ({amt})",
    btnSellBldg: "Bán nhà (+{amt})",
    btnMortgage: "Thế chấp (+{amt})",
    btnRedeem: "Chuộc đất (-{amt})",
    btnStartAuction: "Mở Đấu giá 50% ({amt})",
    toastAuctionStarted: "Đã mở đấu giá cho {name}!",
    customQaTitle: "Câu hỏi Đố Vui tự thêm",
    customQaTopic: "Thành phố / Chủ đề",
    customQaTopicPlaceholder: "vd: Hà Nội, Chuyện nhóm mình, Tổng hợp",
    customQaQuestion: "Câu hỏi",
    customQaQuestionPlaceholder: "Nhập câu hỏi chọn A/B…",
    customQaOptA: "Đáp án A",
    customQaOptB: "Đáp án B",
    customQaCorrect: "Đáp án đúng",
    customQaFact: "Thông tin thú vị (không bắt buộc)",
    customQaFactPlaceholder: "Hiển thị sau khi trả lời",
    customQaAdd: "Thêm vào bộ bài",
    customQaListTitle: "Câu hỏi tự thêm của phòng ({n})",
    toastCustomAdded: "Đã thêm câu hỏi mới!",
    toastCustomRemoved: "Đã xóa câu hỏi tự thêm.",
    errRoomNotFound: "Không tìm thấy phòng \"{code}\".",
    errCodeShort: "Hãy nhập mã phòng gồm 4 ký tự.",
    errNoActivePlayer: "Không có người chơi đang hoạt động.",
    errNeedTwoActive: "Cần ít nhất 2 người chơi còn trong ván.",
    errActionFailed: "Thao tác thất bại.",
    errRoomGone: "Phòng không còn tồn tại.",
    errSync: "Lỗi đồng bộ: {msg}",
    errJoin: "Không thể tham gia phòng.",
    errCreate: "Không thể tạo phòng.",
    errLoad: "Không thể tải phòng.",
    selectFallback: "Chọn",
    langToggleTitle: "Đổi ngôn ngữ"
  }
};

export function t(key, vars = null, lang = getLang()) {
  let str = UI[lang]?.[key] ?? UI.en[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
  }
  return str;
}

export function localizeError(msg, lang = getLang()) {
  if (lang !== "vi" || !msg) return msg || t("errActionFailed", null, lang);
  let m;
  if ((m = msg.match(/^(.+) only has \$([\d,]+) \(needs \$([\d,]+)\)\.$/))) {
    return `${m[1]} chỉ còn $${m[2]} (cần $${m[3]}).`;
  }
  if ((m = msg.match(/^(.+) only has \$([\d,]+)\.$/))) {
    return `${m[1]} chỉ còn $${m[2]}.`;
  }
  if ((m = msg.match(/^Minimum bid is \$([\d,]+)\.$/))) {
    return `Giá đấu tối thiểu là $${m[1]}.`;
  }
  if ((m = msg.match(/^(.+) is (already )?bankrupt\.$/))) {
    return `${m[1]} đã phá sản.`;
  }
  if (msg.includes("whole dollar amount")) return "Hãy nhập số tiền nguyên từ $1 đến $1,000,000.";
  if (msg.includes("Sender and recipient must be different")) return "Người gửi và người nhận phải khác nhau.";
  if (msg.includes("Nothing to undo")) return "Không có giao dịch nào để hoàn tác.";
  if (msg.includes("already spent part of those funds")) return "Không thể hoàn tác vì người nhận đã tiêu một phần số tiền đó.";
  if (msg.includes("Question already answered")) return "Câu hỏi này đã được trả lời rồi.";
  if (msg.includes("Question, Option A, and Option B are required")) return "Cần điền đủ Câu hỏi, Đáp án A và Đáp án B.";
  if (msg.includes("Debtor and creditor cannot be the same")) return "Người phá sản và chủ nợ không thể là cùng một người.";
  if (msg.includes("Choose two different players")) return "Hãy chọn 2 người chơi khác nhau.";
  if (msg.includes("Room no longer exists")) return "Phòng không còn tồn tại.";
  if (msg.includes("maximum 4 players")) return "Phòng đã đủ tối đa 4 người chơi.";
  if (msg.includes("At least 2 players")) return "Phòng cần tối thiểu 2 người chơi.";
  if (msg.includes("Player needs a name")) return "Hãy nhập tên người chơi.";
  if (msg.includes("Duplicate flag color")) return "Màu cờ này đã có người chọn.";
  if (msg.includes("removing the high bidder")) return "Hãy chốt hoặc hủy phiên đấu giá trước khi xóa người đang trả giá cao nhất.";
  return msg;
}

const NOTE_VI = {
  "Passed GO": "Qua ô GO",
  "Shop card draw": "Rút thẻ Cửa Hàng",
  "Airport flight": "Bay Sân Bay",
  "Prison fine": "Phạt ra Tù",
  "Wealth (Item)": "Phát Tài (Item)",
  "Jackpot / Debt Crisis": "Độc Đắc / Khủng Hoảng Nợ",
  "Tax Check": "Kiểm Tra Thuế",
  "Big Spender": "Chi Tiêu Mạnh Tay",
  "Dividend": "Chia Cổ Tức",
  "Big Buyer": "Khách Mua Lớn",
  "Aid the Poor": "Cứu Trợ Người Nghèo"
};

const TIER_VI = {
  "Base": "Cơ bản",
  "Color Set (×2)": "Đủ màu (×2)",
  "1 House": "1 Nhà",
  "2 Houses": "2 Nhà",
  "Landmark": "Biểu tượng"
};

function localizeNoteVi(note) {
  if (!note) return "";
  if (NOTE_VI[note]) return NOTE_VI[note];
  let m;
  if ((m = note.match(/^Back Tax \((\d+) plots\)$/))) return `Truy Thu Thuế (${m[1]} ô đất)`;
  if ((m = note.match(/^Spin × \$10 \(rolled (\d+)\)$/))) return `Quay × $10 (số ${m[1]})`;
  if ((m = note.match(/^Q&A correct \((.+)\)$/))) return `Đúng Q&A (${m[1]})`;
  if ((m = note.match(/^Auction won: (.+)$/))) return `Thắng đấu giá: ${m[1]}`;
  if ((m = note.match(/^Bought (.+)$/))) return `Mua đất ${m[1]}`;
  if ((m = note.match(/^Upgraded (.+)$/))) return `Nâng cấp ${m[1]}`;
  if ((m = note.match(/^Sold building on (.+)$/))) return `Bán nhà ở ${m[1]}`;
  if ((m = note.match(/^Mortgaged (.+)$/))) return `Thế chấp ${m[1]}`;
  if ((m = note.match(/^Redeemed (.+)$/))) return `Chuộc đất ${m[1]}`;
  if ((m = note.match(/^(.+) rent \((.+)\)$/))) return `Thuê ${m[1]} (${TIER_VI[m[2]] || m[2]})`;
  return note;
}

// Localize standard English ledger strings for Vietnamese display without mutating stored room data.
export function localizeLedgerLabel(label, lang = getLang()) {
  if (lang !== "vi" || !label) return String(label || "");
  const s = String(label);
  let m;
  if (s.startsWith("Undid: ")) return `Hoàn tác: ${localizeLedgerLabel(s.slice(7), "vi")}`;
  if ((m = s.match(/^Game started · Each player received \$([\d,]+)$/))) {
    return `Bắt đầu ván đấu · Mỗi người nhận $${m[1]}`;
  }
  if ((m = s.match(/^Rematch started · Each player received \$([\d,]+)$/))) {
    return `Bắt đầu ván mới · Mỗi người nhận $${m[1]}`;
  }
  if ((m = s.match(/^(.+) joined the room \(\$([\d,]+)\)$/))) {
    return `${m[1]} tham gia phòng ($${m[2]})`;
  }
  if ((m = s.match(/^(.+) left the room$/))) {
    return `${m[1]} đã rời phòng`;
  }
  if (s.startsWith("Split: ")) return `Chia đôi: ${s.slice(7)}`;
  if ((m = s.match(/^(.+) (collected|paid) \$([\d,]+) (from|to) each player(?: · (.+))?$/))) {
    const verb = m[2] === "collected" ? "thu" : "trả";
    const prep = m[2] === "collected" ? "từ" : "cho";
    const note = m[5] ? ` · ${localizeNoteVi(m[5])}` : "";
    return `${m[1]} ${verb} $${m[3]} ${prep} mỗi người${note}`;
  }
  if ((m = s.match(/^(.+) declared bankrupt to (.+) \(\$([\d,]+) transferred\)$/))) {
    const cred = m[2] === "Bank" ? "Ngân hàng" : m[2];
    return `${m[1]} phá sản → ${cred} (chuyển $${m[3]})`;
  }
  if ((m = s.match(/^(.+) → (.+) \$([\d,]+)(?: · (.+))?$/))) {
    const from = m[1] === "Bank" ? "Ngân hàng" : m[1];
    const to = m[2] === "Bank" ? "Ngân hàng" : m[2];
    const note = m[4] ? ` · ${localizeNoteVi(m[4])}` : "";
    return `${from} → ${to} $${m[3]}${note}`;
  }
  return s;
}
