interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "How do I know the room photos are real?",
    answer:
      "Every property on Roomsure uploads photos directly through our in-app live camera with server-side timestamps. Old or edited gallery uploads are not allowed.",
  },
  {
    question: "Are there any hidden charges after I book?",
    answer:
      "No. Monthly rent, security deposit, one-time registration fee, lock-in period, and notice period are all shown upfront before you submit a booking request.",
  },
  {
    question: "How does exact bed or room selection work?",
    answer:
      "You can view live availability by floor, room, and bed—including whether a bed is Available, Occupied, or in Notice Period—so you know the exact space you are requesting.",
  },
  {
    question: "How long does booking confirmation take?",
    answer:
      "Owners and building wardens have up to 24 hours to confirm your request, though most respond within minutes or hours. If a bed is filled offline, you are immediately shown similar available stays nearby.",
  },
  {
    question: "Who can leave ratings on a property?",
    answer:
      "Only guests and residents who have booked or paid rent through Roomsure can submit ratings, ensuring every review is payment-verified.",
  },
  {
    question: "Can property owners register their PG, hostel, or hotel on Roomsure?",
    answer:
      "Yes. Property owners can sign up on Roomsure, select the Property Owner role, and register their PGs, hostels, hotels, apartments, or homes for free to manage beds, live photos, and monthly rent.",
  },
];

export function FaqSection() {
  return (
    <section
      id="faq"
      className="border-t border-[#D5D4CC] bg-[#DFDFD6]/50 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-4xl px-6">
        <div className="max-w-2xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#B87A6A]">
            FAQ
          </span>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#18181B] sm:text-4xl">
            Common questions, answered clearly.
          </h2>
          <p className="mt-3 text-base text-[#57534E]">
            Everything you need to know about booking a verified stay on Roomsure.
          </p>
        </div>

        <div className="mt-10 divide-y divide-[#D5D4CC] rounded-2xl border border-[#D5D4CC] bg-white">
          {FAQ_ITEMS.map((item) => (
            <details key={item.question} className="group p-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-display text-lg font-semibold text-[#18181B] marker:content-none hover:text-[#5E6B52] transition-colors">
                <span>{item.question}</span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#D5D4CC] font-mono text-sm text-[#57534E] transition-transform duration-200 group-open:rotate-45 group-open:border-[#5E6B52] group-open:text-[#5E6B52]">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
