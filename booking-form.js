(() => {
  "use strict";

  const form = document.querySelector(".enquiry-form");
  if (!form) return;

  const checkIn = form.querySelector("#enquiry-arrival");
  const checkOut = form.querySelector("#enquiry-departure");
  const phone = form.querySelector("#enquiry-phone");
  const status = form.querySelector("[data-enquiry-status]");

  // Use a local calendar date (not UTC) to avoid timezone date shifts.
  const today = new Date();
  const localToday = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");
  checkIn.min = localToday;
  checkOut.min = localToday;

  checkIn.addEventListener("change", () => {
    const arrival = checkIn.value;
    checkOut.disabled = !arrival;
    if (!arrival) {
      checkOut.value = "";
      checkOut.min = localToday;
      return;
    }
    const nextDay = new Date(arrival + "T12:00:00");
    nextDay.setDate(nextDay.getDate() + 1);
    const minDeparture = [
      nextDay.getFullYear(),
      String(nextDay.getMonth() + 1).padStart(2, "0"),
      String(nextDay.getDate()).padStart(2, "0")
    ].join("-");
    checkOut.min = minDeparture;
    if (checkOut.value && checkOut.value < minDeparture) checkOut.value = "";
  });

  // Telephone fields accept international punctuation, but not alphabetic characters.
  phone.addEventListener("input", () => {
    phone.value = phone.value.replace(/[^0-9+().\\s-]/g, "").slice(0, 20);
  });

  // FormSubmit now receives a normal browser POST. This avoids cross-origin
  // fetch/CORS failures and lets its own endpoint handle the response.
  form.addEventListener("submit", (event) => {
    if (checkIn.value && checkOut.value && checkOut.value <= checkIn.value) {
      event.preventDefault();
      status.textContent = "Please choose a check-out date after your check-in date.";
      status.classList.add("is-error");
      checkOut.focus();
      return;
    }
    if (!form.reportValidity()) {
      event.preventDefault();
      return;
    }
    const button = form.querySelector(".enquiry-submit");
    if (button) {
      button.disabled = true;
      button.textContent = "Sending enquiry…";
    }
    status.textContent = "Sending your enquiry securely. Please wait…";
    status.classList.remove("is-error", "is-success");
  });

  // FormSubmit redirects back here after a successful submission.
  const params = new URLSearchParams(window.location.search);
  if (params.get("enquiry") === "sent") {
    status.textContent = "Thanks! Your enquiry has been submitted. We'll be in touch as soon as we can.";
    status.classList.add("is-success");
    form.reset();
    checkIn.min = localToday;
    checkOut.min = localToday;
    checkOut.disabled = true;
    history.replaceState({}, document.title, window.location.pathname + "#contact-form");
  }
})();
