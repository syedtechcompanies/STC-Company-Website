import React, { useEffect, useState, useRef } from "react"
import gsap from "gsap"
import { useFirestoreDocument } from "../../../lib/firestore.js";

const Testimonial = () => {
  const home = useFirestoreDocument("homeSections/main") || {};
  const testimonialSection = home.testimonials;
  const rows = Array.isArray(testimonialSection?.items)
    ? testimonialSection.items.map((item) => ({ h1: item.quote, name: [item.name, item.company].filter(Boolean).join(" — "), img: item.avatar }))
    : [];
  const [index, setIndex] = useState(0)
  const sectionRef = useRef(null)
  const contentRef = useRef(null)
  const imageRef = useRef(null)
  const isFirstRender = useRef(true)

  const current = rows[index % Math.max(rows.length, 1)]

  // Auto-rotate every 10 seconds (changed from 60s for better UX)
  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % Math.max(rows.length, 1))
    }, 10000)

    return () => clearInterval(interval)
  }, [index, rows.length])

  // Slide the new testimonial in. Skipped on first render (nothing to transition from),
  // and any running tween is killed first so quick dot clicks never overlap.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }

    const content = contentRef.current
    const image = imageRef.current
    if (!content || !image) return

    const tweens = [
      gsap.fromTo(content,
        { opacity: 0, x: -60 },
        { opacity: 1, x: 0, duration: 0.6, ease: "power3.out", clearProps: "transform" }
      ),
      gsap.fromTo(image,
        { opacity: 0, scale: 0.95 },
        { opacity: 1, scale: 1, duration: 0.6, ease: "power3.out", clearProps: "transform" }
      ),
    ]

    return () => {
      tweens.forEach((tween) => tween.kill())
      gsap.set([content, image], { clearProps: "opacity,transform" })
    }
  }, [index])

  if (!rows.length) return null;

  return (
    <section
      ref={sectionRef}
      className="relative left-1/2 -mb-2 flex min-h-[100svh] w-screen -translate-x-1/2 items-center justify-center overflow-hidden bg-[#171717] px-4 py-10 text-white md:px-6 md:py-12 lg:px-8 lg:py-14"
    >
      <div className="mx-auto flex w-full max-w-[1280px] flex-col items-center justify-center gap-8 md:gap-12 lg:flex-row lg:gap-12 xl:gap-16">

        {/* Image Section */}
      <div ref={imageRef} className="flex w-full justify-center lg:w-[min(34vw,420px)] lg:shrink-0">
        <div className="h-72 w-full max-w-[350px] sm:h-[400px] sm:max-w-[380px] lg:h-[min(70vh,520px)] lg:max-w-none">
            {current.img ? <img
              src={current.img}
              className="h-full w-full rounded-[40px] object-cover object-center shadow-2xl grayscale"
              alt={current.name || "Client testimonial"}
              decoding="async"
            /> : <div className="grid h-full w-full place-items-center rounded-[40px] bg-[#303030] text-6xl font-semibold text-white">{current.name?.slice(0, 1) || ""}</div>}
          </div>
        </div>

        {/* Content Section */}
        <div ref={contentRef} className="flex w-full flex-col justify-center gap-6 text-center md:gap-8 lg:flex-1 lg:gap-10 lg:text-left">

          {/* Quote Icon */}
          <div className="flex justify-center lg:justify-start">
            <img
              src="https://cdn.prod.website-files.com/686650baf173ca1d17762a9e/687dcb419b6c1bdf7f75347f_Testimonial-quote.svg"
              className="w-10 md:w-12 lg:w-14 h-auto"
              alt=""
              aria-hidden="true"
            />
          </div>

          {/* Text Content */}
          <div className="tracking-tighter leading-tight flex flex-col gap-3 md:gap-4 lg:gap-5">
            <p className="text-[18px] sm:text-[20px] md:text-[22px] lg:text-[24px] font-medium text-gray-300">
              {testimonialSection?.title || ""}
            </p>

            <h2 className="text-[24px] font-medium leading-[1.2] tracking-tighter sm:text-[30px] md:text-[36px] lg:text-[40px] xl:text-[52px]">
              {current.h1}
            </h2>

            <p className="text-[16px] sm:text-[17px] md:text-[18px] lg:text-[18px] font-medium text-gray-400">
              {current.name}
            </p>
          </div>

          {/* Navigation Dots (Optional) */}
          <div className="flex justify-center lg:justify-start gap-2 mt-4">
            {rows.map((_, i) => (
              <button
                key={i}
                onClick={() => setIndex(i)}
                type="button"
                className={`h-2 rounded-full transition-all duration-300 ${i === index ? "w-8 bg-white" : "w-2 bg-white/40"
                  }`}
                aria-label={`Go to testimonial ${i + 1}`}
                aria-current={i === index}
              />
            ))}
          </div>

        </div>
      </div>
    </section>
  )
}

export default Testimonial
