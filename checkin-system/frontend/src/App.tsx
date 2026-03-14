import { useState } from 'react';
import { db } from './firebase/config';
import { collection, addDoc, query, where, getDocs, doc, updateDoc, getCountFromServer } from 'firebase/firestore';
import { sendTicketEmail } from './services/emailService';
import SuccessScreen from './services/SuccessScreen';
import './App.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import DashboardPage from './pages/DashboardPage';
import Scanner from './services/scanner';

function RegistrationForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [university, setUniversity] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('');
  const [source, setSource] = useState('');
  const [isSchoolMember, setIsSchoolMember] = useState(''); 
  const [isRegistered, setIsRegistered] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [lang, setLang] = useState<'tr' | 'en'>('tr');


const isEventClosed = true; // false acmak istiyorsan sayfayi

  if (isEventClosed) {
    const isTR = lang === 'tr';
    return (
      <div className="app-container">
        <div className="registration-card" style={{ textAlign: 'center', padding: '40px 20px' }}>
          <img src="/metalogo.jpg" alt="Medeniyet ve Tarih Topluluğu" className="logo" style={{ marginBottom: '20px' }} />

          {/* Dil Seçici (Sprachauswahl) */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', margin: '8px 0 20px 0', fontSize: '12px', letterSpacing: '2px' }}>
            <span onClick={() => setLang('tr')} style={{ cursor: 'pointer', color: isTR ? '#fdfdfd' : 'rgba(255,255,255,0.3)' }}>TR</span>
            <span style={{ color: 'rgba(255,255,255,0.2)' }}>|</span>
            <span onClick={() => setLang('en')} style={{ cursor: 'pointer', color: !isTR ? '#f3efe4' : 'rgba(255,255,255,0.3)' }}>EN</span>
          </div>

          <h2 style={{ color: '#d6be7d', letterSpacing: '2px', fontFamily: 'Georgia, serif', marginBottom: '15px' }}>
            {isTR ? 'İLGİNİZ İÇİN TEŞEKKÜR EDERİZ' : 'THANK YOU FOR YOUR INTEREST'}
          </h2>
          <div style={{ borderTop: '1px solid rgba(212,175,55,0.2)', margin: '20px 0' }}></div>
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '15px', lineHeight: '1.8' }}>
            {isTR ? (
              <>İftar programımızın kontenjanı dolmuş ve kayıtlar sona ermiştir.<br/><br/>Göstermiş olduğunuz yoğun ilgiye teşekkür ederiz.<br/>Gelecek etkinliklerimizde görüşmek dileğiyle!</>
            ) : (
              <>The quota for our iftar program is full and registrations are closed.<br/><br/>Thank you for your great interest.<br/>We hope to see you at our future events!</>
            )}
          </p>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px', marginTop: '30px' }}>
            Medeniyet ve Tarih Topluluğu
          </p>
        </div>
      </div>
    );
  }

  
  

  const handleCheckIn = async () => {
    if (!name || !email || !phone || !university || !department || !year || !source || !isSchoolMember) {
      alert("Lütfen tüm alanları doldurunuz.");
      return;
    }
    if (phone.length !== 11) {
      alert("Lütfen telefon numaranızı eksiksiz 11 haneli olacak şekilde giriniz (Örn: 05xxxxxxxxx).");
      return;
    }
    if (!phone.startsWith('05')) {
      alert("Lütfen telefon numaranızın başına '05' koyarak başlayınız (Örn: 05xxxxxxxxx).");
      return;
    }
    
    const sinifDegeri = year.trim().toLowerCase(); 
    const hazirlikMi = sinifDegeri === 'hazırlık' || sinifDegeri === 'hazirlik' || sinifDegeri === 'prep'; // 'prep' eklendi
    const mezunMu = sinifDegeri === 'mezun' || sinifDegeri === 'graduate'; // 'graduate' eklendi
    const gecerliRakamMi = /^[1-6]$/.test(sinifDegeri); // 1-6 kuralı eklendi
    if (!gecerliRakamMi && !hazirlikMi && !mezunMu) {
      alert("Lütfen 1-6 arası bir sayı giriniz veya 'hazırlık' / 'mezun' ('prep' / 'graduate') yazınız.");
      return;
    }

 const checkEmail = email.toLowerCase().trim();
    const emailPrefix = checkEmail.split('@')[0];

    
    if (emailPrefix.length < 3) {
      alert("Lütfen geçerli, daha uzun bir e-posta adresi giriniz.");
      return;
    }


    if (/(.)\1{3,}/.test(emailPrefix)) {
      alert("Lütfen geçerli bir e-posta giriniz.");
      return;
    }
    // edu.tr uzantılı mail engellemesi
    if (checkEmail.includes("edu.tr")) {
      alert("Lütfen okul mailiniz (edu.tr) yerine kişisel mailinizi (gmail,outlook,hotmail vb.) giriniz");
      return;
    }

    const allowedDomains = ['gmail.com', 'hotmail.com', 'outlook.com', 'icloud.com'];
    const isAllowedEmail = checkEmail.includes('@') && allowedDomains.some(domain => checkEmail.endsWith(domain));

    if (!isAllowedEmail) {
      alert("Lütfen onaylı bir kişisel e-posta kullanın (gmail, outlook, hotmail vb.).");
      return;
    }
    
    setIsLoading(true);
    try {
      const snapshot = await getCountFromServer(collection(db, "users"));
      if (snapshot.data().count >= 500) {
        alert("Üzgünüz, kayıt kontenjanı dolmuştur.");
        setIsLoading(false);
        return; 
      }

      const q = query(collection(db, "users"), where("email", "==", email));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        alert("Bu e-posta ile zaten kayıt yapılmış!");
        setIsLoading(false);
        return;
      }
      
      const docRef = await addDoc(collection(db, "users"), {
        name, email, phone, university, department, year, source, isSchoolMember,
        checkedIn: false,
        emailSent: false,
        timestamp: new Date()
      });

      // Anti-Spam Beklemesi + Retry Pattern + Await
      const randomDelay = Math.floor(Math.random() * (10000 - 4000 + 1)) + 4000;

      const sendWithRetry = async (retries = 3) => {
        // İlk başta Spam filtresini atlatmak için bekle
        await new Promise(res => setTimeout(res, randomDelay));

        for (let i = 0; i < retries; i++) {
          try {
            // language: lang eklendi, böylece İngilizce mail gider
            await sendTicketEmail({ name: name.trim(), email: checkEmail, ticketId: docRef.id, language: lang });
            await updateDoc(doc(db, "users", docRef.id), { emailSent: true });
            return;
          } catch (err) {
            console.log(`Mail denemesi ${i + 1} başarısız:`, err);
            if (i < retries - 1) {
              await new Promise(res => setTimeout(res, 5000));
            }
          }
        }
      };
      
      
      await sendWithRetry();
      

      setIsRegistered(true);
    } catch (error) {
      console.error("Error:", error);
      alert("Bir hata oluştu, lütfen tekrar deneyiniz.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isRegistered) {
    return <SuccessScreen name={name} email={email} lang={lang} />;
  }

  const isTR = lang === 'tr';

  return (
    <div className="app-container">
      <div className="registration-card">
        <img src="/metalogo.jpg" alt="Medeniyet ve Tarih Topluluğu" className="logo" />

        {/* Dil Seçici */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', margin: '8px 0 20px 0', fontSize: '12px', letterSpacing: '2px' }}>
          <span onClick={() => setLang('tr')} style={{ cursor: 'pointer', color: isTR ? '#fdfdfd' : 'rgba(255,255,255,0.3)' }}>TR</span>
          <span style={{ color: 'rgba(255,255,255,0.2)' }}>|</span>
          <span onClick={() => setLang('en')} style={{ cursor: 'pointer', color: !isTR ? '#f3efe4' : 'rgba(255,255,255,0.3)' }}>EN</span>
        </div>

        <h2 className="event-title">{isTR ? 'İFTAR KAYDI' : 'IFTAR REGISTRATION'}</h2>  

      {/* Etkinlik Bilgisi */}
<div style={{ textAlign: 'center', margin: '0 0 20px 0', padding: '15px',borderBottom: '1px solid rgba(212,175,55,0.2)' }}>
  {isTR ? (
    <div style={{ color: 'rgb(255, 255, 255)', fontSize: '13px', lineHeight: '1.9' }}>
      <p style={{ margin: 0 }}>🌙 Geleneksel İftar Daveti</p>
      <p style={{ margin: 0 }}>📅 13 Mart, Cuma</p>
      <p style={{ margin: 0 }}>🕖 Toplanma: 18.00 &nbsp;|&nbsp; 🕢 İftar: 19.15</p>
      <p style={{ margin: 0 }}>📌 BAU Güney Kampüs A Bahçe</p>
      <p style={{ margin: '8px 0 0 0', fontSize: '11px', color: 'rgba(255, 255, 255, 0.67)' }}>
        Etkinlik Bahçeşehir Üniversitesi öğrenci ve mezunlarına yöneliktir.<br/>
        Not: Etkinlik açık havada gerçekleşeceği için akşam saatlerinde serin olabilir; hava koşullarına uygun giyinmenizi tavsiye ederiz. 🧣🧥
      </p>
    </div>
  ) : (
    <div style={{ color: 'rgb(255, 255, 255)', fontSize: '13px', lineHeight: '1.9' }}>
      <p style={{ margin: 0 }}>🌙 Traditional Iftar Invitation</p>
      <p style={{ margin: 0 }}>📅 13 March, Friday</p>
      <p style={{ margin: 0 }}>🕖 Gathering: 18:00 &nbsp;|&nbsp; 🕢 Iftar: 19:15</p>
      <p style={{ margin: 0 }}>📌 BAU South Campus A Garden</p>
      <p style={{ margin: '8px 0 0 0', fontSize: '11px', color: 'rgba(255, 255, 255, 0.67)' }}>
        The event is for Bahçeşehir University students and graduates.<br/>
        Note: As the event will take place outdoors, it may be cool in the evening; we kindly recommend dressing appropriately for the weather. 🧣🧥
      </p>
    </div>
  )}
</div>

        <div className="form-group">
          <label>{isTR ? 'İsim Soyisim' : 'Full Name'}</label>
          <input type="text" placeholder={isTR ? 'Ad Soyad' : 'Name Surname'} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="form-group">
          <label>{isTR ? 'Mail Adresi' : 'Email Address'}</label>
          <input type="email" placeholder="mail@address.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="form-group">
          <label>{isTR ? 'Telefon Numarası' : 'Phone Number'}</label>
          <input type="tel" placeholder="05XX XXX XX XX" value={phone} maxLength={11}
            onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ''))} />
        </div>
        <div className="form-group">
          <label>{isTR ? 'Üniversite' : 'University'}</label>
          <input type="text" placeholder={isTR ? 'Üniversite/Kurum' : 'University/Organization'} value={university} onChange={(e) => setUniversity(e.target.value)} />
        </div>
        <div className="form-group">
          <label>{isTR ? 'Bölüm/Meslek' : 'Department/Profession'}</label>
          <input type="text" placeholder={isTR ? 'Bölüm/Meslek' : 'Department/Job'} value={department} onChange={(e) => setDepartment(e.target.value)} />
        </div>
        <div className="form-group">
          <label>{isTR ? 'Sınıf/Kurumdaki Yılı' : 'Year/Grade'}</label>
          <input type="text" placeholder={isTR ? '1-6 arası / hazırlık / mezun ' : '1-6 / prep / graduate'} value={year} maxLength={8} onChange={(e) => setYear(e.target.value)} />
        </div>
        <div className="form-group">
          <label>{isTR ? 'İftardan nasıl haberdar oldunuz?' : 'How did you hear about the Iftar?'}</label>
          <select value={source} onChange={(e) => setSource(e.target.value)}>
            <option value="" disabled>{isTR ? 'Seçiniz...' : 'Select...'}</option>
            <option value="Instagram">Instagram</option>
            <option value="Whatsapp">{isTR ? 'Whatsapp Grubu' : 'WhatsApp Group'}</option>
            <option value="Arkadaş">{isTR ? 'Arkadaştan' : 'From a Friend'}</option>
            <option value="okul">{isTR ? 'Üniversiteden' : 'From University'}</option>
            <option value="Diğer">{isTR ? 'Başka...' : 'Other...'}</option>
          </select>
        </div>
        <div className="form-group">
          <label>{isTR ? 'Bahçeşehir Üniversitesi öğrencisi ya da mensubu musunuz?' : 'Are you a student or member of Bahçeşehir University?'}</label>
          <select value={isSchoolMember} onChange={(e) => setIsSchoolMember(e.target.value)}>
            <option value="" disabled>{isTR ? 'Seçiniz...' : 'Select...'}</option>
            <option value="Evet">{isTR ? 'Evet' : 'Yes'}</option>
            <option value="Hayır">{isTR ? 'Hayır' : 'No'}</option>
          </select>
        </div>

        <button className="submit-btn" onClick={handleCheckIn} disabled={isLoading}>
          {isLoading ? (isTR ? 'Gönderiliyor...' : 'Sending...') : (isTR ? 'Kayıt Ol' : 'Register')}
        </button>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<RegistrationForm />} />
        <Route path="/admin" element={<DashboardPage />} />
        <Route path="/scanner" element={<Scanner />} />
      </Routes>
    </Router>
  );
}

export default App;
