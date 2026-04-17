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
  nav_inventory: { th: 'คลังของฉัน', en: 'Inventory' },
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
  builder_chat_desc: { th: 'พิมพ์อธิบายเว็บที่ต้องการ — ใช้ 100 แต้ม', en: 'Describe the site you want — costs 100 points' },
  builder_vision_title: { th: 'Visual AI Scanner', en: 'Visual AI Scanner' },
  builder_vision_desc: { th: 'อัปโหลดภาพหน้าจอ AI จะสร้างเลย์เอาต์ — ใช้ 150 แต้ม', en: 'Upload a screenshot, AI generates the layout — costs 150 points' },
  builder_prompt_placeholder: { th: 'เช่น: ทำหน้า Landing สำหรับร้านกาแฟ มีเมนู ราคา และฟอร์มจอง', en: 'e.g. Landing page for a coffee shop with menu, pricing and booking form' },
  builder_generate: { th: 'สร้างเว็บ', en: 'Generate' },
  builder_generating: { th: 'AI กำลังสร้าง...', en: 'AI is building...' },
  builder_save: { th: 'บันทึกในคลัง', en: 'Save to inventory' },
  builder_preview: { th: 'พรีวิว', en: 'Preview' },
  builder_code: { th: 'โค้ด', en: 'Code' },
  builder_upload_image: { th: 'อัปโหลดภาพหน้าจอ', en: 'Upload screenshot' },
  builder_drop_hint: { th: 'ลากวางหรือคลิกเพื่อเลือกภาพ (PNG/JPG)', en: 'Drag & drop or click to upload (PNG/JPG)' },
  builder_insufficient: { th: 'แต้มไม่พอ — กรุณาเติมเครดิต', en: 'Not enough points — please top up' },

  // Wheels
  wheels_title: { th: 'วงล้อนำโชค', en: 'Lucky Wheels' },
  wheels_sub: { th: 'หมุนวงล้อเพื่อรับแต้มและรางวัลพิเศษ', en: 'Spin the wheels to win points and exclusive rewards' },
  wheel_silver: { th: 'วงล้อเงิน · ฟรีรายวัน', en: 'Silver · Daily Free' },
  wheel_gold: { th: 'วงล้อทอง · การันตีรางวัล', en: 'Gold · Guaranteed Win' },
  wheel_platinum: { th: 'วงล้อแพลทินัม · VIP Jackpot', en: 'Platinum · VIP Jackpot' },
  wheel_spin: { th: 'หมุน!', en: 'SPIN!' },
  wheel_spinning: { th: 'กำลังหมุน...', en: 'Spinning...' },
  wheel_need_ticket: { th: 'ต้องใช้ตั๋ว 1 ใบ', en: 'Requires 1 ticket' },
  wheel_won: { th: 'คุณได้รับ', en: 'You won' },
  wheel_no_tickets: { th: 'ตั๋วไม่พอ', en: 'No tickets available' },
  wheel_silver_cooldown: { th: 'หมุนฟรีอีกครั้งในวันถัดไป', en: 'Free spin available again tomorrow' },

  // Inventory
  inventory_title: { th: 'คลังของฉัน', en: 'My Inventory' },
  inventory_sites: { th: 'เว็บไซต์ของฉัน', en: 'My Sites' },
  inventory_rewards: { th: 'รางวัลที่ได้รับ', en: 'My Rewards' },
  inventory_empty_sites: { th: 'ยังไม่มีเว็บไซต์ที่บันทึกไว้', en: 'No saved sites yet' },
  inventory_empty_rewards: { th: 'ยังไม่มีรางวัลในคลัง', en: 'No rewards yet' },

  // Topup
  topup_title: { th: 'เติมเครดิต', en: 'Top-up Credits' },
  topup_sub: { th: 'เลือกแพ็กเกจ และอัปโหลดสลิป — AI จะตรวจอัตโนมัติ', en: 'Choose a package and upload your slip — AI will pre-verify it' },
  topup_pkg149: { th: '149 บาท · 200 แต้ม', en: '฿149 · 200 Points' },
  topup_pkg399: { th: '399 บาท · 700 แต้ม + ตั๋วทอง 1 ใบ', en: '฿399 · 700 Points + 1 Gold Ticket' },
  topup_pkg990: { th: '990 บาท · 2,500 แต้ม + ตั๋วแพลทินัม 3 ใบ', en: '฿990 · 2,500 Points + 3 Platinum Tickets' },
  topup_promptpay: { th: 'PromptPay', en: 'PromptPay' },
  topup_account_name: { th: 'ชื่อบัญชี', en: 'Account name' },
  topup_account_number: { th: 'เลข PromptPay', en: 'PromptPay number' },
  topup_upload_slip: { th: 'อัปโหลดสลิปการโอน', en: 'Upload payment slip' },
  topup_verifying: { th: 'AI กำลังตรวจสลิป...', en: 'AI is checking the slip...' },
  topup_submit: { th: 'ส่งให้แอดมินอนุมัติ', en: 'Submit for admin approval' },
  topup_pending: { th: 'รออนุมัติ', en: 'Pending review' },
  topup_approved: { th: 'อนุมัติแล้ว', en: 'Approved' },
  topup_rejected: { th: 'ปฏิเสธ', en: 'Rejected' },
  topup_choose_first: { th: 'กรุณาเลือกแพ็กเกจก่อน', en: 'Please choose a package first' },
  topup_select_package: { th: 'เลือกแพ็กเกจ', en: 'Select package' },

  // Admin
  admin_title: { th: 'แดชบอร์ดแอดมิน', en: 'Admin Dashboard' },
  admin_topups: { th: 'คำขอเติมเครดิต', en: 'Top-up Requests' },
  admin_users: { th: 'ผู้ใช้', en: 'Users' },
  admin_sites: { th: 'เว็บไซต์ทั้งหมด', en: 'All Sites' },
  admin_approve: { th: 'อนุมัติ', en: 'Approve' },
  admin_reject: { th: 'ปฏิเสธ', en: 'Reject' },
  admin_only: { th: 'เฉพาะแอดมินเท่านั้น', en: 'Admins only' },

  // Guide
  guide_title: { th: 'คู่มือใช้งาน', en: 'How it works' },
  guide_step1_title: { th: '1. สร้างบัญชี', en: '1. Create an account' },
  guide_step1_body: { th: 'รับ 150 แต้มต้อนรับ และตั๋ววงล้อเงิน 1 ใบฟรี', en: 'Get 150 welcome points + 1 free Silver ticket' },
  guide_step2_title: { th: '2. สร้างเว็บด้วย AI', en: '2. Build with AI' },
  guide_step2_body: { th: 'เลือก Chat หรือ Visual Scanner — บันทึกผลงานในคลังของคุณ', en: 'Pick Chat or Visual Scanner — save creations in your inventory' },
  guide_step3_title: { th: '3. หมุนวงล้อ', en: '3. Spin the wheels' },
  guide_step3_body: { th: 'รับแต้ม ตั๋ว และรางวัลพิเศษทุกครั้งที่เล่น', en: 'Win points, tickets, and exclusive rewards on every spin' },
  guide_step4_title: { th: '4. เติมเครดิต', en: '4. Top up' },
  guide_step4_body: { th: 'จ่ายผ่าน PromptPay — AI ตรวจสลิปอัตโนมัติ', en: 'Pay via PromptPay — AI auto-verifies your slip' },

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
