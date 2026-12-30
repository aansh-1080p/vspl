import EnquiryBanner from "./EnquiryBanner";
import ProductScroll from "./ProductScroll";
import About from "./About";
import MixerScroll from "./MixerScroll";

export default function Home() {
  return (
    <MixerScroll>
      <About />
      <ProductScroll />
      <EnquiryBanner />
    </MixerScroll>
  );
}
