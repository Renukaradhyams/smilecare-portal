import { Link } from "react-router-dom";
import { ArrowRight, Calendar, Clock, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { SectionHeader } from "@/components/ui/section-header";

const blogPosts = [
  {
    slug: "importance-of-regular-dental-checkups",
    title: "The Importance of Regular Dental Check-ups",
    excerpt: "Discover why visiting your dentist every six months is crucial for maintaining optimal oral health and preventing serious dental problems.",
    image: "https://images.unsplash.com/photo-1606265752439-1f18756aa5fc?w=800&h=500&fit=crop",
    author: "Dr. Vikram Shah",
    date: "January 28, 2026",
    readTime: "5 min read",
    category: "Preventive Care",
  },
  {
    slug: "complete-guide-to-dental-implants",
    title: "Complete Guide to Dental Implants: What You Need to Know",
    excerpt: "Everything you need to know about dental implants - from the procedure to recovery, costs, and long-term care tips.",
    image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=800&h=500&fit=crop",
    author: "Dr. Anita Desai",
    date: "January 20, 2026",
    readTime: "8 min read",
    category: "Treatments",
  },
  {
    slug: "teeth-whitening-myths-facts",
    title: "Teeth Whitening: Separating Myths from Facts",
    excerpt: "Learn the truth about teeth whitening treatments and debunk common misconceptions that might be holding you back from a brighter smile.",
    image: "https://images.unsplash.com/photo-1598256989800-fe5f95da9787?w=800&h=500&fit=crop",
    author: "Dr. Karan Mehta",
    date: "January 15, 2026",
    readTime: "6 min read",
    category: "Cosmetic Dentistry",
  },
  {
    slug: "childrens-dental-health-tips",
    title: "Essential Dental Health Tips for Children",
    excerpt: "A parent's guide to establishing good oral hygiene habits in children and making dental visits a positive experience.",
    image: "https://images.unsplash.com/photo-1489710437720-ebb67ec84dd2?w=800&h=500&fit=crop",
    author: "Dr. Meera Nair",
    date: "January 8, 2026",
    readTime: "7 min read",
    category: "Pediatric Dentistry",
  },
  {
    slug: "understanding-root-canal-treatment",
    title: "Understanding Root Canal Treatment: It's Not as Scary as You Think",
    excerpt: "Demystifying root canal treatment - learn about the modern techniques that make this procedure comfortable and effective.",
    image: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=800&h=500&fit=crop",
    author: "Dr. Rajesh Kumar",
    date: "December 28, 2025",
    readTime: "6 min read",
    category: "Treatments",
  },
  {
    slug: "foods-for-healthy-teeth",
    title: "10 Foods That Are Great for Your Teeth",
    excerpt: "Discover the best foods to include in your diet for stronger teeth and healthier gums. Your diet plays a crucial role in oral health.",
    image: "https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=800&h=500&fit=crop",
    author: "Dr. Sunita Reddy",
    date: "December 20, 2025",
    readTime: "5 min read",
    category: "Nutrition",
  },
];

const categories = [
  "All",
  "Preventive Care",
  "Treatments",
  "Cosmetic Dentistry",
  "Pediatric Dentistry",
  "Nutrition",
];

export default function Blog() {
  return (
    <Layout>
      {/* Hero */}
      <section className="relative py-16 md:py-20 bg-gradient-to-br from-secondary via-background to-secondary/50">
        <div className="container-custom">
          <div className="max-w-3xl mx-auto text-center">
            <span className="inline-block px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium mb-6">
              Blog & Tips
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Dental Health Blog
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Stay informed with expert dental tips, treatment guides, and oral health 
              advice from our team of experienced dentists.
            </p>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-8 border-b">
        <div className="container-custom">
          <div className="flex flex-wrap justify-center gap-3">
            {categories.map((category, index) => (
              <button
                key={category}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                  index === 0
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-primary/10"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Blog Posts */}
      <section className="section-padding">
        <div className="container-custom">
          {/* Featured Post */}
          <div className="mb-12">
            <Link
              to={`/blog/${blogPosts[0].slug}`}
              className="group grid lg:grid-cols-2 gap-8 bg-card rounded-2xl border overflow-hidden hover:shadow-card transition-shadow"
            >
              <div className="relative h-64 lg:h-auto overflow-hidden">
                <img
                  src={blogPosts[0].image}
                  alt={blogPosts[0].title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-4 left-4 px-3 py-1 bg-primary text-primary-foreground text-xs font-medium rounded-full">
                  Featured
                </span>
              </div>
              <div className="p-6 lg:p-8 flex flex-col justify-center">
                <span className="text-sm text-primary font-medium mb-3">
                  {blogPosts[0].category}
                </span>
                <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4 group-hover:text-primary transition-colors">
                  {blogPosts[0].title}
                </h2>
                <p className="text-muted-foreground mb-6">{blogPosts[0].excerpt}</p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <User className="h-4 w-4" />
                    {blogPosts[0].author}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" />
                    {blogPosts[0].date}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4" />
                    {blogPosts[0].readTime}
                  </div>
                </div>
              </div>
            </Link>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogPosts.slice(1).map((post, index) => (
              <Link
                key={post.slug}
                to={`/blog/${post.slug}`}
                className="group bg-card rounded-2xl border overflow-hidden hover:shadow-card transition-all duration-300 animate-fade-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-4 left-4 px-3 py-1 bg-background/90 text-foreground text-xs font-medium rounded-full">
                    {post.category}
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-foreground mb-3 group-hover:text-primary transition-colors line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                    {post.excerpt}
                  </p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{post.author}</span>
                    <span>{post.readTime}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Load More */}
          <div className="mt-12 text-center">
            <Button variant="outline" size="lg">
              Load More Articles
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="section-padding bg-primary">
        <div className="container-custom">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-primary-foreground mb-4">
              Subscribe to Our Newsletter
            </h2>
            <p className="text-primary-foreground/80 mb-8">
              Get the latest dental tips and health advice delivered straight to your inbox.
            </p>
            <form className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 rounded-xl border-0 bg-primary-foreground/10 text-primary-foreground placeholder:text-primary-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary-foreground/30"
              />
              <Button variant="secondary" size="lg">
                Subscribe
              </Button>
            </form>
          </div>
        </div>
      </section>
    </Layout>
  );
}
