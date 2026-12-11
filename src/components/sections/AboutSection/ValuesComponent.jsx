import { ArrowBtn } from '../../UI/ArrowBtn';
import { cardsData } from "../../../constants/aboutdata.js"
import { useFirestoreDocument } from "../../../lib/firestore.js";

const ValuesComponent = () => {
    const about = useFirestoreDocument("aboutSections/main") || {};
    const section = about.values || {};
    const values = section.values || cardsData.map((card) => ({ title: card.name, description: card.description, icon: card.Icon }));
    return (
        <div className='w-full bg-[#171717] px-4 py-14 md:px-6 md:py-20 lg:px-8'>
            {/* Section Button */}
            <div className="w-full flex items-center justify-center pb-4 md:pb-5 ">
                <ArrowBtn
                    to="/services"
                    label="Our Services"
                    iconBg="bg-white"
                    iconColor="text-black"
                    textColor="text-white"
                    padding="px-4 py-4"
                    hoverIconBg="group-hover:bg-white"
                    hoverTextColor="group-hover:text-white"
                    hoverBtnBg="hover:bg-transparent"
                    hoverIconColor="group-hover:text-black"
                />
            </div>

            {/* Main Heading */}
            <div className="w-full flex items-center justify-center text-center px-4">
                <h1 className='text-[28px] sm:text-[34px] md:text-[40px] lg:text-[44px] font-medium tracking-tighter text-white leading-tight'>
                    {section.title || "Selected work across diverse industries"}
                </h1>
            </div>

            {/* Subheading - Two lines on mobile, one line on desktop */}
            <div className="w-full flex items-center justify-center text-center mt-4 md:mt-6 px-4">
                <h2 className='text-[#A3A3A3] text-base sm:text-lg md:text-xl font-medium max-w-3xl mx-auto flex flex-col tracking-tighter'>
                    {section.subtitle || <><span className="block sm:inline">Digital experiences shaped around each client's goals, </span>
                    <span className="block sm:inline">audience, and operating reality.</span></>}
                </h2>
            </div>


            <div className="w-full flex items-center justify-center mt-10">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {values.map((card, index) => (
                        <div key={card.title || card.name || index}
                            className="relative rounded-2xl p-6 h-100 border border-[#3a3a3a]
             shadow-lg flex flex-col justify-between overflow-hidden
             bg-[linear-gradient(230deg,#ffffff14,#ffffff05_93%)]"
                        >

                            <div
                                className="absolute inset-0 opacity-0 
                                bg-[linear-gradient(230deg,#ffffff26,#ffffff10_93%)]
                                 transition-opacity duration-500 ease-out
                                 hover:opacity-100"
                            />
                            {/* Icon */}
                            <div>
                                <img
                                    src={typeof card.icon === "string" && /^(https?:|\/)/.test(card.icon) ? card.icon : undefined}
                                    alt={card.title || card.name}
                                    className="w-20 h-20 opacity-70"
                                    style={{ display: card.icon && !/^(https?:|\/)/.test(card.icon) ? "none" : undefined }}
                                />
                                {card.icon && !/^(https?:|\/)/.test(card.icon) && <span className="text-4xl text-white">{card.icon}</span>}
                            </div>

                            {/* Content */}
                            <div>
                                <h3 className="text-[28px] font-medium tracking-tight text-white mb-3">
                                    {card.title || card.name}
                                </h3>
                                <p className="text-gray-400 text-sm text-[16px] leading-relaxed">
                                    {card.description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div >
    );
};

export default ValuesComponent;
