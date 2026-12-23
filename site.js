const menuToggle = document.querySelector('.menu-toggle');
const navMenu = document.querySelector('#primary-menu');

if (menuToggle && navMenu) {
  menuToggle.addEventListener('click', () => {
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!expanded));
    menuToggle.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
    navMenu.classList.toggle('is-open', !expanded);
  });
}

document.querySelectorAll('[data-year]').forEach((element) => {
  element.textContent = new Date().getFullYear();
});

const givingForm = document.querySelector('#giving-form');
if (givingForm) {
  const status = document.querySelector('#giving-status');
  const publicKey = 'pk_test_replace_with_your_paystack_public_key';

  givingForm.addEventListener('submit', (event) => {
    event.preventDefault();
    status.classList.remove('error');

    if (!givingForm.reportValidity()) return;

    if (publicKey.includes('replace_with')) {
      status.textContent = 'Online giving is not configured yet. Please contact the church to give, or add your Paystack public key to site.js.';
      status.classList.add('error');
      return;
    }

    if (!window.PaystackPop) {
      status.textContent = 'Paystack checkout could not load. Check your internet connection and try again.';
      status.classList.add('error');
      return;
    }

    const name = givingForm.elements.name.value.trim();
    const email = givingForm.elements.email.value.trim();
    const offeringType = givingForm.elements.type.value;
    const amount = Number(givingForm.elements.amount.value);

    const checkout = window.PaystackPop.setup({
      key: publicKey,
      email,
      amount: Math.round(amount * 100),
      currency: 'NGN',
      metadata: {
        custom_fields: [
          { display_name: 'Name', variable_name: 'name', value: name },
          { display_name: 'Offering type', variable_name: 'offering_type', value: offeringType }
        ]
      },
      callback: (response) => {
        status.textContent = `Checkout completed. Please keep your reference: ${response.reference}. The church should verify the payment in Paystack.`;
      },
      onClose: () => {
        status.textContent = 'Checkout closed. No payment confirmation was received.';
      }
    });

    checkout.openIframe();
  });
}

const feedbackForm = document.querySelector('#feedback-form');
if (feedbackForm) {
  feedbackForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(feedbackForm);
    const subject = `[C.O.T. website] ${formData.get('topic')}`;
    const body = [
      `Name: ${formData.get('name')}`,
      `Email: ${formData.get('email')}`,
      '',
      String(formData.get('message'))
    ].join('\n');
    const mailto = `mailto:info@cityoftestimonies.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    document.querySelector('#feedback-status').textContent = 'Your email app should open with your message ready to send.';
    window.location.href = mailto;
  });
}
