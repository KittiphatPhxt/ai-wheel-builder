import { useLang } from "@/contexts/LanguageContext";
import { AppShell } from "@/components/layout/AppShell";
import { ShieldAlert } from "lucide-react";

const Terms = () => {
  const { lang } = useLang();
  const isTh = lang === "th";

  return (
    <AppShell>
      <article className="container max-w-3xl py-12 prose prose-invert prose-headings:font-display prose-headings:text-gradient prose-strong:text-foreground prose-p:text-muted-foreground prose-li:text-muted-foreground">
        <div className="flex items-center gap-3 mb-6 not-prose">
          <ShieldAlert className="h-8 w-8 text-warning" />
          <h1 className="font-display text-3xl font-bold text-gradient m-0">
            {isTh ? "ข้อกำหนดการใช้งาน" : "Terms of Service"}
          </h1>
        </div>

        <p>
          {isTh
            ? 'การใช้งานแพลตฟอร์ม AI Web-Builder & Gamification ("บริการ") ถือว่าคุณยอมรับข้อกำหนดทั้งหมดด้านล่างโดยเด็ดขาดและไม่มีเงื่อนไข ข้อกำหนดเหล่านี้มีผลผูกพันทางกฎหมาย หากคุณไม่ยอมรับ กรุณาหยุดใช้บริการทันที'
            : 'By using the AI Web-Builder & Gamification platform (the "Service"), you absolutely and unconditionally accept the terms below. These terms are legally binding. If you do not agree, stop using the Service immediately.'}
        </p>
        <br />
        <h2>
          {isTh
            ? "1. การใช้งานที่ต้องห้ามอย่างเด็ดขาด"
            : "1. Strictly Prohibited Uses"}
        </h2>
        <p>
          {isTh
            ? "ห้ามใช้บริการเพื่อกิจกรรมต่อไปนี้โดยเด็ดขาด การฝ่าฝืนจะส่งผลให้บัญชีถูกระงับถาวรทันทีโดยไม่มีการคืนเงิน:"
            : "You must NOT use the Service for any of the following. Violations result in IMMEDIATE permanent ban with NO refund:"}
        </p>
        <ul>
          <li>
            {isTh
              ? "กิจกรรมที่ผิดกฎหมายทุกประเภทตามกฎหมายไทยและสากล"
              : "Any illegal activity under Thai or international law"}
          </li>
          <li>
            {isTh
              ? "การพนัน คาสิโนออนไลน์ หวย หรือการเดิมพันทุกรูปแบบ"
              : "Gambling, online casinos, lottery, or any form of betting"}
          </li>
          <li>
            {isTh
              ? "การหลอกลวง (Phishing) ปลอมแปลงตัวตน หรือเว็บไซต์เลียนแบบสถาบันการเงิน"
              : "Phishing, impersonation, or imitation of financial institutions"}
          </li>
          <li>
            {isTh
              ? "เนื้อหาสำหรับผู้ใหญ่ ภาพลามกอนาจาร หรือการแสวงหาประโยชน์จากเด็ก"
              : "Adult content, pornography, or child exploitation material"}
          </li>
          <li>
            {isTh
              ? "มัลแวร์ ไวรัส สคริปต์ทำลายระบบ หรือการเจาะระบบ (Hacking)"
              : "Malware, viruses, destructive scripts, or hacking activities"}
          </li>
          <li>
            {isTh
              ? "การฟอกเงิน ค้ายาเสพติด ค้าอาวุธ หรือสินค้าผิดกฎหมาย"
              : "Money laundering, drug trafficking, weapons, or any illegal goods"}
          </li>
          <li>
            {isTh
              ? "การละเมิดลิขสิทธิ์ เครื่องหมายการค้า หรือทรัพย์สินทางปัญญาของผู้อื่น"
              : "Copyright, trademark, or intellectual property infringement"}
          </li>
          <li>
            {isTh
              ? "Hate speech การยุยงให้เกิดความเกลียดชัง หรือการคุกคามผู้อื่น"
              : "Hate speech, harassment, or incitement of violence"}
          </li>
          <li>
            {isTh
              ? "Spam, mass email, หรือการตลาดที่ไม่ได้รับความยินยอม"
              : "Spam, mass email, or unsolicited marketing"}
          </li>
        </ul>
        <br />
        <h2>
          {isTh
            ? "2. การระงับบัญชีและการห้ามคืนเงิน"
            : "2. Account Suspension & No-Refund Policy"}
        </h2>
        <p>
          {isTh
            ? "หากตรวจพบการฝ่าฝืนข้อ 1 ไม่ว่าโดยระบบอัตโนมัติ AI หรือการตรวจสอบโดยทีมงาน บริษัทขอสงวนสิทธิ์ระงับบัญชีถาวรทันทีโดยไม่ต้องแจ้งล่วงหน้า แต้ม ตั๋ว และเงินที่เติมเข้ามาทั้งหมดจะถูกริบโดยไม่มีการคืนเงินไม่ว่ากรณีใดๆ"
            : "If we detect a violation of Section 1 — whether by automated systems, AI, or staff review — we reserve the right to permanently terminate your account without notice. All points, tickets, and topped-up funds will be forfeited with NO refund under any circumstances."}
        </p>
        <br />
        <h2>{isTh ? "3. แต้มและตั๋ววงล้อ" : "3. Points & Wheel Tickets"}</h2>
        <p>
          {isTh
            ? "แต้มและตั๋วเป็นสิทธิประโยชน์ภายในระบบ ไม่ใช่เงินตรา ไม่สามารถถอนเป็นเงินสด ไม่สามารถโอนระหว่างบัญชี และไม่สามารถขอคืนเงินได้ทุกกรณี การหมุนวงล้อเป็นการเล่นเพื่อความสนุกและรับสิทธิประโยชน์ภายในระบบเท่านั้น ไม่ใช่การพนัน"
            : "Points and tickets are in-platform privileges, not currency. They cannot be cashed out, transferred between accounts, or refunded. Wheel spins are entertainment that grants in-platform benefits only — not gambling."}
        </p>
        <br />
        <h2>{isTh ? "4. AI-generated Content" : "4. AI-Generated Content"}</h2>
        <p>
          {isTh
            ? "เว็บไซต์ที่สร้างโดย AI เป็นความรับผิดชอบของผู้ใช้แต่เพียงผู้เดียว บริษัทไม่รับผิดชอบต่อความถูกต้อง ความเหมาะสม หรือผลกระทบจากการเผยแพร่เนื้อหาดังกล่าว"
            : "Sites generated by AI are the sole responsibility of the user. The company is not liable for accuracy, appropriateness, or consequences of publishing such content."}
        </p>
        <br />
        <h2>{isTh ? "5. การเปลี่ยนแปลงข้อกำหนด" : "5. Changes to Terms"}</h2>
        <p>
          {isTh
            ? "บริษัทสงวนสิทธิ์ในการแก้ไขข้อกำหนดได้ตลอดเวลา การใช้งานต่อหลังการเปลี่ยนแปลงถือว่ายอมรับข้อกำหนดใหม่"
            : "We reserve the right to modify these terms at any time. Continued use after changes constitutes acceptance."}
        </p>
        <br />
        <p className="text-xs">
          {isTh ? "ปรับปรุงล่าสุด: เมษายน 2025" : "Last updated: April 2025"}
        </p>
      </article>
    </AppShell>
  );
};

export default Terms;
