<p align="center">
  <img src="checkin-system/frontend/public/metalogo.jpg" alt="Medeniyet ve Tarih Topluluğu" width="180"/>
</p>

<h1 align="center">Medeniyet ve Tarih Topluluğu <br>Event Registration & QR Check-in System</h1>

<p align="center">
  <a href="https://medeniyetarihiftar.vercel.app">Live Website</a> • 
  <a href="#-tech-stack">Tech Stack</a> • 
  <a href="#%EF%B8%8F-local-setup">Setup</a>
</p>

A high-performance, full-stack web application engineered for the **Medeniyet ve Tarih** community. This system provides a frictionless registration flow, automated background e-ticketing, and a custom-built, real-time QR scanning solution for live door check-ins.

##  Architectural Highlights & Features

* **Ticketing:** Optimized registration flow that executes VIP email dispatch with personal QR codes in the background. This eliminates UI blocking and reduces user wait time to milliseconds.
* **Browser-Native QR Scanner:** Integrated custom check-in portal using `html5-qrcode`. Allows event staff to scan tickets directly via mobile browsers and instantly mutate Firebase records (`checkedIn: true`).
* **Secure Database Flow:** Built on Firebase Firestore with strict security rules, duplicate email prevention (restricting access to specific university domains), and a hard-capped registration limit to prevent overbooking.
* **Real-Time Analytics Dashboard:** A protected route providing live data on total registrations, exact timestamp sorting, and current check-in statuses via Firestore listeners. Includes 1-click Excel exports.
* **UI/UX Optimized:** Fully responsive, mobile-first design tailored for both guests (seamless dual-language registration TR/EN) and staff (fast scanning) on the go.

##  Tech Stack & Infrastructure

**Frontend:**
* **Framework:** React + TypeScript for robust, type-safe UI components.
* **Build Tool:** Vite for a lightning-fast development experience.
* **Routing:** React Router v6 for seamless client-side navigation.

**Backend, Cloud & APIs:**
* **Database:** Firebase Firestore (NoSQL) for real-time user state management.
* **Server Logic:** Node.js & Express.js for handling secure backend integrations.
* **Email Service:** Resend API for dedicated, reliable transactional ticket delivery.

**Deployment:**
* **Hosting:** Vercel (Edge-network deployment ensuring global low-latency access) & Render.
* **Domain:** Custom domain routing via Namecheap.

##  Local Setup & Development

This is a monorepo setup containing both the React frontend and the Express backend.

### 1. Clone the Repository
```bash
git clone [https://github.com/YakubSinan/medeniyetarihiftar_kayit_sistemi.git](https://github.com/YakubSinan/medeniyetarihiftar_kayit_sistemi.git)
cd medeniyetarihiftar_kayit_sistemi
```
2. Backend Setup
```Bash
cd backend
npm install

```

Code-Snippet : Create a .env file in the backend directory:
```Bash
PORT=3001
FRONTEND_URL=http://localhost:5173
RESEND_API_KEY=your_resend_api_key_here
Start the backend server:
```
new terminal window and navigate to the frontend folder:
```Bash
 Frontend Setup
Open a new terminal window and navigate to the frontend folder:
cd frontend
npm install
Create your Firebase config inside frontend/src/firebase/config.ts using your own Firebase project credentials.
```

Start the frontend:

```Bash
npm run dev
The application will be available at http://localhost:5173.

Guest Portal: /

Admin Dashboard: /admin (Protected by secret password)

Door Scanner: /scanner (Requires camera permissions)
```
<p align="center">Developed for the Medeniyet ve Tarih Topluluğu.</p>
