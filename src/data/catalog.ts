const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export function bookingMonth(date = new Date()): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      month: "long",
      timeZone: "America/Toronto",
    }).format(date);
  } catch {
    return MONTHS[date.getUTCMonth()] ?? "January";
  }
}

export const BUSINESS = {
  name: "Wendy's Bakehouse",
  descriptor: "Custom cakes and pastries · Etobicoke, Toronto",
  tagline: "Custom buttercream cakes and Nigerian pastries, made to order in Etobicoke.",
  phoneDisplay: "647-620-2518",
  phoneE164: "16476202518",
  whatsapp: "https://wa.me/16476202518",
  email: "wendysbakehouse.orders@gmail.com",
  pickup:
    "Pickup near Kipling and Eglinton West in Etobicoke. You get the full address after payment.",
  get bookingMonth() {
    return bookingMonth();
  },
  instagram: "https://www.instagram.com/wendys.bakehouse/",
  tiktok: "https://www.tiktok.com/@wendys.bakehouse",
  threads: "https://www.threads.net/@wendys.bakehouse",
  facebook: "https://www.facebook.com/246575736114342",
} as const;

export const FAQS = [
  {
    q: "How much notice do you need?",
    a: "Custom cakes need at least two weeks' notice. Cupcakes need at least three days. Some designs need more notice, and it shows on the cake. Nigerian pastries and snack boxes need at least 4 days of notice. A rush custom cake under 48 hours may be available when the rush add-on is selected; your date is not held until Wendy confirms it.",
  },
  {
    q: "Where do I pick up my order?",
    a: "Pickup is near Kipling and Eglinton West in Etobicoke. You get the full address after payment.",
  },
  {
    q: "Do you deliver?",
    a: "Yes. We deliver to covered GTA areas. We work out the fee from the driving distance. Further than 50 km? Ask us on WhatsApp.",
  },
  {
    q: "How do I pay and hold my date?",
    a: "Payment confirms your booking. You can pay 70% now or pay in full at checkout. Delivery is charged in full. The remaining 30% of product costs is due before pickup or delivery.",
  },
  {
    q: "How are custom cake prices worked out?",
    a: "Choose the width, then the layers. You see the price before you pay. There are no other fees except delivery. For a size or design not shown, ask us on WhatsApp.",
  },
  {
    q: "Do you make fondant figures or sculpted models?",
    a: "Fondant covering is available as a priced extra. We do not make sculpted fondant figures or models. For a fully custom fondant design, ask us on WhatsApp.",
  },
  {
    q: "What should I know about allergies?",
    a: "Our kitchen handles wheat, dairy, eggs and nuts. Tell us about allergies when you order, and we will confirm if we can make your cake safely.",
  },
] as const;
