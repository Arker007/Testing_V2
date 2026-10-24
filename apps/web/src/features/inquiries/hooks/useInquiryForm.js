import { useState, useCallback } from "react";
import InquiryService from "../services/inquiry.service";

/**
 * Consolidated inquiry & RFQ form submission hook.
 * Shared between product modal, timed inquiry popup, and RFQ forms.
 *
 * @param {Object} [initialValues={}] - Custom initial field values
 * @param {Function} [onSuccess] - Optional success callback
 */
export function useInquiryForm(initialValues = {}, onSuccess) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    phonePrefix: "+91",
    company: "",
    quantity: "100 units",
    productService: "Industrial Pallets",
    message: "",
    country: "India",
    ...initialValues,
  });

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [referenceId, setReferenceId] = useState("");
  const [copiedRef, setCopiedRef] = useState(false);

  const setField = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError("");
  }, []);

  const handleCopyRef = useCallback(() => {
    if (!referenceId) return;
    navigator.clipboard?.writeText(referenceId);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  }, [referenceId]);

  const validate = useCallback(() => {
    const rawName = formData.name || formData.fullName || "";
    if (!rawName.trim()) {
      return "Please enter your name.";
    }

    const email = (formData.email || "").trim();
    const phone = (formData.phone || "").trim();

    if (!email && !phone) {
      return "Please provide an email or phone number for quotation follow-up.";
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return "Please enter a valid email address.";
    }

    const digitsOnly = phone.replace(/[^0-9]/g, "");
    if (phone && digitsOnly.length < 7) {
      return "Please enter a valid phone number (at least 7 digits).";
    }

    if (!formData.message?.trim()) {
      return "Please include a brief message or specification requirements.";
    }

    return null;
  }, [formData]);

  const submit = useCallback(
    async (overrideData = {}) => {
      const merged = { ...formData, ...overrideData };
      const validationError = validate();
      if (validationError) {
        setError(validationError);
        return { success: false, error: validationError };
      }

      setSubmitting(true);
      setError("");

      try {
        const fullPhone = merged.phone
          ? `${merged.phonePrefix || "+91"} ${merged.phone.trim()}`
          : "";

        const payload = {
          name: (merged.name || merged.fullName || "").trim(),
          email: merged.email?.trim() || undefined,
          phone: fullPhone || undefined,
          company: merged.company?.trim() || undefined,
          quantity: merged.quantity || merged.estimatedVolume || undefined,
          product_name: merged.product_name || merged.productService || undefined,
          product_id: merged.product_id || undefined,
          message: merged.message.trim(),
        };

        const res = await InquiryService.submit(payload);
        const rawId = res?.data?.id ?? res?.id ?? Math.floor(10000 + Math.random() * 90000);
        const formattedRef = `RFQ-VE-${String(rawId).padStart(5, "0")}`;

        setReferenceId(formattedRef);
        setSuccess(true);
        onSuccess?.(formattedRef, res);
        return { success: true, referenceId: formattedRef, data: res };
      } catch (err) {
        const msg = err.message || "Failed to submit inquiry. Please try again or contact us directly via WhatsApp.";
        setError(msg);
        return { success: false, error: msg };
      } finally {
        setSubmitting(false);
      }
    },
    [formData, validate, onSuccess]
  );

  const resetForm = useCallback(() => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      phonePrefix: "+91",
      company: "",
      quantity: "100 units",
      productService: "Industrial Pallets",
      message: "",
      country: "India",
      ...initialValues,
    });
    setSubmitting(false);
    setSuccess(false);
    setError("");
    setReferenceId("");
    setCopiedRef(false);
  }, [initialValues]);

  return {
    formData,
    setField,
    setFormData,
    submitting,
    success,
    error,
    setError,
    referenceId,
    copiedRef,
    handleCopyRef,
    submit,
    resetForm,
    validate,
  };
}

export default useInquiryForm;
