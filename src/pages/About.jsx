import { Link } from "react-router-dom";
import { STORE } from "../data/store";
import usePageTitle from "../hooks/usePageTitle";

// Dost ki asli kahani yahan likho: har string ek paragraph hai.
const STORY = [
  `${STORE.name} Men, Women aur Kids ke kapde bechta hai, aur ab aap inhe online bhi mangwa sakte ho.`,
  "Humara maqsad simple hai: achha kapda, sahi daam, aur bina jhanjhat ka order.",
];

const PROMISES = [
  {
    title: "Honest prices",
    text: "Jo daam product par likha hai wahi aap dete ho. Shipping aur COD ka charge checkout se pehle dikhta hai.",
  },
  {
    title: "Pay your way",
    text: "Online payment ya Cash on Delivery, jo aapko theek lage.",
  },
  {
    title: "Clear policies",
    text: "Shipping, return aur refund ke niyam seedhe shabdon me likhe hain.",
  },
];

export default function About() {
  usePageTitle("About Us");

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 md:py-20">
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-7">
          <h1 className="text-5xl leading-[1.05] text-brand md:text-6xl">
            About {STORE.name}
          </h1>
          <div className="mt-8 max-w-xl space-y-4 text-lg text-muted">
            {STORY.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <Link to="/shop" className="btn mt-10">
            Collection dekho
          </Link>
        </div>

        <div className="md:col-span-4 md:col-start-9">
          <div className="tape" />
          <div className="border border-t-0 bg-white p-6 text-sm">
            <p className="font-medium text-brand">Visit or call</p>
            <ul className="mt-4 space-y-2 text-muted">
              <li>{STORE.address}</li>
              <li>{STORE.hours}</li>
              <li>{STORE.phone}</li>
              <li>{STORE.email}</li>
            </ul>
            <Link to="/contact" className="link-line mt-5 inline-block text-brand">
              Contact page
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-20 grid divide-y border-y md:grid-cols-3 md:divide-x md:divide-y-0">
        {PROMISES.map((p) => (
          <div key={p.title} className="py-7 md:px-8 md:first:pl-0 md:last:pr-0">
            <p className="font-medium text-brand">{p.title}</p>
            <p className="mt-2 text-sm text-muted">{p.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}