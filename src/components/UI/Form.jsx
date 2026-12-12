import React, { useState } from "react";
import { BsArrowUpRight } from "react-icons/bs";
import { toast } from "react-toastify";
import AnimatedPaperPlane from "./AnimatedPaperPlane";
import { createPublicMessage } from "../../lib/firestore.js";

const FIELD = `
  w-full bg-transparent
  border-b border-border-dark
  px-2 py-3
  text-text-dark text-sm
  placeholder:text-text-label
  outline-none
  focus:border-brand
  transition-colors
`;

const ContactForm = ({ submitLabel = "Send inquiry", successMessage = "Thanks. Your message has been sent.", serviceName = "" }) => {

    const createInitialFormData = () => ({
        name: "",
        email: "",
        service: serviceName,
        message: serviceName
            ? `I'm interested in ${serviceName}. Please share the next steps, estimated timeline, and budget guidance.`
            : "",
    });

    const [formData, setFormData] = useState(createInitialFormData);

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");
        try {
            await createPublicMessage(formData);
            toast.success(successMessage);
            setFormData(createInitialFormData());
        } catch (submitError) {
            const errorMessage = submitError.message || "Message send nahi hua. Dobara koshish karein.";
            setError(errorMessage);
            toast.error(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-6 max-w-lg"
        >

            {/* NAME + EMAIL */}
            <div className="grid sm:grid-cols-2 gap-6">
                <input name="name" value={formData.name} onChange={handleChange} placeholder="Your name" aria-label="Your name" autoComplete="name" required className={FIELD} />
                <input name="email" type="email" inputMode="email" value={formData.email} onChange={handleChange} placeholder="Work email" aria-label="Work email" autoComplete="email" required className={FIELD} />
            </div>

            {serviceName && (
                <div className="rounded-2xl border border-[#dce7f5] bg-[#f5f8fc] px-4 py-3">
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6b7d96]">
                        Service enquiry
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#151d30]">
                        {serviceName}
                    </p>
                    <input type="hidden" name="service" value={formData.service} />
                </div>
            )}

            {/* MESSAGE */}
            <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows="4"
                aria-label="Project details"
                required
                placeholder="Tell us about the outcome you want..."
                className={`${FIELD} resize-none`}
            />

            {error && <p className="text-accent text-sm">{error}</p>}

            {/* BUTTON */}
            <button
                type="submit"
                disabled={isLoading}
                className="site-cta group text-sm font-semibold"
            >
                {isLoading ? "Preparing..." : submitLabel}
                <AnimatedPaperPlane Icon={BsArrowUpRight} />
            </button>

        </form>
    );
};

export default ContactForm;
