<div align="center">
  <h1>🚀 AI Website Builder V2</h1>
  <p><strong>Transform your ideas into full-stack Web Applications in seconds using AI.</strong></p>
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Supabase-181818?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/Gemini-8E75B2?style=for-the-badge&logo=googlebard&logoColor=white" alt="Gemini" />
</div>

<br />

## 🌟 Overview (ภาพรวม)
**AI Website Builder V2** is an advanced generative platform that doesn't just create static landing pages—it generates **interactive, fully functional applications**. By utilizing Google's Gemini 2.5 Flash and Mistral AI as a fallback, users can generate business websites, SaaS dashboards, and E-commerce stores complete with simulated backend operations.

## ✨ Key Features (ฟีเจอร์เด่น)
*   **🤖 AI Code Generation**: Generate production-ready HTML, CSS, and Vanilla JS in real-time based on your prompt.
*   **👁️ Vision Mode (Sketch-to-Code)**: Upload a wireframe or drawing, and the AI will build the UI. Features intelligent client-side image compression to ensure ultra-fast processing.
*   **🧠 Full-Stack Simulation (Mock DB)**: Turn on Database mode to automatically generate a simulated full-stack app featuring Authentication (Login/Register) and CRUD operations using `localStorage`.
*   **🎨 Theme & Color Picker**: Pre-select your brand's Primary Color and desired UI Theme (Modern, Luxury, Cyberpunk, Minimalist, Playful) before generating.
*   **💳 Automated Top-up System**: Built-in PromptPay QR Code generator with **AI Slip Verification**. Users upload transfer slips, and the AI automatically verifies the amount and updates their points.
*   **🔐 Authentication**: Secure user login, registration, and email-based password recovery powered by Supabase Auth.
*   **🛡️ Resilient Architecture**: Implements Exponential Backoff & Circuit Breakers to handle API rate limits gracefully without breaking the user experience.

## 🛠️ Tech Stack (เทคโนโลยีที่ใช้)
*   **Frontend**: React.js, Vite, TypeScript, Tailwind CSS, Shadcn/UI, Lucide Icons
*   **Backend (BaaS)**: Supabase (Auth, PostgreSQL Database, Storage)
*   **Serverless**: Supabase Edge Functions (Deno Deploy)
*   **AI Models**: Google Gemini 2.5 Flash (Core engine), Mistral AI (Fallback engine)

## 📦 Getting Started (วิธีติดตั้งและใช้งาน)

### Prerequisites
- Node.js (v18+)
- Supabase Project & CLI
- Google Gemini API Key

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/ai-wheel-builder.git
   cd ai-wheel-builder
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up Environment Variables:**
   Create a `.env` file in the root directory and add your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Deploy Edge Functions (For AI functionality):**
   ```bash
   npx supabase functions deploy build-site
   npx supabase functions deploy verify-slip
   ```
   *Make sure to set your AI API keys as secrets in your Supabase project.*

5. **Run the development server:**
   ```bash
   npm run dev
   ```

## 🔒 Security & Rate Limits
- The system includes anti-spam mechanics for password resets and email verifications.
- Includes API cooldowns to prevent quota exhaustion from aggressive generation requests.
- Duplicate transfer slip protection via Supabase Database Constraints.

---
<div align="center">
  <p>Built with ❤️ using AI</p>
</div>
