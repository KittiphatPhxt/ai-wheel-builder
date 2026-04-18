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
  footer_copy: { th: '© 2025 AI Web-Builder. สงวนลิขสิทธิ์.', en: '© 2025 AI Web-Builder. All rights reserved.' },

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
