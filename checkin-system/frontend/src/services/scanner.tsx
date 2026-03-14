import { useState, useEffect, useRef } from 'react';
import { db } from '../firebase/config'; 
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { Html5QrcodeScanner } from 'html5-qrcode';

type ScanStatus = 'success' | 'already' | 'notfound' | 'error';

interface ScanResult {
  status: ScanStatus;
  name?: string;
}

function Scanner() {
  const [result, setResult] = useState<ScanResult | null>(null);
  const [scanning, setScanning] = useState(true);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    // Eğer tarama modunda değilsek veya tarayıcı zaten varsa başlama
    if (!scanning || scannerRef.current) return;

    const scanner = new Html5QrcodeScanner(
      "qr-reader",
      { fps: 10, qrbox: 250 },
      false
    );
    
    scannerRef.current = scanner;

    scanner.render(async (ticketId: string) => {
      // Kod okunduğu an tarayıcıyı durdur
      try {
        await scanner.clear();
        scannerRef.current = null;
        setScanning(false);

        // Firebase işlemleri
        const docRef = doc(db, "users", ticketId.trim());
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
          setResult({ status: 'notfound' });
          return;
        }

        const data = docSnap.data();

        if (data.checkedIn) {
          setResult({ status: 'already', name: data.name });
          return;
        }

        // Giriş durumunu güncelle
        await updateDoc(docRef, { checkedIn: true });
        setResult({ status: 'success', name: data.name });

      } catch (err) {
        console.error("Tarama hatası:", err);
        setResult({ status: 'error' });
      }
    }, () => {
      // Tarama sırasında oluşan anlık hataları (kod bulunamadı vs.) konsola basma
    });

    // Sayfadan çıkıldığında kamerayı kapat
    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(e => console.error("Temizleme hatası:", e));
        scannerRef.current = null;
      }
    };
  }, [scanning]);

  const reset = () => {
    setResult(null);
    setScanning(true);
  };

  const message = {
    success: 'GİRİŞ BAŞARILI',
    already: 'ZATEN GİRİŞ YAPILMIŞ',
    notfound: 'BİLET BULUNAMADI',
    error: 'SİSTEM HATASI'
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#02061D',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      fontFamily: 'serif'
    }}>
      <h1 style={{ color: '#D4AF37', marginBottom: '10px', letterSpacing: '3px', textAlign: 'center' }}>
        GİRİŞ KONTROL
      </h1>
      
      <p style={{ color: 'rgba(255,255,255,0.4)', marginBottom: '30px', fontSize: '13px' }}>
        QR kodu kameraya gösteriniz
      </p>

      {scanning && (
        <div 
          id="qr-reader" 
          style={{ 
            width: '320px', 
            borderRadius: '12px', 
            overflow: 'hidden', 
            background: 'white',
            border: '2px solid #D4AF37' 
          }} 
        />
      )}

      {result && (
        <div style={{
          textAlign: 'center',
          padding: '40px',
          borderRadius: '16px',
          background: 'rgba(212, 175, 55, 0.05)',
          border: '1px solid rgba(212, 175, 55, 0.3)',
          maxWidth: '320px',
          width: '100%'
        }}>
          <h2 style={{ color: 'white', fontSize: '20px', marginBottom: '15px' }}>
            {message[result.status]}
          </h2>

          {result.name && (
            <p style={{ color: '#D4AF37', fontSize: '24px', fontWeight: 'bold', marginBottom: '15px' }}>
              {result.name}
            </p>
          )}

          <button onClick={reset} style={{
            marginTop: '15px',
            padding: '12px 30px',
            background: '#D4AF37',
            color: '#02061D',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'pointer',
            width: '100%'
          }}>
            Tekrar Tara
          </button>
        </div>
      )}
    </div>
  );
}

export default Scanner;