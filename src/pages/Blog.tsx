import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Tag } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { SEOHead } from "@/components/SEOHead";
import { SkeletonBlogCard } from "@/components/ui/skeleton-cards";
import { blogPosts } from "@/data/blogPosts";
import { cn } from "@/lib/utils";

const categories = [
  "All",
  "Preventive Care",
  "Oral Health",
  "Treatments",
  "Nutrition",
  "Pediatric Dentistry",
];

export default function Blog() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [isLoading, setIsLoading] = useState(false);

  const filteredPosts = activeCategory === "All" 
    ? (Array.isArray(blogPosts) ? blogPosts : []) 
    : (Array.isArray(blogPosts) ? blogPosts : []).filter(post => post.category === activeCategory);

  const handleCategoryChange = (category: string) => {
    setIsLoading(true);
    setActiveCategory(category);
    setTimeout(() => setIsLoading(false), 300);
  };

  return (
    <Layout>
      <SEOHead 
        title="Aradhya Health Insights & Dental Tips"
        description="Expert dental tips, treatment guides, and oral health advice from the Aradhya Hospital team."
      />

      {/* Hero - 3D */}
      <section className="relative py-20 md:py-28 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1606265752439-1f18756aa5fc?w=1600&h=900&fit=crop"
            alt=""
            className="w-full h-full object-cover opacity-8"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-background via-background/95 to-primary/5" />
        </div>
        <div className="absolute top-20 left-20 w-72 h-72 rounded-full bg-primary/8 blur-[100px] animate-blob" />
        <div className="absolute bottom-10 right-10 w-56 h-56 rounded-full bg-accent/8 blur-[80px] animate-blob-delay-2" />
        <div className="container-custom relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto text-center"
          >
            <span className="inline-block px-5 py-2 bg-gradient-to-r from-primary/10 to-accent/10 text-primary rounded-full text-sm font-semibold mb-6 border border-primary/20">
              <BookOpen className="inline h-4 w-4 mr-1 -mt-0.5" /> Knowledge Hub
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
              Aradhya <span className="gradient-text">Insights</span> & Dental Tips
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Stay informed with expert dental tips, treatment guides, and oral health 
              advice from our team of experienced dentists.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Categories - 3D pills */}
      <section className="py-8 border-b border-primary/10 bg-background/80 backdrop-blur-xl">
        <div className="container-custom">
          <div className="flex flex-wrap justify-center gap-3">
            {categories.map((category) => (
              <motion.button
                key={category}
                onClick={() => handleCategoryChange(category)}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className={cn(
                  "px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-300",
                  activeCategory === category
                    ? "bg-gradient-to-r from-primary to-secondary text-primary-foreground shadow-lg"
                    : "glass-card-strong text-muted-foreground hover:text-foreground"
                )}
              >
                {category}
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* Blog Posts */}
      <section className="section-padding">
        <div className="container-custom">
          {/* Featured Post */}
          {!isLoading && filteredPosts.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-12"
            >
              <Link
                to={`/blog/${filteredPosts[0].slug}`}
                className="group grid lg:grid-cols-2 gap-8 glass-card-strong rounded-3xl overflow-hidden shadow-3d hover:shadow-xl transition-all duration-500"
              >
                <div className="relative h-64 lg:h-auto overflow-hidden">
                  <motion.img
                    src={filteredPosts[0].image}
                    alt={filteredPosts[0].title}
                    className="w-full h-full object-cover"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.5 }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground/20 to-transparent" />
                  <span className="absolute top-4 left-4 px-4 py-1.5 bg-gradient-to-r from-primary to-secondary text-primary-foreground text-xs font-semibold rounded-full shadow-lg">
                    Featured
                  </span>
                </div>
                <div className="p-6 lg:p-8 flex flex-col justify-center">
                  <div className="flex items-center gap-2 mb-3">
                    <Tag className="h-4 w-4 text-primary" />
                    <span className="text-sm text-primary font-medium">{filteredPosts[0].category}</span>
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4 group-hover:text-primary transition-colors">
                    {filteredPosts[0].title}
                  </h2>
                  <p className="text-muted-foreground mb-6">{filteredPosts[0].excerpt}</p>
                  <div className="mt-6 flex items-center gap-2 text-primary font-medium group-hover:gap-3 transition-all">
                    Read More <ArrowRight className="h-4 w-4" />
                  </div>
                </div>
              </Link>
            </motion.div>
          )}

          {/* Grid */}
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {isLoading ? (
              [...Array(6)].map((_, index) => <SkeletonBlogCard key={index} />)
            ) : (
              filteredPosts.slice(1).map((post, index) => (
                <motion.div
                  key={post.slug}
                  layout
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  <Link
                    to={`/blog/${post.slug}`}
                    className="group block glass-card-strong rounded-2xl overflow-hidden shadow-3d hover:shadow-xl transition-all duration-500 hover:-translate-y-2"
                  >
                    <div className="relative h-48 overflow-hidden">
                      <motion.img
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover"
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.5 }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-foreground/20 to-transparent" />
                      <span className="absolute top-4 left-4 px-3 py-1 glass-card text-foreground text-xs font-medium rounded-full backdrop-blur-md">
                        {post.category}
                      </span>
                    </div>
                    <div className="p-6">
                      <h3 className="text-lg font-semibold text-foreground mb-3 group-hover:text-primary transition-colors line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                        {post.excerpt}
                      </p>
                      <div className="flex items-center gap-2 text-sm text-primary font-medium group-hover:gap-3 transition-all">
                        Read More <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))
            )}
          </motion.div>

        </div>
      </section>

    </Layout>
  );
}
