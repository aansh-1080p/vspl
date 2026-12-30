import Navigation from "../Navigation";
import Contact from "./Contact";

export const metadata = {
  title: "Contact Us | Vardhman Sintered Products",
  description:
    "Contact VSPL in Silvassa or request a quote for sintered bushes and structural parts.",
};

export default function ContactPage() {
  return (
    <Navigation enabled>
      <Contact />
    </Navigation>
  );
}
