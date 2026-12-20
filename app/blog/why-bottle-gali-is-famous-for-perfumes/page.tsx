import BlogGuideLayout from "../components/BlogGuideLayout";

export const metadata = {
  title: "The Modern Perfumes – Our Fragrance Story | Rawalpindi",
  description: "Discover The Modern Perfumes in Rawalpindi, our fragrance collection, French designer impressions and oriental perfume oils.",
};

export default function Page() {
  return (
    <BlogGuideLayout
      category="About The Modern Perfumes"
      title="The Modern Perfumes – Our Fragrance Story"
      subtitle="A fragrance destination in Rawalpindi for discovering distinctive scents and exploring different fragrance styles."
      readTime="5 min read"
      intro="The Modern Perfumes is a fragrance destination based in Sadiqabad, Rawalpindi, Pakistan. We bring together a collection of French designer-inspired fragrances and oriental perfume oils for customers who enjoy exploring different scent profiles, fragrance styles and compositions."
      sections={[
        {
          heading: "Your Fragrance Destination in Rawalpindi",
          paragraphs: [
            "Located at Shop #5, Ground Floor, Muhammadi Plaza, Service Road, Transformer Chowk, Sadiqabad, Rawalpindi, The Modern Perfumes welcomes fragrance enthusiasts looking to explore a variety of scents.",
            "Our aim is to make fragrance discovery easier by offering different fragrance styles and product options in one place."
          ]
        },
        {
          heading: "Explore French Designer Impressions",
          paragraphs: [
            "Discover fragrance impressions inspired by popular designer scent profiles. From fresh and citrus-inspired compositions to woody, musky, spicy and warm fragrances, there are different styles to explore.",
            "These are designer-inspired fragrance impressions and should not be confused with original products from the designer brands."
          ]
        },
        {
          heading: "Discover Oriental Perfume Oils",
          paragraphs: [
            "Oriental perfume oils offer another way to experience fragrance. Explore rich, warm and distinctive scent profiles featuring notes such as oud, amber, musk, woods, spices and florals.",
            "Whether you prefer something subtle or a more expressive scent, exploring different fragrance profiles can help you find a style that suits your preferences."
          ]
        },
        {
          heading: "Fragrance Options for Different Preferences",
          paragraphs: [
            "Every fragrance has its own character. Some people enjoy fresh and clean scents, while others prefer sweet, floral, woody, spicy or oriental compositions.",
            "Our collection includes different fragrance options and sizes, allowing customers to explore scents according to their preferences and requirements."
          ]
        },
        {
          heading: "Visit The Modern Perfumes",
          paragraphs: [
            "You can visit our shop at Muhammadi Plaza, Service Road, Transformer Chowk, Sadiqabad, Rawalpindi, from Monday to Saturday, 11:00 AM to 9:00 PM.",
            "You can also explore our products online and contact our team through WhatsApp for product availability and order assistance."
          ]
        }
      ]}
      conclusion="At The Modern Perfumes, fragrance discovery is about finding scent profiles that match your taste and preferences. Explore our collection online or visit our Rawalpindi shop to discover your next fragrance."
    />
  );
}