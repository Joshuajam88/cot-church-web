const PAYSTACK_PUBLIC_KEY = "pk_test_REPLACE_WITH_YOUR_PAYSTACK_PUBLIC_KEY";

const form = document.getElementById("giving-form");
const amountInput = document.getElementById("giving-amount");
const emailInput = document.getElementById("giving-email");
const submitButtons = form.querySelectorAll('button[type="submit"]');
const paymentStatus = document.getElementById("payment-status");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  paymentStatus.textContent = "";
  const category = event.submitter?.dataset.category;

  if (!category) {
    paymentStatus.textContent = "Choose a giving category to continue.";
    return;
  }

  if (PAYSTACK_PUBLIC_KEY.includes("REPLACE")) {
    paymentStatus.textContent = `Paystack is not configured yet. Please contact the church office to give toward ${category.toLowerCase()}.`;
    return;
  }

  const amountInKobo = Math.round(Number(amountInput.value) * 100);
  if (!Number.isSafeInteger(amountInKobo) || amountInKobo < 1) {
    paymentStatus.textContent = "Enter a valid amount in naira.";
    return;
  }

  if (!window.PaystackPop) {
    paymentStatus.textContent = "Secure checkout could not be loaded. Please try again later.";
    return;
  }

  submitButtons.forEach((button) => {
    button.disabled = true;
  });
  let paymentCompleted = false;

  try {
    const checkout = window.PaystackPop.setup({
      key: PAYSTACK_PUBLIC_KEY,
      email: emailInput.value.trim(),
      amount: amountInKobo,
      currency: "NGN",
      metadata: {
        custom_fields: [
          {
            display_name: "Giving category",
            variable_name: "giving_category",
            value: category,
          },
        ],
      },
      callback: (transaction) => {
        paymentCompleted = true;
        paymentStatus.textContent = `${category} payment submitted. Keep your reference: ${transaction.reference}. The church will confirm the transaction.`;
        submitButtons.forEach((button) => {
          button.disabled = false;
        });
      },
      onClose: () => {
        if (!paymentCompleted) {
          paymentStatus.textContent = `${category} checkout closed before payment was completed.`;
        }
        submitButtons.forEach((button) => {
          button.disabled = false;
        });
      },
    });

    checkout.openIframe();
  } catch (error) {
    console.error("Could not open Paystack checkout:", error);
    paymentStatus.textContent = "Secure checkout could not be opened. Please try again later.";
    submitButtons.forEach((button) => {
      button.disabled = false;
    });
  }
});
