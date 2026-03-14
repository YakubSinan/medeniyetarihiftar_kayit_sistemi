import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { name, email, ticketId } = req.body;

  if (!name || !email || !ticketId) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const RESEND_API_KEY = 're_LGRSnVpp_L8mnsC7B4bAD2WdjVU8ix6Xr';
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(ticketId)}`;

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Medeniyet ve Tarih <onboarding@resend.dev>',
        to: [email],
        subject: '🌙 İftar Kaydınız Onaylandı',
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
          </head>
          <body style="margin:0; padding:0; background-color:#0d0d1a;">
            <div style="
              font-family: Georgia, serif;
              text-align: center;
              background: #02061D;
              padding: 40px 30px;
              color: white;
              max-width: 500px;
              margin: 20px auto;
              border-radius: 16px;
              border: 1px solid rgba(212,175,55,0.3);
            ">
              <h1 style="color: #D4AF37; letter-spacing: 3px; font-size: 24px; margin-bottom: 5px;">
                🌙 İFTAR KAYDI
              </h1>
              <p style="color: rgba(255,255,255,0.4); font-size: 12px; margin-top: 0;">
                Medeniyet ve Tarih Topluluğu
              </p>
              <hr style="border: none; border-top: 1px solid rgba(212,175,55,0.2); margin: 20px 0;" />
              <p style="font-size: 18px; color: white; margin-bottom: 5px;">
                Merhaba <strong style="color: #D4AF37;">${name}</strong>,
              </p>
              <p style="color: rgba(255,255,255,0.7); font-size: 15px; line-height: 1.6;">
                İftar programımıza kaydınız başarıyla alınmıştır.<br/>
                Giriş QR kodunuz aşağıdadır:
              </p>
              <div style="background: white; padding: 20px; display: inline-block; border-radius: 12px; margin: 20px 0; box-shadow: 0 0 20px rgba(212,175,55,0.2);">
                <img src="${qrCodeUrl}" width="220" height="220" alt="QR Code" style="display:block;"/>
              </div>
              <p style="color: rgba(255,255,255,0.4); font-size: 12px; margin-top: 0;">
                Giriş Kodu: <span style="color: rgba(255,255,255,0.7); font-family: monospace;">${ticketId}</span>
              </p>
              <div style="background: rgba(212,175,55,0.08); border: 1px solid rgba(212,175,55,0.3); border-radius: 10px; padding: 15px; margin: 20px 0;">
                <p style="color: rgba(255,255,255,0.8); font-size: 14px; margin: 0; line-height: 1.6;">
                  📱 Lütfen etkinlik günü bu e-postayı yanınızda bulundurunuz.<br/>
                  Girişte QR kodunuzu göstermeniz yeterlidir.
                </p>
              </div>
              <hr style="border: none; border-top: 1px solid rgba(212,175,55,0.2); margin: 20px 0;" />
              <p style="color: rgba(255,255,255,0.3); font-size: 11px; margin: 0;">
                Bu e-posta otomatik olarak gönderilmiştir.<br/>
                Medeniyet ve Tarih Topluluğu
              </p>
            </div>
          </body>
          </html>
        `,
      }),
    });

    if (!response.ok) {
      throw new Error('Resend API failed');
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Email error:', error);
    return res.status(500).json({ error: 'Email gönderilemedi' });
  }
}