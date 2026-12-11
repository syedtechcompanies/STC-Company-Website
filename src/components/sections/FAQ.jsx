import React from 'react'
import SuccessStory from './SuccessStory'
import { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { SecHeading } from "../UI/Secheading";
import { ArrowBtn } from "../UI/ArrowBtn"; // your existing ArrowBtn component
import { UseInViewWrapper } from '../UI/UseInViewWrapper';
import { FAQData } from '../../constants/HomeData.js';
import { useFirestoreDocument } from '../../lib/firestore.js';

const FaqItem = ({ item, isOpen, onToggle, panelId }) => (
    <div className="bg-[#f5f5f5] rounded-2xl px-6 md:px-8 py-6 transition-all duration-300">

        {/* ── Question Row ── */}
        <button
            type="button"
            onClick={onToggle}
            aria-expanded={isOpen}
            aria-controls={panelId}
            className="w-full flex items-center justify-between gap-4 text-left"
        >
            {/* Question */}
            <span className="text-lg md:text-xl font-medium text-text-dark">
                {item.question}
            </span>

            {/* Icon */}
            <span
                className={`
          flex items-center justify-center w-10 h-10 shrink-0 rounded-full
          transition-all duration-300
          ${isOpen
                        ? "bg-black text-white"
                        : "bg-gray-200 text-black"}
        `}
            >
                {isOpen ? <Minus size={18} /> : <Plus size={18} />}
            </span>
        </button>

        {/* ── Answer ── */}
        <div
            id={panelId}
            role="region"
            className="overflow-hidden transition-all duration-500 ease-in-out"
            style={{
                maxHeight: isOpen ? "500px" : "0px",
                opacity: isOpen ? 1 : 0,
                marginTop: isOpen ? "12px" : "0px",
            }}
        >
            <p className="text-text-muted text-sm md:text-base leading-relaxed pr-2 sm:pr-10">
                {item.answer}
            </p>
        </div>

    </div>
);

const FAQ = () => {
    // Clicking the open item closes it (null). Clicking another swaps to it.
    const [openId, setOpenId] = useState(null);
    const contact = useFirestoreDocument("contact/main") || {};
    const questions = Array.isArray(contact.faqs) ? contact.faqs : FAQData.items;

    const handleToggle = (id) => {
        setOpenId((prev) => (prev === id ? null : id));
    };


    return (
        <>
            <SuccessStory />

            <section className="bg-white py-12 lg:py-16">

                <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 grid justify-center items-center gap-8 lg:gap-10">

                    <UseInViewWrapper>
                        <div className="header flex flex-col items-center text-center gap-5 max-w-175 mx-auto">

                            {/* Heading */}
                            <SecHeading title={FAQData.heading} />

                            {/* Subtitle */}
                            <p className="text-gray-500 text-sm md:text-base leading-relaxed max-w-150">
                                {FAQData.subtitle}
                            </p>

                            {/* Button */}
                            <UseInViewWrapper delay={150}>
                                <div className="mt-2">
                                    <ArrowBtn label="Talk to Our Team" to="/contact" />
                                </div>
                            </UseInViewWrapper>

                        </div>
                    </UseInViewWrapper>


                    {/* FAQ quesitons */}
                    <div className="*:my-2">
                        {questions.map((item, idx) => (
                            <UseInViewWrapper delay={Math.min(idx, 4) * 60} key={item.id ?? idx}>
                                <FaqItem
                                    item={item}
                                    panelId={`faq-panel-${item.id ?? idx}`}
                                    isOpen={openId === item.id}
                                    onToggle={() => handleToggle(item.id)}
                                />
                            </UseInViewWrapper>
                        ))}
                    </div>

                </div>

            </section>


        </>
    )
}

export default FAQ
