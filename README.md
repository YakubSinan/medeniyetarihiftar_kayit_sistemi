# Scalable Event Registration and QR Check-in System

A high-performance, full-stack web application engineered for the "Medeniyet ve Tarih" community event. This system provides a frictionless registration flow, automated background e-ticketing, and a custom-built, real-time QR scanning solution for live door check-ins.

## Architectural Highlights and Features

* **Async "Fire-and-Forget" Ticketing:** Optimized registration flow that executes email dispatch in the background. This eliminates UI blocking and reduces user wait time to milliseconds.
* **Browser-Native QR Scanner:** Integrated custom check-in portal using html5-qrcode. Allows event staff to scan tickets directly via mobile browsers and instantly mutate Firebase records (checkedIn: true).
* **Secure Data Flow:** Built on Firebase Firestore with strict security rules, duplicate email prevention, and a hard-capped registration limit to prevent overbooking.
* **Real-Time Analytics Dashboard:** A protected route providing live data on total registrations and current check-in statuses via Firestore listeners.
* **UI/UX Optimized:** Fully responsive, mobile-first design tailored for both guests (seamless registration) and staff (fast scanning) on the go.

## Tech Stack and Infrastructure

**Frontend:**
* Framework: React + TypeScript for robust, type-safe UI components.
* Build Tool: Vite for a lightning-fast development experience.
* Routing: React Router v6 for seamless client-side navigation.

**Backend, Cloud and APIs:**
* Database: Firebase Firestore (NoSQL) for real-time user state management.
* Email Service: Resend API for dedicated, reliable transactional ticket delivery.
* Server Logic: Render for handling secure backend integrations.

**Deployment:**
* Hosting: Vercel (Edge-network deployment ensuring global low-latency access).
* Domain and DNS: Namecheap for custom domain routing (medeniyetarihiftar.online).

## Local Setup and Development

### 1. Clone the Repository

Install Dependencies : 
npm install

Environment Configuration
Create a .env file in the root directory and add your specific API keys:

Code-Snippet
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_RESEND_API_KEY=your_resend_api_key

Start the Application : 
npm run dev

The application will be available at http://localhost:5173.

Guest Portal: /

Admin Dashboard: /admin (or your configured secure route)

Door Scanner: /scanner (Requires camera permissions)

## Links
https://dashboard.uptimerobot.com/monitors
https://resend.com
https://vercel.com
https://ap.www.namecheap.com
https://dashboard.render.com
https://console.firebase.google.com/project
https://medeniyetarihiftar.vercel.app/
https://medeniyetarihiftar.vercel.app/admin
https://medeniyetarihiftar.vercel.app/scanner


