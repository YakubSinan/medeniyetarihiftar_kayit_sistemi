export interface EmailData {
  name: string;
  email: string;
  ticketId: string;
  language?: string; // NEU: TypeScript meckert nicht mehr!
}

const BACKEND_URL = 'https://iftar-backend-lgm5.onrender.com/api/send-ticket';

export const sendTicketEmail = async (data: EmailData): Promise<void> => {
  const response = await fetch(BACKEND_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: data.name,
      email: data.email,
      ticketId: data.ticketId,
      language: data.language, 
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'E-Mail gönderilemedi.');
  }
};