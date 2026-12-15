(() => {
  const endpoint = '/.netlify/functions/form-notification';

  const easternToday = () => {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date());
    const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
    return `${values.year}-${values.month}-${values.day}`;
  };

  const sendForm = async (form, formType, feedback, button) => {
    feedback.textContent = '';
    if (!form.reportValidity()) return;

    const values = Object.fromEntries(new FormData(form).entries());
    const payload = {
      formType,
      firstName: values.firstName || values['first-name'] || '',
      lastName: values.lastName || values['last-name'] || '',
      company: values.company || '',
      email: values.email || '',
      phone: values.phone || '',
      preferredContact: values.preferredContact || '',
      marketingConsent: values.marketingConsent === 'yes',
      message: values.message || '',
      topic: values.topic || '',
      date: values.date || '',
      time: values.time || '',
      companyWebsite: values.companyWebsite || ''
    };

    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    const originalHtml = button.innerHTML;
    button.textContent = 'Sending…';

    try {
      const result = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const body = await result.json().catch(() => ({}));
      if (!result.ok) throw new Error(body.message || 'We could not send your request. Please try again.');
      feedback.textContent = body.message || 'Thank you. Your request has been received.';
      form.reset();
      const dateField = form.querySelector('input[type="date"]');
      if (dateField) dateField.min = easternToday();
    } catch (error) {
      feedback.textContent = error.message || 'We could not send your request. Please try again or email hello@adoramktg.com.';
    } finally {
      button.disabled = false;
      button.removeAttribute('aria-busy');
      button.innerHTML = originalHtml;
    }
  };

  const contactForm = document.querySelector('.inquiry-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const feedback = contactForm.querySelector('[data-form-feedback]');
      const button = contactForm.querySelector('button[type="submit"]');
      if (feedback && button) sendForm(contactForm, 'contact', feedback, button);
    });
  }

  const consultationForm = document.querySelector('#consultation-form');
  if (consultationForm) {
    const dateField = consultationForm.querySelector('#consultation-date');
    const feedback = consultationForm.querySelector('[data-form-feedback]');
    const button = consultationForm.querySelector('button[type="submit"]');
    if (dateField) {
      dateField.min = easternToday();
      const validDay = (value) => {
        if (!value) return false;
        const day = new Date(`${value}T12:00:00Z`).getUTCDay();
        return ![0, 2, 6].includes(day) && value >= easternToday();
      };
      dateField.addEventListener('change', () => {
        if (dateField.value && !validDay(dateField.value)) {
          dateField.setCustomValidity('Please choose today or a future Monday or Wednesday through Friday.');
          dateField.reportValidity();
        } else {
          dateField.setCustomValidity('');
        }
      });
      consultationForm.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!validDay(dateField.value)) {
          dateField.setCustomValidity('Please choose today or a future Monday or Wednesday through Friday.');
          dateField.reportValidity();
          return;
        }
        dateField.setCustomValidity('');
        if (feedback && button) sendForm(consultationForm, 'consultation', feedback, button);
      });
    }
  }
})();
