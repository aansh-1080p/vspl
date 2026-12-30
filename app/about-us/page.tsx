import Navigation from "../Navigation";
import Company from "./Company";

export const metadata = {
  title: "About Us | Vardhman Sintered Products",
  description:
    "Meet Vardhman Sintered Products, a manufacturer of sintered bushes and structural parts in Silvassa. Explore our mission, vision, ethics and values.",
};

export default function AboutPage() {
  return (
    <Navigation enabled>
      <Company />
    </Navigation>
  );
}
