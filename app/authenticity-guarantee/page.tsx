import InfoPage from "@/app/components/InfoPage";

export const metadata = {
  title: "Authenticity & Product Information | The Modern Perfumes",
  description: "Learn about product information and fragrance enquiries at The Modern Perfumes.",
};

export default function AuthenticityPage() {
  return (
    <InfoPage
      eyebrow="Product Information"
      title="Authenticity & Quality"
      description="We want you to make an informed choice when exploring our fragrance collection. Contact our team whenever you need product-specific information."
      sections={[
        {
          title: "Clear Product Information",
          description:
            "Explore the product descriptions, fragrance details, available sizes and other information displayed on each product page.",
        },
        {
          title: "Ask Before You Order",
          description:
            "If you need clarification about a fragrance, its composition, manufacturer or product details, contact our team before placing your order.",
        },
        {
          title: "Fragrance Selection",
          description:
            "Our collection includes French Designer Impressions and Oriental Perfume Oils. Product details may vary between individual listings.",
        },
        {
          title: "Need More Details?",
          description:
            "For specific questions about a product or its sourcing, speak with our team so we can assist with the information available.",
        },
      ]}
      ctaLabel="Enquire About a Product"
      ctaHref="https://wa.me/923361110247?text=Assalam-o-Alaikum!%20I%20would%20like%20more%20information%20about%20a%20product."
    />
  );
}
