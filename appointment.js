/**
 * Anamika Ladies Parlour – Appointment Form Validation & WhatsApp Integration
 */

// =========================================================================
// CONFIGURATION: Replace with your parlour's WhatsApp number (with country code, no '+')
// Example for India: "919876543210"
// =========================================================================
const PARLOUR_WHATSAPP_NUMBER = "918174069441";

document.addEventListener("DOMContentLoaded", () => {
  // Set current year in footer
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Mobile Menu Toggle for Appointment Page
  const hamburger = document.getElementById("hamburger");
  const navMenu = document.getElementById("nav-menu");
  if (hamburger && navMenu) {
    hamburger.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("open");
      hamburger.classList.toggle("active");
      hamburger.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // Form Elements
  const form = document.getElementById("appointmentForm");
  const fullNameInput = document.getElementById("fullName");
  const mobileInput = document.getElementById("mobileNumber");
  const serviceSelect = document.getElementById("serviceSelect");
  const dateInput = document.getElementById("appointmentDate");
  const timeSelect = document.getElementById("appointmentTime");
  const occasionInput = document.getElementById("occasion");
  const requirementsInput = document.getElementById("requirements");
  const submissionStatus = document.getElementById("submissionStatus");
  const fallbackWhatsappLink = document.getElementById("fallbackWhatsappLink");

  // 1. Prevent selecting past dates in the date picker
  const getTodayISO = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };
  dateInput.setAttribute("min", getTodayISO());

  // 2. Pre-select service if passed via URL query string (e.g., ?service=Bridal%20Makeup)
  const urlParams = new URLSearchParams(window.location.search);
  const preselectedService = urlParams.get("service");
  if (preselectedService) {
    const options = Array.from(serviceSelect.options);
    const match = options.find(
      (opt) => opt.value.toLowerCase() === preselectedService.toLowerCase()
    );
    if (match) {
      serviceSelect.value = match.value;
    }
  }

  // Helper: Show or clear field validation error
  const setFieldError = (inputEl, errorElId, message) => {
    const formGroup = inputEl.closest(".form-group");
    const errorEl = document.getElementById(errorElId);
    if (message) {
      formGroup.classList.add("has-error");
      errorEl.textContent = message;
    } else {
      formGroup.classList.remove("has-error");
      errorEl.textContent = "";
    }
  };

  // Individual Field Validators
  const validateFullName = () => {
    const val = fullNameInput.value.trim();
    if (!val) {
      setFieldError(fullNameInput, "fullNameError", "Please enter your full name.");
      return false;
    }
    if (val.length < 2) {
      setFieldError(fullNameInput, "fullNameError", "Name must be at least 2 characters.");
      return false;
    }
    setFieldError(fullNameInput, "fullNameError", "");
    return true;
  };

  const validateMobile = () => {
    const rawVal = mobileInput.value.trim();
    const digitsOnly = rawVal.replace(/\D/g, "");
    if (!rawVal) {
      setFieldError(mobileInput, "mobileNumberError", "Please enter your mobile number.");
      return false;
    }
    // Accepts 10-digit Indian mobile numbers (starting 6-9) or 10-13 digits with country code
    const isValidIndian = /^[6-9]\d{9}$/.test(digitsOnly);
    const isValidWithCountry = /^91[6-9]\d{9}$/.test(digitsOnly);
    if (!isValidIndian && !isValidWithCountry) {
      setFieldError(
        mobileInput,
        "mobileNumberError",
        "Please enter a valid 10-digit mobile number."
      );
      return false;
    }
    setFieldError(mobileInput, "mobileNumberError", "");
    return true;
  };

  const validateService = () => {
    if (!serviceSelect.value) {
      setFieldError(serviceSelect, "serviceSelectError", "Please select a beauty service.");
      return false;
    }
    setFieldError(serviceSelect, "serviceSelectError", "");
    return true;
  };

  const validateDate = () => {
    const selectedDate = dateInput.value;
    if (!selectedDate) {
      setFieldError(dateInput, "appointmentDateError", "Please select an appointment date.");
      return false;
    }
    if (selectedDate < getTodayISO()) {
      setFieldError(
        dateInput,
        "appointmentDateError",
        "Past dates are not allowed. Please choose today or a future date."
      );
      return false;
    }
    setFieldError(dateInput, "appointmentDateError", "");
    return true;
  };

  const validateTime = () => {
    if (!timeSelect.value) {
      setFieldError(timeSelect, "appointmentTimeError", "Please choose a preferred time slot.");
      return false;
    }
    setFieldError(timeSelect, "appointmentTimeError", "");
    return true;
  };

  // Real-time validation feedback on blur/change
  fullNameInput.addEventListener("blur", validateFullName);
  mobileInput.addEventListener("blur", validateMobile);
  serviceSelect.addEventListener("change", validateService);
  dateInput.addEventListener("change", validateDate);
  timeSelect.addEventListener("change", validateTime);

  // Format YYYY-MM-DD to readable date (e.g., 15 Dec 2026)
  const formatReadableDate = (isoDate) => {
    const [year, month, day] = isoDate.split("-").map(Number);
    const dateObj = new Date(year, month - 1, day);
    return dateObj.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  // Form Submission Handler
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const isNameValid = validateFullName();
    const isMobileValid = validateMobile();
    const isServiceValid = validateService();
    const isDateValid = validateDate();
    const isTimeValid = validateTime();

    if (!isNameValid || !isMobileValid || !isServiceValid || !isDateValid || !isTimeValid) {
      // Focus the first invalid field
      const firstError = form.querySelector(".has-error input, .has-error select");
      if (firstError) firstError.focus();
      return;
    }

    // Collect sanitized values
    const customerName = fullNameInput.value.trim();
    const customerMobile = mobileInput.value.trim();
    const chosenService = serviceSelect.value;
    const formattedDate = formatReadableDate(dateInput.value);
    const chosenTime = timeSelect.value;
    const occasion = occasionInput.value.trim() || "Not specified";
    const requirements = requirementsInput.value.trim() || "None";

    // Build professional WhatsApp message
    const whatsappMessage =
      `Hello *Anamika Ladies Parlour – Hair & Makeup Studio*,\n` +
      `I would like to request an appointment with the following details:\n\n` +
      `*Full Name:* ${customerName}\n` +
      `*Mobile Number:* ${customerMobile}\n` +
      `*Service:* ${chosenService}\n` +
      `*Preferred Date:* ${formattedDate}\n` +
      `*Preferred Time:* ${chosenTime}\n` +
      `*Occasion:* ${occasion}\n` +
      `*Additional Requirements:* ${requirements}\n\n` +
      `Please confirm my appointment slot. Thank you!`;

    const encodedMessage = encodeURIComponent(whatsappMessage);
    const whatsappUrl = `https://wa.me/${PARLOUR_WHATSAPP_NUMBER}?text=${encodedMessage}`;

    // Show status card with disclaimer & fallback button
    fallbackWhatsappLink.href = whatsappUrl;
    submissionStatus.hidden = false;
    submissionStatus.scrollIntoView({ behavior: "smooth", block: "nearest" });

    // Open WhatsApp in a new tab/app
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  });
});