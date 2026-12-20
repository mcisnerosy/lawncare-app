import { business } from "../data/business";

export function ContactLinks()
{
  return (
    <p className="contact-links">
      {business.phone && <a href={`tel:${business.phone}`}>{business.phone}</a>}
      {business.email && <a href={`mailto:${business.email}`}>{business.email}</a>}
    </p>
  );
}
