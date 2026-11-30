// chatbot.js - Chatbot A00 store (JS thuần + class Bootstrap 5)
// Cách dùng: thêm <script src="js/chatbot.js"></script> trước </body> ở mỗi trang.
(function () {
  // ====== 1. KỊCH BẢN TRẢ LỜI (sửa nội dung theo shop của bạn) ======
  const BOT_NAME = "A00 Bot";
  const GREETING = "Xin chào! 👋 Mình là trợ lý của A00 store. Bạn cần hỗ trợ gì ạ?";
  const FALLBACK = "Mình chưa hiểu ý bạn lắm 😅. Bạn thử chọn gợi ý bên dưới hoặc để lại số điện thoại ở trang Liên hệ nhé!";
  const QUICK = ["Giá & khuyến mãi", "Chọn size", "Phí ship", "Đổi trả", "Thanh toán", "Liên hệ"];

  // keywords: viết KHÔNG DẤU, chữ thường
  const RULES = [
    { keywords: ["xin chao", "chao", "hello", "hi", "alo"],
      answer: "Chào bạn! A00 store có thể giúp gì cho bạn ạ? 😊" },
    { keywords: ["gia", "bao nhieu", "khuyen mai", "giam gia", "sale", "voucher"],
      answer: "Giá áo từ 150.000đ, quần từ 250.000đ. Hiện shop đang giảm 10% cho đơn đầu tiên khi đăng ký tài khoản 🎉" },
    { keywords: ["size", "kich co", "tu van size", "can nang", "chieu cao"],
      answer: "Gợi ý nhanh: S (45-52kg), M (52-60kg), L (60-68kg), XL (68-78kg). Bạn cho mình chiều cao & cân nặng để tư vấn kỹ hơn nhé!" },
    { keywords: ["ship", "van chuyen", "giao hang", "phi ship", "bao lau"],
      answer: "Phí ship 25.000đ nội thành, 35.000đ tỉnh khác. Miễn phí ship cho đơn từ 500.000đ. Giao hàng trong 2-4 ngày 🚚" },
    { keywords: ["doi tra", "doi hang", "tra hang", "hoan tien", "bao hanh"],
      answer: "Shop hỗ trợ đổi size/mẫu trong 7 ngày, sản phẩm còn nguyên tem mác và chưa qua sử dụng." },
    { keywords: ["thanh toan", "chuyen khoan", "cod", "momo", "tra tien"],
      answer: "A00 store nhận thanh toán khi nhận hàng (COD), chuyển khoản ngân hàng và ví MoMo 💳" },
    { keywords: ["lien he", "so dien thoai", "hotline", "dia chi", "gio mo cua", "cua hang"],
      answer: "Hotline: 0900 000 000 (8h-21h mỗi ngày). Bạn cũng có thể gửi tin nhắn ở trang Liên hệ (contact.html) nhé!" },
    { keywords: ["dang ky", "tao tai khoan", "dang nhap", "tai khoan", "quen mat khau"],
      answer: "Bạn vào trang Đăng ký (register.html) để tạo tài khoản, sau đó đăng nhập (login.html) để mua hàng nhé." },
    { keywords: ["cam on", "thanks", "thank", "tam biet", "bye"],
      answer: "Cảm ơn bạn! Chúc bạn mua sắm vui vẻ tại A00 store ❤️" }
  ];

  // ====== 2. HÀM XỬ LÝ ======
  // Bỏ dấu tiếng Việt để so khớp từ khóa dễ hơn
  function boDau(s) {
    return s.toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d").replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ").trim();
  }

  function timCauTraLoi(text) {
    const t = " " + boDau(text) + " ";
    let best = null, bestScore = 0;
    RULES.forEach(function (r) {
      let score = 0;
      r.keywords.forEach(function (k) {
        if (t.indexOf(" " + k + " ") !== -1 || (k.length > 3 && t.indexOf(k) !== -1)) score += k.length;
      });
      if (score > bestScore) { bestScore = score; best = r; }
    });
    return best ? best.answer : FALLBACK;
  }

  // ====== 3. GIAO DIỆN (chèn vào trang) ======
  const style = document.createElement("style");
  style.textContent =
    "#a00-chat-box{position:fixed;right:20px;bottom:90px;width:340px;max-width:calc(100vw - 40px);height:460px;z-index:1050;display:none}" +
    "#a00-chat-body{overflow-y:auto;background:#f8f7f5}" +
    "#a00-chat-toggle{position:fixed;right:20px;bottom:20px;width:56px;height:56px;z-index:1050;font-size:24px}";
  document.head.appendChild(style);

  const wrap = document.createElement("div");
  wrap.innerHTML =
    '<button id="a00-chat-toggle" class="btn btn-danger rounded-circle shadow" aria-label="Mở chat">💬</button>' +
    '<div id="a00-chat-box" class="card shadow border-0">' +
      '<div class="card-header bg-danger text-white d-flex justify-content-between align-items-center">' +
        '<strong>' + BOT_NAME + '</strong>' +
        '<button id="a00-chat-close" class="btn-close btn-close-white" aria-label="Đóng"></button>' +
      '</div>' +
      '<div id="a00-chat-body" class="card-body flex-grow-1 p-2"></div>' +
      '<div id="a00-chat-quick" class="px-2 py-1 d-flex flex-wrap gap-1 border-top"></div>' +
      '<div class="card-footer p-2 bg-white">' +
        '<div class="input-group">' +
          '<input id="a00-chat-input" type="text" class="form-control" placeholder="Nhập tin nhắn..." autocomplete="off">' +
          '<button id="a00-chat-send" class="btn btn-danger">Gửi</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  document.body.appendChild(wrap);

  const box = document.getElementById("a00-chat-box");
  const body = document.getElementById("a00-chat-body");
  const input = document.getElementById("a00-chat-input");
  const quick = document.getElementById("a00-chat-quick");
  box.classList.add("flex-column");

  function addMsg(text, who) {
    const row = document.createElement("div");
    row.className = "d-flex mb-2 " + (who === "user" ? "justify-content-end" : "justify-content-start");
    const bubble = document.createElement("div");
    bubble.className = "px-3 py-2 rounded-4 small " +
      (who === "user" ? "bg-danger text-white" : "bg-white border");
    bubble.style.maxWidth = "80%";
    bubble.textContent = text; // textContent: tránh XSS
    row.appendChild(bubble);
    body.appendChild(row);
    body.scrollTop = body.scrollHeight;
    return row;
  }

  function botReply(text) {
    const typing = addMsg("Đang soạn tin...", "bot");
    typing.classList.add("text-muted");
    setTimeout(function () {
      typing.remove();
      addMsg(timCauTraLoi(text), "bot");
    }, 500);
  }

  function send(text) {
    text = (text || "").trim();
    if (!text) return;
    addMsg(text, "user");
    input.value = "";
    botReply(text);
  }

  QUICK.forEach(function (q) {
    const b = document.createElement("button");
    b.className = "btn btn-outline-danger btn-sm rounded-pill";
    b.textContent = q;
    b.addEventListener("click", function () { send(q); });
    quick.appendChild(b);
  });

  let daChao = false;
  function toggle(show) {
    box.style.display = show ? "flex" : "none";
    if (show) {
      if (!daChao) { addMsg(GREETING, "bot"); daChao = true; }
      input.focus();
    }
  }

  document.getElementById("a00-chat-toggle").addEventListener("click", function () {
    toggle(box.style.display !== "flex");
  });
  document.getElementById("a00-chat-close").addEventListener("click", function () { toggle(false); });
  document.getElementById("a00-chat-send").addEventListener("click", function () { send(input.value); });
  input.addEventListener("keydown", function (e) { if (e.key === "Enter") send(input.value); });
})();
