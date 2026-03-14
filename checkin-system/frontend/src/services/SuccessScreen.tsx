import './SuccessScreen.css';

interface Props {
  name: string;
  email: string;
  lang: 'tr' | 'en';
}

function SuccessScreen({ name, email, lang }: Props) {
  const isTR = lang === 'tr';

  return (
    <div className="app-container">
      <div className="registration-card success-card">

        <img src="/metalogo.jpg" alt="Medeniyet ve Tarih" className="logo" />

        <div className="success-icon">📧</div>

        <h1 style={{ color: '#f6d989' }}>
          {isTR ? 'KAYIT BAŞARILI!' : 'REGISTRATION SUCCESSFUL!'}
        </h1>

        <p className="success-name">
          {isTR ? `Teşekkürler, ${name}!` : `Thank you, ${name}!`}
        </p>

        <div className="success-info-box">
          <p className="success-info-text">
            {isTR ? 'QR kodunuz aşağıdaki adrese gönderildi:' : 'Your QR code has been sent to:'}
          </p>
          <p className="success-email">
            {email}
          </p>
          <p className="success-spam-note">
            {isTR ? 'E-posta gelmezse spam klasörünü kontrol ediniz.' : 'If you did not receive it, please check your spam folder.'}
          </p>
        </div>

        <p className="success-reminder">
          {isTR ? 'Lütfen etkinlik günü bu e-postayı yanınızda bulundurunuz.' : 'Please have this email ready on the day of the event.'}
        </p>

        <button
          className="submit-btn"
          onClick={() => window.location.reload()}
          style={{ marginTop: '25px' }}
        >
          {isTR ? 'Yeni Kayıt' : 'New Registration'}
        </button>

      </div>
    </div>
  );
}

export default SuccessScreen;