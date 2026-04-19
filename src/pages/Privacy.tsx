import { useLang } from "@/contexts/LanguageContext";
import { AppShell } from "@/components/layout/AppShell";
import { Lock } from "lucide-react";

const Privacy = () => {
  const { lang } = useLang();
  const isTh = lang === "th";

  return (
    <AppShell>
      <article className="container max-w-3xl py-12 prose prose-invert prose-headings:font-display prose-headings:text-gradient prose-strong:text-foreground prose-p:text-muted-foreground prose-li:text-muted-foreground">
        <div className="flex items-center gap-3 mb-6 not-prose">
          <Lock className="h-8 w-8 text-secondary" />
          <h1 className="font-display text-3xl font-bold text-gradient m-0">
            {isTh ? "นโยบายความเป็นส่วนตัว" : "Privacy Policy"}
          </h1>
        </div>

        <p>
          {isTh
            ? "เราให้ความสำคัญสูงสุดกับความเป็นส่วนตัวและความปลอดภัยของข้อมูลของคุณ นโยบายนี้อธิบายว่าเราเก็บอะไร เพื่ออะไร และคุณมีสิทธิ์อะไรบ้าง"
            : "We treat your privacy and data security as a top priority. This policy explains what we collect, why, and what rights you have."}
        </p>
        <br />
        <h2>{isTh ? "1. ข้อมูลที่เราเก็บ" : "1. Information We Collect"}</h2>
        <ul>
          <li>
            {isTh
              ? "อีเมลและชื่อที่แสดง (จำเป็นสำหรับการเข้าสู่ระบบ)"
              : "Email and display name (required for login)"}
          </li>
          <li>
            {isTh
              ? "แต้ม ตั๋ว และประวัติการหมุนวงล้อ"
              : "Points, tickets, and wheel-spin history"}
          </li>
          <li>
            {isTh
              ? "เว็บไซต์ที่คุณสร้างและบันทึก"
              : "Sites you create and save"}
          </li>
          <li>
            {isTh
              ? "สลิปการโอนเงินที่อัปโหลด (เก็บแบบเข้ารหัส เข้าถึงได้เฉพาะเจ้าของและแอดมิน)"
              : "Uploaded payment slips (encrypted, accessible only to owner and admins)"}
          </li>
        </ul>
        <br />
        <h2>
          {isTh
            ? "2. การใช้ AI วิเคราะห์ข้อมูล"
            : "2. AI Analysis of Your Data"}
        </h2>
        <p>
          {isTh
            ? "รูปภาพที่อัปโหลด (ทั้ง Visual Scanner และสลิป) จะถูกส่งไปยัง Lovable AI Gateway เพื่อวิเคราะห์เท่านั้น ข้อมูลจะไม่ถูกใช้ฝึกโมเดล AI"
            : "Uploaded images (both Visual Scanner and slips) are sent to the Lovable AI Gateway for analysis only. Data is not used to train AI models."}
        </p>
        <br />
        <h2>{isTh ? "3. ความปลอดภัย" : "3. Security"}</h2>
        <p>
          {isTh
            ? "ข้อมูลทั้งหมดเข้ารหัสระหว่างการส่ง (TLS) และเก็บในฐานข้อมูลที่มี Row-Level Security (RLS) ผู้ใช้แต่ละคนเข้าถึงได้เฉพาะข้อมูลของตนเองเท่านั้น"
            : "All data is encrypted in transit (TLS) and stored in a database with Row-Level Security (RLS). Each user can only access their own data."}
        </p>
        <br />
        <h2>{isTh ? "4. สิทธิ์ของคุณ" : "4. Your Rights"}</h2>
        <p>
          {isTh
            ? "คุณสามารถขอลบบัญชีและข้อมูลทั้งหมดได้ทุกเมื่อ โดยติดต่อ support@aiwebbuilder.app"
            : "You may request account and full data deletion at any time by contacting support@aiwebbuilder.app."}
        </p>
        <br />
        <h2>{isTh ? "5. คุกกี้" : "5. Cookies"}</h2>
        <p>
          {isTh
            ? "เราใช้ localStorage สำหรับเก็บภาษาและสถานะการเข้าสู่ระบบเท่านั้น ไม่มีการใช้คุกกี้เพื่อโฆษณา"
            : "We use localStorage to store language preference and session only. No advertising cookies."}
        </p>
        <br />
        <p className="text-xs">
          {isTh
            ? "ติดต่อ: kitttiphat.pnk@gmail.com"
            : "Contact: kitttiphat.pnk@gmail.com"}
        </p>
      </article>
    </AppShell>
  );
};

export default Privacy;
