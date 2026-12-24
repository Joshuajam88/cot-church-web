const PAYSTACK_PUBLIC_KEY = "pk_test_REPLACE_WITH_YOUR_PAYSTACK_PUBLIC_KEY";

const form = document.getElementById("giving-form");
const amountInput = document.getElementById("giving-amount");
const emailInput = document.getElementById("giving-email");
const submitButton = document.getElementById("giving-submit");
const paymentStatus = document.getElementById("payment-status");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  paymentStatus.textContent = "";

  if (PAYSTACK_PUBLIC_KEY.includes("REPLACE")) {
    paymentStatus.textContent = "Online giving is not configured yet. Please contact the church office.";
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

  submitButton.disabled = true;
  let paymentCompleted = false;

  try {
    const checkout = window.PaystackPop.setup({
      key: PAYSTACK_PUBLIC_KEY,
      email: emailInput.value.trim(),
      amount: amountInKobo,
      currency: "NGN",
      callback: (transaction) => {
        paymentCompleted = true;
        paymentStatus.textContent = `Payment submitted. Keep your reference: ${transaction.reference}. The church will confirm the transaction.`;
        submitButton.disabled = false;
      },
      onClose: () => {
        if (!paymentCompleted) {
          paymentStatus.textContent = "Checkout closed before payment was completed.";
        }
        submitButton.disabled = false;
      },
    });

    checkout.openIframe();
  } catch (error) {
    console.error("Could not open Paystack checkout:", error);
    paymentStatus.textContent = "Secure checkout could not be opened. Please try again later.";
    submitButton.disabled = false;
  }
});
