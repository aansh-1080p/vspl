import Navigation from "../Navigation";
import Products from "./Products";

export const metadata = {
  title: "Products | Vardhman Sintered Products",
  description:
    "Explore VSPL’s sintered bushes and structural components for appliances and vehicles.",
};

export default function ProductsPage() {
  return (
    <Navigation enabled>
      <Products />
    </Navigation>
  );
}
