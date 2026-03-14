import React, { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config';
import * as XLSX from 'xlsx';

interface Guest {
  id: string;
  name: string;
  email: string;
  phone?: string;
  university?: string;
  department?: string;
  year?: string;
  source?: string;
  isSchoolMember?: string;
  checkedIn: boolean;
  checkInTime?: any;
  timestamp?: any;
}

const DashboardPage: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(false);
  const [isHovered, setIsHovered] = useState(false); 
  const SECRET_PASSWORD = "senin_sifre"; // Şifrenizi buraya yazın

  const [searchTerm, setSearchTerm] = useState('');
  const [filterSchoolMember, setFilterSchoolMember] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  const handleLogin = () => {
    if (password === SECRET_PASSWORD) {
      setIsAuthenticated(true);
    } else {
      alert("Yanlış şifre! Lütfen tekrar deneyin.");
    }
  };

  useEffect(() => {
    if (!isAuthenticated) return;

    setLoading(true);
    const unsubscribe = onSnapshot(
      collection(db, 'users'),
      (snapshot) => {
        const guestsList: Guest[] = [];
        snapshot.forEach((doc) => {
          guestsList.push({ id: doc.id, ...doc.data() } as Guest);
        });
        setGuests(guestsList);
        setLoading(false);
      },
      (error) => {
        console.error("Hata:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [isAuthenticated]);

// Filtreleme ve sıralama işlemleri
  const filteredGuests = guests.filter(guest => {
    const matchesSearch = guest.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          guest.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSchoolMember = filterSchoolMember === 'All' || guest.isSchoolMember === filterSchoolMember;
    const matchesStatus = filterStatus === 'All' || (filterStatus === 'CheckedIn' ? guest.checkedIn : !guest.checkedIn);

    return matchesSearch && matchesSchoolMember && matchesStatus;
  });

 
  const sortedGuests = [...filteredGuests].sort((a, b) => {
    const getMs = (t: any) => {
      if (!t) return 0;
      if (t.seconds) return t.seconds * 1000;
      if (typeof t.toMillis === 'function') return t.toMillis();
      const parsed = new Date(t).getTime();
      return isNaN(parsed) ? 0 : parsed;
    };
    return getMs(b.timestamp) - getMs(a.timestamp); 
  });

  // Tarih formatlama fonksiyonu
  const formatTime = (timestamp: any) => {
    if (!timestamp) return "Eski Kayıt";
    if (timestamp.seconds) {
      return new Date(timestamp.seconds * 1000).toLocaleString('tr-TR', {
        day: '2-digit', month: '2-digit', hour: '2-digit', minute:'2-digit'
      });
    }
    return "Tarih okunamadı";
  };

  const downloadExcel = () => {
  
    const excelData = sortedGuests.map((guest, index) => ({
      "Sıra": index + 1,
      "Kayıt Tarihi": formatTime(guest.timestamp),
      "İsim Soyisim": guest.name || "-",
      "Mail": guest.email || "-",
      "Telefon": guest.phone || "-",
      "Üniversite": guest.university || "-",
      "Bölüm/Meslek": guest.department || "-",
      "Sınıf/iş deneyimi": guest.year || "-",
      "Okul Mensubu": guest.isSchoolMember || "-",
      "Nasıl Haberdar Oldu?": guest.source || "-",
      "Giriş Durumu": guest.checkedIn ? "Geldi" : "Bekleniyor"
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Katılımcılar");
    XLSX.writeFile(workbook, "Iftar_Listesi.xlsx");
  };

  if (!isAuthenticated) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', backgroundColor: '#2e3768', color: '#ffffff' }}>
        <h2 style={{ fontFamily: 'Playfair Display, serif', letterSpacing: '2px' }}>Yönetici Girişi</h2>
        <input type="password" placeholder="Şifreyi giriniz..." value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleLogin()} style={{ padding: '12px', width: '250px', marginBottom: '15px', borderRadius: '5px', border: '1px solid rgba(241, 233, 210, 0.5)', backgroundColor: 'rgba(255,255,255,0.05)', color: '#fff', outline: 'none' }} />
        <button onClick={handleLogin} onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)} style={{ padding: "12px 25px", backgroundColor: isHovered ? "#469a43" : "#328e38", color: "#02061D", border: "none", borderRadius: "5px", cursor: "pointer", transition: "background-color 0.2s ease" }}>Giriş Yap</button>
      </div>
    );
  }

  if (loading) return <div style={{ color: '#ffffff', textAlign: 'center', marginTop: '50px', backgroundColor: '#02061D', height: '100vh' }}>Veriler yükleniyor...</div>;

  return (
    <div style={{ padding: '40px', color: 'white', minHeight: '100vh', backgroundColor: '#2e3768' }}>
      <h1 style={{ color: '#ffffff', borderBottom: '1px solid rgba(212,175,55,0.3)', paddingBottom: '15px', fontFamily: 'Playfair Display, serif' }}>
        Yönetici Paneli
      </h1>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '30px 0' }}>
        <p style={{ fontSize: '18px' }}>
          Toplam Kayıtlı: <strong style={{ fontSize: '22px' }}>{guests.length}</strong> | Filtrelenen: <strong style={{ fontSize: '22px', color: '#9e9e9e' }}>{sortedGuests.length}</strong>
        </p>

        <button onClick={downloadExcel} style={{ backgroundColor: '#0d3820', color: 'white', padding: '12px 20px', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
          Excel İndir
        </button>
      </div>

      <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <input 
          type="text" 
          placeholder="İsim veya mail ara..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ padding: '10px', borderRadius: '5px', border: 'none', outline: 'none', flex: '1', minWidth: '200px' }}
        />
        
        <select 
          value={filterSchoolMember} 
          onChange={(e) => setFilterSchoolMember(e.target.value)}
          style={{ padding: '10px', borderRadius: '5px', border: 'none', outline: 'none', cursor: 'pointer' }}
        >
          <option value="All">Okul Mensubu: Tümü</option>
          <option value="Evet">Evet (Okul Mensubu)</option>
          <option value="Hayır">Hayır (Dışarıdan)</option>
        </select>

        <select 
          value={filterStatus} 
          onChange={(e) => setFilterStatus(e.target.value)}
          style={{ padding: '10px', borderRadius: '5px', border: 'none', outline: 'none', cursor: 'pointer' }}
        >
          <option value="All">Durum: Tümü</option>
          <option value="CheckedIn">Giriş Yapanlar</option>
          <option value="Waiting">Bekleyenler</option>
        </select>
      </div>

      <div style={{ overflowX: 'auto', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '10px', padding: '20px', border: '1px solid rgba(212,175,55,0.1)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', whiteSpace: 'nowrap' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid rgba(212,175,55,0.2)', color: '#999999' }}>
              <th style={{ padding: '15px 12px' }}>Kayıt Tarihi</th>
              <th style={{ padding: '15px 12px' }}>İsim Soyisim</th>
              <th style={{ padding: '15px 12px' }}>Mail</th>
              <th style={{ padding: '15px 12px' }}>Telefon</th>
              <th style={{ padding: '15px 12px' }}>Üniversite</th>
              <th style={{ padding: '15px 12px' }}>Bölüm</th>
              <th style={{ padding: '15px 12px' }}>Sınıf</th>
              <th style={{ padding: '15px 12px' }}>Okul Mensubu</th> 
              <th style={{ padding: '15px 12px' }}>Kaynak</th>
              <th style={{ padding: '15px 12px' }}>Durum</th>
            </tr>
          </thead>

          <tbody>
            {/* Burada artık sortedGuests kullanıyoruz! */}
            {sortedGuests.map((guest) => (
              <tr key={guest.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', backgroundColor: guest.checkedIn ? 'rgba(212,175,55,0.08)' : 'transparent', transition: 'background-color 0.3s ease' }}>
                <td style={{ padding: '15px 12px', color: '#b8b8b8', fontSize: '13px' }}>{formatTime(guest.timestamp)}</td>
                <td style={{ padding: '15px 12px' }}>{guest.name}</td>
                <td style={{ padding: '15px 12px', color: 'rgba(255,255,255,0.7)' }}>{guest.email}</td>
                <td style={{ padding: '15px 12px', color: 'rgba(255,255,255,0.7)' }}>{guest.phone || '-'}</td>
                <td style={{ padding: '15px 12px' }}>{guest.university || '-'}</td>
                <td style={{ padding: '15px 12px' }}>{guest.department || '-'}</td>
                <td style={{ padding: '15px 12px' }}>{guest.year || '-'}</td>
                <td style={{ padding: '15px 12px' }}>{guest.isSchoolMember || '-'}</td> 
                <td style={{ padding: '15px 12px', color: 'rgba(255,255,255,0.7)' }}>{guest.source || '-'}</td>
                <td style={{ padding: '15px 12px', fontWeight: guest.checkedIn ? 'bold' : 'normal', color: guest.checkedIn ? '#d4af37' : 'rgba(255,255,255,0.4)' }}>
                  {guest.checkedIn ? 'GİRİŞ YAPTI' : 'bekleniyor'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {sortedGuests.length === 0 && (
          <div style={{ textAlign: 'center', padding: '20px', color: 'rgba(255,255,255,0.5)' }}>
            Bu filtrelere uygun misafir bulunamadı.
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;