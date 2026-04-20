export type Lang = 'th' | 'en';

export const translations = {
  // App-level
  appName: { th: 'AI Web-Builder & Gamification', en: 'AI Web-Builder & Gamification' },
  tagline: {
    th: 'สร้างเว็บไซต์ด้วย AI · ลุ้นรางวัลด้วยวงล้อ · พรีเมียมสำหรับครีเอเตอร์',
    en: 'Build sites with AI · Win prizes on lucky wheels · Premium for creators',
  },

  // Nav
  nav_home: { th: 'หน้าแรก', en: 'Home' },
  nav_builder: { th: 'AI Builder', en: 'AI Builder' },
  nav_wheels: { th: 'วงล้อนำโชค', en: 'Lucky Wheels' },
  nav_inventory: { th: 'My Projects', en: 'My Projects' },
  nav_topup: { th: 'เติมเครดิต', en: 'Top-up' },
  nav_guide: { th: 'คู่มือ', en: 'Guide' },
  nav_admin: { th: 'แอดมิน', en: 'Admin' },
  nav_signin: { th: 'เข้าสู่ระบบ', en: 'Sign In' },
  nav_signup: { th: 'สมัครสมาชิก', en: 'Sign Up' },
  nav_signout: { th: 'ออกจากระบบ', en: 'Sign Out' },

  // Hero
  hero_title: { th: 'สร้างเว็บไซต์ใน 30 วินาที ด้วยพลัง AI', en: 'Build a website in 30 seconds with AI' },
  hero_sub: {
    th: 'พิมพ์ไอเดียหรืออัปโหลดภาพหน้าจอ — AI จะสร้างหน้าเว็บให้ทันที พร้อมระบบสะสมแต้มและวงล้อนำโชค',
    en: 'Type an idea or upload a screenshot — AI builds your page instantly, with points and lucky wheels included.',
  },
  hero_cta_primary: { th: 'เริ่มสร้างฟรี', en: 'Start building free' },
  hero_cta_secondary: { th: 'ดูคู่มือใช้งาน', en: 'View guide' },

  // Home — logged-in dashboard
  home_logged_kicker: { th: 'ศูนย์สมาชิก · AI Web-Builder', en: 'Member hub · AI Web-Builder' },
  home_logged_sub: {
    th: 'สร้างเว็บจากไอเดียหรือภาพอ้างอิง บันทึกและเผยแพร่โปรเจกต์ เติมเครดิตผ่าน PromptPay พร้อมตรวจสลิปอัตโนมัติ และลุ้นรางวัลจากวงล้อ — ทุกอย่างอยู่ในบัญชีเดียว',
    en: 'Build sites from text or reference images, save and publish projects, top up via PromptPay with automated slip checks, and earn rewards on the wheels — all in one account.',
  },
  home_logged_sub2: {
    th: 'แต้มใช้สำหรับ AI Builder และกิจกรรมบนแพลตฟอร์มเท่านั้น · หักแต้มเมื่อสร้างเว็บสำเร็จตามจริง',
    en: 'Points are for the AI Builder and in-app activities only · deducted only after a successful site generation.',
  },
  home_caps_title: { th: 'ทำอะไรได้บ้าง', en: 'What you can do here' },
  home_caps_sub: {
    th: 'เส้นทางหลักสำหรับครีเอเตอร์และธุรกิจ — เริ่มจากสร้างเว็บ จัดเก็บโปรเจกต์ ไปจนถึงเติมเครดิตและรับสิทธิ์วงล้อ',
    en: 'Your main workflow as a creator or business: build, manage projects, top up securely, and unlock wheel perks.',
  },
  home_cap_build_title: { th: 'สร้างเว็บด้วย AI', en: 'AI site generation' },
  home_cap_build_desc: {
    th: 'เลือกประเภทไซต์ โหมด Chat หรือ Vision ตัวเลือก Mock DB — ได้ไฟล์ HTML/CSS/JS พร้อมพรีวิวในแอป',
    en: 'Choose site type, Chat or Vision mode, optional mock DB — receive HTML/CSS/JS with in-app preview.',
  },
  home_cap_projects_title: { th: 'จัดการ & เผยแพร่', en: 'Manage & publish' },
  home_cap_projects_desc: {
    th: 'บันทึกใน My Projects คัดลอกโค้ด ดาวน์โหลด ZIP เปิดลิงก์สาธารณะเมื่อพร้อมโชว์งาน',
    en: 'Save to My Projects, copy code, download ZIP, and share a public link when you are ready.',
  },
  home_cap_wheels_title: { th: 'วงล้อ & รางวัล', en: 'Wheels & rewards' },
  home_cap_wheels_desc: {
    th: 'ใช้ตั๋วเงิน/ทอง/แพลทินัมตามกติกา — สะสมสิทธิ์จากแพ็กเติมเงินและกิจกรรมในระบบ',
    en: 'Silver, Gold, and Platinum wheels per rules — tickets from top-ups and in-app activity.',
  },
  home_cap_topup_title: { th: 'เติมเงินอย่างมืออาชีพ', en: 'Professional top-up' },
  home_cap_topup_desc: {
    th: 'QR PromptPay ตามมาตรฐาน อัปโหลดสลิปเพื่อตรวจอัตโนมัติ ประวัติรายการชัดเจนในบัญชีคุณ',
    en: 'Standard PromptPay QR, slip upload for automated verification, clear history in your account.',
  },
  home_security_title: { th: 'ความปลอดภัย & ความน่าเชื่อถือ', en: 'Security & trust' },
  home_security_sub: {
    th: 'ออกแบบให้ข้อมูลและสิทธิ์การเข้าถึงถูกคุมตามบัญชี — เหมาะกับงานจริงที่ต้องการความโปร่งใส',
    en: 'Built so your data and access rights stay account-scoped — suitable for serious, transparent use.',
  },
  home_sec_1_title: { th: 'การควบคุมสิทธิ์ระดับแถว (RLS)', en: 'Row-level security (RLS)' },
  home_sec_1_body: {
    th: 'ข้อมูลโปรไฟล์ โปรเจกต์ ประวัติเติมเงิน และรางวัล ถูกจำกัดตาม user — ผู้อื่นเข้าไม่เห็นของคุณ',
    en: 'Profiles, projects, top-ups, and rewards are scoped to your user — others cannot see your records.',
  },
  home_sec_2_title: { th: 'การชำระเงิน & สลิป', en: 'Payments & slips' },
  home_sec_2_body: {
    th: 'เติมผ่าน PromptPay ตามยอดแพ็กที่เลือก ระบบช่วยตรวจสลิปเพื่อลดความผิดพลาดและการใช้ซ้ำ — โปรดใช้สลิปจริงจากธุรกรรมของคุณ',
    en: 'Top-ups use PromptPay for the selected package. Slip checks reduce errors and duplicate use — always upload a genuine slip.',
  },
  home_sec_3_title: { th: 'โค้ด & ไฟล์ของคุณ', en: 'Your code & files' },
  home_sec_3_body: {
    th: 'ผลลัพธ์จาก AI เป็นของคุณในการใช้งานต่อ — เก็บใน My Projects หรือดาวน์โหลดไปใช้นอกระบบได้',
    en: 'AI output is yours to use — keep it in My Projects or download for use outside the app.',
  },
  home_sec_4_title: { th: 'มาตรฐานแพลตฟอร์ม', en: 'Platform standards' },
  home_sec_4_body: {
    th: 'การเข้ารหัสการสื่อสาร การเก็บข้อมูลตามแนวทางคลาวด์ และกระบวนการแอดมินสำหรับตรวจสอบเมื่อจำเป็น',
    en: 'Encrypted transport, cloud-aligned storage practices, and admin workflows for review when needed.',
  },
  home_balance_points: { th: 'แต้ม', en: 'Points' },
  home_balance_silver: { th: 'ตั๋วเงิน', en: 'Silver' },
  home_balance_gold: { th: 'ตั๋วทอง', en: 'Gold' },
  home_balance_platinum: { th: 'ตั๋วแพลทินัม', en: 'Platinum' },
  home_balance_loading: { th: 'กำลังโหลดยอด...', en: 'Loading balance...' },
  home_quick_builder: { th: 'เปิด AI Builder', en: 'Open AI Builder' },
  home_quick_topup: { th: 'เติมแต้ม', en: 'Top up' },
  home_quick_wheels: { th: 'วงล้อนำโชค', en: 'Lucky wheels' },
  home_quick_projects: { th: 'My Projects', en: 'My Projects' },
  home_quick_guide: { th: 'คู่มือ', en: 'Guide' },
  home_ai_how_title: { th: 'AI Web Builder — รายละเอียดการใช้งาน', en: 'AI Web Builder — how it works' },
  home_ai_how_sub: {
    th: 'คำสั่งของคุณถูกประมวลผลบนเซิร์ฟเวอร์ แล้วคืนชุดไฟล์เว็บมาตรฐาน แก้ไขต่อหรือบันทึกเป็นเวอร์ชันใน My Projects ได้ทันที',
    en: 'Your request is processed on the server and returns a standard file bundle you can refine or version in My Projects.',
  },
  home_ai_mode_chat_title: { th: 'โหมด Chat (ข้อความ)', en: 'Chat mode (text)' },
  home_ai_mode_chat_desc: {
    th: 'อธิบายแบรนด์ บริการ หรือโครงสร้างหน้า — เหมาะกับแลนดิ้ง ธุรกิจ SaaS หรืออีคอมเมิร์ซเมื่อมีสเปกชัด',
    en: 'Describe brand, offer, or page structure — ideal for landing, business, SaaS, or e‑commerce when you have a clear brief.',
  },
  home_ai_mode_vision_title: { th: 'โหมด Vision (+50 แต้ม)', en: 'Vision mode (+50 pts)' },
  home_ai_mode_vision_desc: {
    th: 'แนบภาพจริงหรือ mockup เพื่อให้ AI อ่านโทน สัดส่วน และเลย์เอาต์ใกล้เคียงที่สุดก่อนปรับแต่งต่อ',
    en: 'Attach a screenshot or mockup so AI can match tone, proportions, and layout before you iterate.',
  },
  home_ai_options_title: { th: 'ตารางแต้มตามประเภทเว็บ (ฐาน)', en: 'Base points by site type' },
  home_ai_options_note: {
    th: 'ยอดด้านล่างเป็นค่าเริ่มต้น · +50 แต้มเมื่อใช้ Vision · +80 แต้มเมื่อเปิด Mock Database (ตัวอย่าง CRUD + localStorage)',
    en: 'Figures below are base pricing · +50 pts for Vision · +80 pts for optional Mock Database (sample CRUD + localStorage).',
  },
  home_ai_output_title: { th: 'สิ่งที่คุณได้รับหลังสร้างสำเร็จ', en: 'Deliverables after a successful build' },
  home_ai_output_desc: {
    th: 'ไฟล์ index.html, styles.css, script.js พร้อม Tailwind ผ่าน CDN พรีวิวในแอป บันทึก/ดาวน์โหลด ZIP และเปิดเผยลิงก์สาธารณะได้เมื่อพร้อม',
    en: 'index.html, styles.css, script.js with Tailwind via CDN, in-app preview, ZIP download, and optional public link.',
  },
  home_promo_title: { th: 'แพ็กเติมเงิน & สิทธิประโยชน์', en: 'Top-up packages & benefits' },
  home_promo_sub: {
    th: 'ชำระผ่าน PromptPay ตามแพ็กที่เลือก · รับแต้มและตั๋ววงล้อตามตาราง · รายละเอียดเต็มและ QR อยู่ที่หน้าเติมเงิน',
    en: 'Pay by PromptPay for the selected bundle · points and wheel tickets as shown · full details and QR on the Top-up page.',
  },
  home_pack_lines_149: {
    th: '200 แต้มสำหรับสร้างเว็บหลายรอบตามประเภทไซต์|ตั๋ววงล้อเงิน — หมุนรายวันตามกติกา|เหมาะเริ่มต้นลองระบบและโปรโตไทป์',
    en: '200 points for multiple builds depending on site type|Silver wheel ticket — daily spins per rules|Best for trying the platform and prototypes.',
  },
  home_pack_lines_399: {
    th: '700 แต้ม — รองรับโปรเจกต์หลายเวอร์ชันและฟีเจอร์เสริม|ตั๋วทอง 1 ใบ — ลุ้นรางวัลระดับพรีเมียม|ราคาต่อแต้มคุ้มที่สุดใน 3 แพ็กนี้|ซัพพอร์ตลำดับความสำคัญ',
    en: '700 points — room for multiple versions and add-ons|1 Gold ticket — premium-tier prizes|Best points-per-baht in this trio|Priority support.',
  },
  home_pack_lines_990: {
    th: '2,500 แต้ม — เหมาะทีม เอเจนซี และผู้ใช้งานหนัก|ตั๋วแพลทินัม 3 ใบ — ลุ้น Jackpot แต้มสูง|แพ็กสำหรับผู้ที่ต้องการเครดิตและสิทธิ์วงล้อจัดเต็ม',
    en: '2,500 points — teams, agencies, and power users|3 Platinum tickets — high-point jackpots|Maximum credits and wheel access in one bundle.',
  },
  home_promo_popular: { th: 'ยอดนิยม', en: 'Popular' },
  home_promo_baht: { th: 'บาท', en: 'THB' },
  home_promo_cta: { th: 'ไปหน้าเติมเงิน', en: 'Go to top-up' },
  home_promo_more: { th: 'ดูแพ็กและ QR ครบทุกแพ็ก', en: 'See all packages & QR' },
  home_extra_wheels: {
    th: 'วงล้อแยกตามระดับตั๋ว — อ่านกติกาและรางวัลล่าสุดได้ที่เมนูวงล้อนำโชค',
    en: 'Wheels are tiered by ticket type — see rules and current prizes under Lucky Wheels.',
  },
  home_trust_note: {
    th: 'หากพบพฤติกรรมทุจริตหรือละเมิดเงื่อนไข บัญชีอาจถูกระงับโดยไม่คืนเงิน — ใช้บริการด้วยความซื่อสัตย์เพื่อประโยชน์ของชุมชนผู้ใช้ทั้งหมด',
    en: 'Fraud or abuse may lead to suspension without refund — use the service honestly for the good of the whole community.',
  },

  // Welcome
  welcome_title: { th: 'ยินดีต้อนรับ! 🎉', en: 'Welcome aboard! 🎉' },
  welcome_body: {
    th: 'คุณได้รับ 150 แต้มต้อนรับ และตั๋ววงล้อเงิน 1 ใบ — เริ่มสร้างเว็บหรือลุ้นรางวัลได้เลย!',
    en: 'You received 150 welcome points and 1 Silver wheel ticket — start building or spinning now!',
  },
  welcome_cta: { th: 'เริ่มเลย', en: 'Let’s go' },

  // Auth
  auth_signin_title: { th: 'เข้าสู่ระบบ', en: 'Sign in' },
  auth_signup_title: { th: 'สร้างบัญชีใหม่', en: 'Create your account' },
  auth_email: { th: 'อีเมล', en: 'Email' },
  auth_password: { th: 'รหัสผ่าน', en: 'Password' },
  auth_displayname: { th: 'ชื่อที่แสดง', en: 'Display name' },
  auth_signin_btn: { th: 'เข้าสู่ระบบ', en: 'Sign in' },
  auth_signup_btn: { th: 'สมัคร', en: 'Sign up' },
  auth_switch_to_signup: { th: 'ยังไม่มีบัญชี? สมัครเลย', en: "Don't have an account? Sign up" },
  auth_switch_to_signin: { th: 'มีบัญชีอยู่แล้ว? เข้าสู่ระบบ', en: 'Already have an account? Sign in' },
  auth_signup_verify_title: { th: 'ยืนยันอีเมลอีกขั้นตอนเดียว', en: 'One more step: confirm your email' },
  auth_signup_verify_intro: {
    th: 'สมัครสำเร็จแล้ว — ระบบส่งลิงก์ยืนยันไปที่อีเมลด้านล่างนี้แล้ว กรุณาเปิดกล่องจดหมายแล้วคลิกลิงก์ในอีเมลเพื่อเปิดใช้บัญชี จากนั้นค่อยกลับมาเข้าสู่ระบบที่หน้านี้',
    en: 'Your account was created. We sent a confirmation link to the email below. Open your inbox, click the link in that email to activate your account, then return here to sign in.',
  },
  auth_signup_verify_spam: {
    th: 'ไม่เห็นอีเมล? ลองดูโฟลเดอร์สแปมหรือโปรโมชัน',
    en: "Don't see it? Check Spam or Promotions.",
  },
  auth_signup_verify_toast: {
    th: 'ส่งอีเมลยืนยันแล้ว — เปิดกล่องจดหมายแล้วคลิกลิงก์ในอีเมล',
    en: 'Confirmation email sent — open your inbox and click the link.',
  },
  auth_signup_success_direct: { th: 'สมัครสำเร็จ! เข้าสู่ระบบให้แล้ว', en: "You're signed in!" },
  auth_signup_done_title: { th: 'สมัครสำเร็จ', en: 'Registration successful' },
  auth_signup_done_sub: {
    th: 'เหลือแค่ยืนยันอีเมล — ทำตามขั้นตอนด้านล่าง แล้วกลับมาเข้าสู่ระบบ',
    en: 'Confirm your email using the steps below, then sign in here.',
  },
  auth_go_signin: { th: 'ไปหน้าเข้าสู่ระบบ', en: 'Go to sign in' },
  auth_forgot_password: { th: 'ลืมรหัสผ่าน?', en: 'Forgot password?' },
  auth_reset_password_title: { th: 'รีเซ็ตรหัสผ่าน', en: 'Reset password' },
  auth_reset_password_desc: { th: 'ป้อนอีเมลเพื่อรับลิงก์รีเซ็ตรหัสผ่าน', en: 'Enter your email to receive a password reset link' },
  auth_reset_password_btn: { th: 'ส่งลิงก์รีเซ็ต', en: 'Send reset link' },
  auth_reset_password_success: { th: 'ส่งลิงก์รีเซ็ตไปยังอีเมลแล้ว', en: 'Reset link sent to your email' },
  auth_reset_password_back: { th: 'กลับไปเข้าสู่ระบบ', en: 'Back to sign in' },
  auth_update_password_title: { th: 'ตั้งรหัสผ่านใหม่', en: 'Set new password' },
  auth_update_password_desc: { th: 'ป้อนรหัสผ่านใหม่สำหรับบัญชีของคุณ', en: 'Enter your new password' },
  auth_update_password_btn: { th: 'อัปเดตรหัสผ่าน', en: 'Update password' },
  auth_update_password_success: { th: 'รหัสผ่านถูกอัปเดตแล้ว', en: 'Password updated successfully' },
  auth_rate_limit_error: {
    th: 'ส่งอีเมลบ่อยเกินไป กรุณารอ 1 ชั่วโมงแล้วลองใหม่ หรือติดต่อแอดมิน',
    en: 'Email rate limit exceeded. Please wait 1 hour and try again, or contact admin.'
  },
  auth_email_error: { th: 'เกิดข้อผิดพลาดในการส่งอีเมล', en: 'Email sending error' },
  auth_reset_hint_title: { th: 'คำแนะนำ', en: 'Note' },
  auth_reset_hint_desc: {
    th: 'หากส่งอีเมลไม่สำเร็จ กรุณารออย่างน้อย 1 ชั่วโมงก่อนลองใหม่ หรือติดต่อแอดมินเพื่อขอความช่วยเหลือ',
    en: 'If email sending fails, please wait at least 1 hour before trying again, or contact admin for assistance.'
  },
  auth_cooldown_message: { th: 'กรุณารอ %d วินาทีก่อนส่งอีเมลใหม่', en: 'Please wait %d seconds before sending another email' },
  builder_rate_limited: { th: 'ใช้งาน AI บ่อยเกินไป กรุณารอ %d วินาทีแล้วลองใหม่', en: 'AI rate limited. Please wait %d seconds and try again.' },
  topup_rate_limited: { th: 'ตรวจสลิปบ่อยเกินไป กรุณารอ 5 นาทีแล้วลองใหม่', en: 'Slip verification rate limited. Please wait 5 minutes and try again.' },

  // Builder
  builder_title: { th: 'AI Builder', en: 'AI Builder' },
  builder_chat_title: { th: 'AI Chat Builder', en: 'AI Chat Builder' },
  builder_chat_desc: { th: 'พิมพ์อธิบายเว็บที่ต้องการ — สร้างได้หลายหน้า (100 แต้ม)', en: 'Describe the site — generates multi-page (100 points)' },
  builder_vision_title: { th: 'Visual AI Scanner', en: 'Visual AI Scanner' },
  builder_vision_desc: { th: 'อัปโหลดภาพหน้าจอ AI สร้างเลย์เอาต์ (150 แต้ม)', en: 'Upload a screenshot — AI builds the layout (150 points)' },
  builder_prompt_placeholder: { th: 'เช่น: เว็บร้านกาแฟ มีเมนู ราคา และฟอร์มจอง', en: 'e.g. Coffee shop site with menu, pricing, booking' },
  builder_generate: { th: 'สร้างเว็บ', en: 'Generate' },
  builder_generating: { th: 'AI สถาปนิกกำลังออกแบบ...', en: 'AI architect is designing...' },
  builder_save: { th: 'บันทึกในคลัง', en: 'Save to projects' },
  builder_preview: { th: 'พรีวิว', en: 'Preview' },
  builder_code: { th: 'โค้ด', en: 'Code' },
  builder_upload_image: { th: 'อัปโหลดภาพหน้าจอ', en: 'Upload screenshot' },
  builder_drop_hint: { th: 'ลากวางหรือคลิกเพื่อเลือกภาพ (PNG/JPG)', en: 'Drag & drop or click (PNG/JPG)' },
  builder_insufficient: { th: 'แต้มไม่พอ — กรุณาเติมเครดิต', en: 'Not enough points — please top up' },

  // Wheels
  wheels_title: { th: 'วงล้อนำโชค', en: 'Lucky Wheels' },
  wheels_sub: { th: 'หมุนวงล้อเพื่อรับแต้มและรางวัลพิเศษ', en: 'Spin to win points and exclusive rewards' },
  wheel_silver: { th: 'วงล้อเงิน · ฟรีรายวัน', en: 'Silver · Daily Free' },
  wheel_gold: { th: 'วงล้อทอง · การันตีรางวัล', en: 'Gold · Guaranteed Win' },
  wheel_platinum: { th: 'วงล้อแพลทินัม · VIP Jackpot', en: 'Platinum · VIP Jackpot' },
  wheel_spin: { th: 'หมุน!', en: 'SPIN!' },
  wheel_spinning: { th: 'กำลังหมุน...', en: 'Spinning...' },
  wheel_need_ticket: { th: 'ต้องใช้ตั๋ว 1 ใบ', en: 'Requires 1 ticket' },
  wheel_won: { th: 'คุณได้รับ', en: 'You won' },
  wheel_no_tickets: { th: 'ตั๋วไม่พอ', en: 'No tickets available' },
  wheel_silver_cooldown: { th: 'หมุนฟรีอีกครั้งในวันถัดไป', en: 'Free spin available again tomorrow' },
  wheel_jackpot: { th: '🎉 แจ็คพอต! 🎉', en: '🎉 JACKPOT! 🎉' },

  // Inventory / Projects
  inventory_title: { th: 'My Projects', en: 'My Projects' },
  inventory_sites: { th: 'เว็บไซต์ของฉัน', en: 'My Sites' },
  inventory_rewards: { th: 'รางวัลที่ได้รับ', en: 'My Rewards' },
  inventory_empty_sites: { th: 'ยังไม่มีเว็บไซต์ที่บันทึกไว้', en: 'No saved sites yet' },
  inventory_empty_rewards: { th: 'ยังไม่มีรางวัลในคลัง', en: 'No rewards yet' },
  project_publish: { th: 'เผยแพร่ (Go Live)', en: 'Go Live' },
  project_unpublish: { th: 'หยุดเผยแพร่', en: 'Unpublish' },
  project_copy_link: { th: 'คัดลอกลิงก์', en: 'Copy link' },
  project_copy_code: { th: 'คัดลอกโค้ด', en: 'Copy code' },
  project_open: { th: 'เปิดสาธารณะ', en: 'Open public' },
  project_download: { th: 'ดาวน์โหลด ZIP', en: 'Download ZIP' },
  project_delete: { th: 'ลบ', en: 'Delete' },
  project_live: { th: 'LIVE', en: 'LIVE' },
  project_private: { th: 'ส่วนตัว', en: 'Private' },
  project_disabled_admin: { th: 'ปิดโดยแอดมิน', en: 'Disabled by admin' },

  // Topup
  topup_title: { th: 'เติมเครดิต', en: 'Top-up Credits' },
  topup_sub: { th: 'AI ตรวจสลิปอัตโนมัติ — เติมเครดิตทันที', en: 'AI auto-verifies your slip — instant credit' },
  topup_promptpay: { th: 'PromptPay', en: 'PromptPay' },
  topup_account_name: { th: 'ชื่อบัญชี', en: 'Account name' },
  topup_account_number: { th: 'เลข PromptPay', en: 'PromptPay number' },
  topup_upload_slip: { th: 'อัปโหลดสลิปการโอน', en: 'Upload payment slip' },
  topup_verifying: { th: 'AI กำลังตรวจสลิป...', en: 'AI is verifying the slip...' },
  topup_submit: { th: 'ยืนยันการโอน', en: 'Confirm transfer' },
  topup_pending: { th: 'รออนุมัติ', en: 'Pending review' },
  topup_approved: { th: 'อนุมัติแล้ว', en: 'Approved' },
  topup_rejected: { th: 'ปฏิเสธ', en: 'Rejected' },
  topup_auto_credited: { th: '✓ เครดิตอัตโนมัติแล้ว', en: '✓ Auto-credited' },
  topup_test: { th: 'แพ็กทดสอบ', en: 'Test pack' },
  topup_starter: { th: 'เริ่มต้นใช้งาน', en: 'Perfect for Beginners' },
  topup_popular: { th: 'ยอดนิยม', en: 'MOST POPULAR' },
  topup_pro: { th: 'สำหรับธุรกิจ', en: 'Best for Business' },
  topup_value_instant: { th: 'เครดิตทันทีอัตโนมัติ', en: 'Instant auto-credit' },
  topup_value_priority: { th: 'ซัพพอร์ตด่วน', en: 'Priority Support' },
  topup_value_security: { th: 'ความปลอดภัย 100% อัตโนมัติ', en: '100% Automated Security' },
  topup_value_nofee: { th: 'ไม่มีค่าธรรมเนียมแอบแฝง', en: 'No hidden fees' },
  topup_secure_badge: { th: 'ระบบยืนยัน AI ปลอดภัย 100%', en: '100% Automated AI Security' },

  // Admin
  admin_title: { th: 'แดชบอร์ดแอดมิน', en: 'Admin Command Center' },
  admin_topups: { th: 'คำขอเติมเครดิต', en: 'Top-up Requests' },
  admin_users: { th: 'จัดการผู้ใช้', en: 'User Manager' },
  admin_sites: { th: 'เว็บไซต์ทั้งหมด', en: 'Site Oversight' },
  admin_odds: { th: 'ตั้งค่าวงล้อ', en: 'Odds Controller' },
  admin_announcements: { th: 'ประกาศระบบ', en: 'Announcements' },
  admin_approve: { th: 'อนุมัติ', en: 'Approve' },
  admin_reject: { th: 'ปฏิเสธ', en: 'Reject' },
  admin_only: { th: 'เฉพาะแอดมินเท่านั้น', en: 'Admins only' },
  admin_search_user: { th: 'ค้นหาผู้ใช้ (อีเมล / ชื่อ)', en: 'Search user (email / name)' },

  // Guide
  guide_title: { th: 'คู่มือใช้งาน', en: 'How it works' },
  guide_step1_title: { th: '1. สร้างบัญชี', en: '1. Create an account' },
  guide_step1_body: { th: 'รับ 150 แต้มต้อนรับ และตั๋ววงล้อเงิน 1 ใบฟรี', en: 'Get 150 welcome points + 1 free Silver ticket' },
  guide_step2_title: { th: '2. สร้างเว็บด้วย AI', en: '2. Build with AI' },
  guide_step2_body: { th: 'เลือก Chat หรือ Visual Scanner — บันทึกผลงานในคลังของคุณ', en: 'Pick Chat or Visual Scanner — save creations in your inventory' },
  guide_step3_title: { th: '3. หมุนวงล้อ', en: '3. Spin the wheels' },
  guide_step3_body: { th: 'รับแต้ม ตั๋ว และรางวัลพิเศษทุกครั้งที่เล่น', en: 'Win points, tickets, and exclusive rewards on every spin' },
  guide_step4_title: { th: '4. เติมเครดิต', en: '4. Top up' },
  guide_step4_body: { th: 'จ่ายผ่าน PromptPay — AI ตรวจสลิปอัตโนมัติเครดิตทันที', en: 'Pay via PromptPay — AI auto-verifies and credits instantly' },

  // Footer / Terms / Privacy / Support
  footer_company: { th: 'บริษัท', en: 'Company' },
  footer_legal: { th: 'ข้อกำหนด', en: 'Legal' },
  footer_support: { th: 'ฝ่ายสนับสนุน', en: 'Support' },
  footer_terms: { th: 'ข้อกำหนดการใช้งาน', en: 'Terms of Service' },
  footer_privacy: { th: 'นโยบายความเป็นส่วนตัว', en: 'Privacy Policy' },
  footer_contact: { th: 'ติดต่อเรา', en: 'Contact us' },
  footer_about: { th: 'เกี่ยวกับเรา', en: 'About' },
  footer_copy: { th: '© 2025 AI-Builder. สงวนลิขสิทธิ์.', en: '© 2025 AI-Builder. All rights reserved.' },

  // Generic
  loading: { th: 'กำลังโหลด...', en: 'Loading...' },
  save: { th: 'บันทึก', en: 'Save' },
  cancel: { th: 'ยกเลิก', en: 'Cancel' },
  back: { th: 'ย้อนกลับ', en: 'Back' },
  points: { th: 'แต้ม', en: 'Points' },
  tickets_silver: { th: 'ตั๋วเงิน', en: 'Silver Tickets' },
  tickets_gold: { th: 'ตั๋วทอง', en: 'Gold Tickets' },
  tickets_platinum: { th: 'ตั๋วแพลทินัม', en: 'Platinum Tickets' },

  // Winners feed
  winners_won: { th: 'ได้รับ', en: 'won' },
} as const;

export type TranslationKey = keyof typeof translations;

export function t(key: TranslationKey, lang: Lang): string {
  const entry = translations[key];
  return entry?.[lang] ?? String(key);
}
