
(() => {
  const endpoint = '/.netlify/functions/form-notification';

  const sendForm = async (form, formType, feedback, button, onSuccess) => {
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
      if (!result.ok) {
        throw new Error(body.message || 'We could not send your request. Please try again.');
      }

      if (typeof onSuccess === 'function') {
        onSuccess(values, body);
      } else {
        feedback.textContent = body.message || 'Thank you. Your request has been received.';
        form.reset();
      }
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

      if (feedback && button) {
        sendForm(contactForm, 'contact', feedback, button);
      }
    });
  }

  const consultationForm = document.querySelector('#consultation-form');

  if (consultationForm) {
    const feedback = consultationForm.querySelector('[data-form-feedback]');
    const button = consultationForm.querySelector('button[type="submit"]');

    const redirectToCalendly = (values) => {
      const bookingUrl = new URL('https://calendly.com/hello-adoramktg/30min');
      const fullName = [values.firstName, values.lastName]
        .filter(Boolean)
        .join(' ')
        .trim();

      if (fullName) bookingUrl.searchParams.set('name', fullName);
      if (values.email) bookingUrl.searchParams.set('email', values.email);

      window.location.assign(bookingUrl.toString());
    };

    consultationForm.addEventListener('submit', (event) => {
      event.preventDefault();

      if (feedback && button) {
        sendForm(
          consultationForm,
          'consultation',
          feedback,
          button,
          redirectToCalendly
        );
      }
    });
  }
})();

