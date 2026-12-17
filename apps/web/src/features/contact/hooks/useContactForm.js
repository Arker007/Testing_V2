import { useState, useCallback } from "react";
import { ContactService } from "../services/contact.service";

export function useContactForm() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    company: "",
    estimatedVolume: "",
    targetApplication: "",
    message: "",
    productService: "Plastic Lumber",
    country: "India",
    phonePrefix: "+91",
  });
  const [status, setStatus] = useState("");
  const [copiedKey, setCopiedKey] = useState("");
  const [referenceId, setReferenceId] = useState("");

  const handleCopy = useCallback((text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(""), 2000);
  }, []);

  const handleChange = useCallback((key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
  }, []);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const composedMessage = [
        `Product/Service: ${form.productService || "Not specified"}`,
        form.estimatedVolume ? `Estimated Quantity / Volume: ${form.estimatedVolume}` : null,
        form.targetApplication ? `Target Application: ${form.targetApplication}` : null,
        form.company ? `Company / Organization: ${form.company}` : null,
        `Country: ${form.country || "India"}`,
        `Phone: ${form.phonePrefix || "+91"} ${form.phone || ""}`,
        `\nMessage / Details:\n${form.message}`,
      ].filter(Boolean).join("\n").trim();

      const data = await ContactService.submit({
        name: form.fullName,
        email: form.email,
        phone: `${form.phonePrefix || "+91"} ${form.phone || ""}`.trim(),
        company: form.company || form.productService || "Inquiry",
        message: composedMessage,
      });

      const rawId = data?.id ?? Math.floor(10000 + Math.random() * 90000);
      const generatedRef = `RFQ-VE-${String(rawId).padStart(5, "0")}`;
      setReferenceId(generatedRef);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }, [form]);

  const resetStatus = useCallback(() => {
    setStatus("");
    setReferenceId("");
    setForm({
      fullName: "",
      email: "",
      phone: "",
      company: "",
      estimatedVolume: "",
      message: "",
      productService: "",
      country: "India",
      phonePrefix: "+91",
    });
  }, []);

  return {
    form,
    status,
    copiedKey,
    referenceId,
    handleCopy,
    handleChange,
    handleSubmit,
    resetStatus,
  };
}
