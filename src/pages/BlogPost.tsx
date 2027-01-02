import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { SEOHead } from "@/components/SEOHead";
import { blogPosts } from "@/data/blogPosts";
import NotFound from "./NotFound";

export default function BlogPost() {
  const { slug } = useParams();
  const post = blogPosts.find((p) => p.slug === slug);
  if (!post) return <NotFound />;
  return (
    <Layout>
      <SEOHead title={post.title} description={post.excerpt} />
      <article className="container-custom max-w-3xl py-12 md:py-16">
        <Link to="/blog" className="inline-flex items-center gap-2 text-primary font-medium mb-6"><ArrowLeft className="h-4 w-4" /> All articles</Link>
        <p className="text-sm font-medium text-primary">{post.category}</p>
        <h1 className="text-3xl md:text-5xl font-bold text-foreground mt-2 mb-4">{post.title}</h1>
        <p className="text-lg text-muted-foreground mb-8">{post.excerpt}</p>
        <img src={post.image} alt="" className="w-full rounded-2xl mb-10 aspect-[8/5] object-cover bg-muted" />
        {post.sections.map((s) => (
          <section key={s.heading} className="mb-8">
            <h2 className="text-2xl font-bold text-foreground mb-3">{s.heading}</h2>
            <p className="text-foreground/90 leading-relaxed">{s.text}</p>
          </section>
        ))}
        <div className="border-t pt-6 mt-10">
          <p className="text-sm text-muted-foreground mb-5">This is general information. It does not replace advice from a dentist who has examined you.</p>
          <Link to="/appointment"><Button className="rounded-xl">Book an appointment</Button></Link>
        </div>
      </article>
    </Layout>
  );
}
