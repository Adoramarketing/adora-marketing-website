const RECIPIENT = 'hello@adoramktg.com';
const SENDER = 'hello@adoramktg.com';
const ALLOWED_ORIGINS = new Set([
  'https://adora-marketing-website.netlify.app',
  'https://adoramktg.com',
  'https://www.adoramktg.com'
]);
const CONSULTATION_TIMES = new Set([
  '9:00 AM', '10:00 AM', '11:00 AM', '1:00 PM',
  '2:00 PM', '3:00 PM', '4:00 PM'
]);

const response = (statusCode, payload) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  },
  body: JSON.stringify(payload)
});

const clean = (value, max = 2000) =>
  typeof value === 'string' ? value.trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').slice(0, max) : '';

const escapeHtml = (value) => clean(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

const validEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;

function validConsultationDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return false;
  // Monday, Wednesday, Thursday and Friday only. Sunday=0, Tuesday=2, Saturday=6.
  if ([0, 2, 6].includes(date.getUTCDay())) return false;
  const easternToday = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(new Date());
  return value >= easternToday;
}

function makeEmail(formType, data) {
  const isConsultation = formType === 'consultation';
  const fullName = `${data.firstName} ${data.lastName}`.trim();
  const rows = [
    ['Name', fullName],
    ['Company', data.company || 'Not provided'],
    ['Email', data.email],
    ['Phone', data.phone || 'Not provided'],
    ...(isConsultation ? [
      ['Topic', data.topic],
      ['Preferred date', data.date],
      ['Preferred time (Eastern)', data.time]
    ] : []),
    ['Message', data.message || 'Not provided']
  ];
  const textContent = [
    `New ${isConsultation ? 'consultation request' : 'website inquiry'}`,
    '',
    ...rows.map(([label, value]) => `${label}:\n${value}`),
    '',
    'This is an inquiry notification only. No meeting has been booked. Marketing emails are sent only when the visitor explicitly opts in.'
  ].join('\n\n');
  const htmlContent = `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#3d3029;line-height:1.6"><h2>New ${isConsultation ? 'consultation request' : 'website inquiry'}</h2><table cellpadding="7" cellspacing="0" style="border-collapse:collapse">${rows.map(([label, value]) => `<tr><th align="left" valign="top">${escapeHtml(label)}</th><td>${escapeHtml(value).replace(/\n/g, '<br>')}</td></tr>`).join('')}</table><p style="font-size:12px;color:#75675d">Inquiry notification only. No meeting has been booked. Marketing emails are sent only when the visitor explicitly opts in.</p></body></html>`;
  return { textContent, htmlContent, fullName };
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return response(405, { message: 'Method not allowed.' });

  const origin = event.headers?.origin || event.headers?.Origin;
  if (origin) {
    let allowed = ALLOWED_ORIGINS.has(origin);
    try {
      const hostname = new URL(origin).hostname;
      allowed = allowed || hostname.endsWith('--adora-marketing-website.netlify.app');
    } catch { /* Invalid Origin is rejected below. */ }
    if (!allowed) return response(403, { message: 'Request origin not allowed.' });
  }

  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) return response(503, { message: 'The form service is not configured yet. Please contact us by email.' });

  let payload;
  try {
    if (!event.body || event.body.length > 12000) return response(413, { message: 'Submission is too large.' });
    payload = JSON.parse(event.body);
  } catch {
    return response(400, { message: 'Please check the form and try again.' });
  }

  // Quietly accept honeypot submissions without forwarding them.
  if (clean(payload.companyWebsite, 200)) return response(200, { message: 'Thank you. Your request has been received.' });

  const formType = payload.formType === 'consultation' ? 'consultation' : payload.formType === 'contact' ? 'contact' : '';
  if (!formType) return response(400, { message: 'Invalid form type.' });

  const data = {
    firstName: clean(payload.firstName, 80),
    lastName: clean(payload.lastName, 80),
    company: clean(payload.company, 120),
    email: clean(payload.email, 254),
    phone: clean(payload.phone, 50),
    message: clean(payload.message, 3000),
    topic: clean(payload.topic, 120),
    date: clean(payload.date, 10),
    time: clean(payload.time, 20)
  };

  if (!data.firstName || !data.lastName || !validEmail(data.email) || !data.phone) {
    return response(400, { message: 'Please provide your first name, last name, phone number, and a valid email address.' });
  }
  if (formType === 'contact' && !data.message) return response(400, { message: 'Please add a message before submitting.' });
  if (formType === 'consultation') {
    if (!data.topic || !validConsultationDate(data.date) || !CONSULTATION_TIMES.has(data.time)) {
      return response(400, { message: 'Please choose a valid consultation topic, an eligible future weekday, and an available time.' });
    }
  }

  const email = makeEmail(formType, data);
  const subject = formType === 'consultation'
    ? `Website consultation request — ${email.fullName}`
    : `New website inquiry — ${email.fullName}`;

  try {
    // Create/update the Brevo contact. Add to the marketing list only when the
    // visitor actively checks the optional consent box. Never clear suppression flags.
    const contactAttributes = {
      FIRSTNAME: data.firstName,
      LASTNAME: data.lastName
    };
    // Brevo's SMS attribute expects international E.164 format. Do not guess
    // country codes or store an unvalidated phone number in that field.
    if (/^\+[1-9]\d{7,14}$/.test(data.phone)) contactAttributes.SMS = data.phone;

    const contactResponse = await fetch('https://api.brevo.com/v3/contacts', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'api-key': apiKey,
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        email: data.email,
        attributes: contactAttributes,
        ...(payload.marketingConsent === true ? { listIds: [3] } : {}),
        updateEnabled: true
      })
    });

    if (!contactResponse.ok) {
      // Do not log submitted personal information or expose Brevo/API details to visitors.
      console.error('Brevo contact create/update request failed with status:', contactResponse.status);
      return response(502, { message: 'We could not save your contact details just now. Please try again or email hello@adoramktg.com.' });
    }

    const brevoResponse = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'api-key': apiKey,
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        sender: { name: 'Adora Marketing', email: SENDER },
        to: [{ email: RECIPIENT, name: 'Adora Marketing' }],
        replyTo: { email: data.email, name: email.fullName },
        subject,
        textContent: email.textContent,
        htmlContent: email.htmlContent,
        tags: [formType === 'consultation' ? 'website-consultation' : 'website-inquiry']
      })
    });

    if (!brevoResponse.ok) {
      // The contact has already been saved. The visitor is told the full request
      // was not completed; retrying safely updates the same contact record.
      console.error('Brevo transactional email request failed with status:', brevoResponse.status);
      return response(502, { message: 'Your contact details were saved, but we could not send the notification just now. Please contact hello@adoramktg.com so we can follow up.' });
    }

    return response(200, {
      message: formType === 'consultation'
        ? 'Thank you. Your consultation request has been received. This is a request only; your meeting is not booked until our team confirms it.'
        : 'Thank you. Your message has been received. Our team will follow up.'
    });
  } catch (error) {
    console.error('Brevo request could not be completed:', error?.name || 'UnknownError');
    return response(502, { message: 'We could not send your request just now. Please try again or email hello@adoramktg.com.' });
  }
};
