export interface BlogPost { slug: string; title: string; excerpt: string; image: string; category: string; sections: { heading: string; text: string }[] }

const photo = (id: string) => `https://images.unsplash.com/photo-${id}?w=800&h=500&fit=crop`;

// General information only. Each article ends with advice to see a dentist (added by the page).
export const blogPosts: BlogPost[] = [
  {
    slug: "10-tips-for-healthy-teeth", title: "10 Tips for Healthy Teeth", category: "Preventive Care", image: photo("1606265752439-1f18756aa5fc"),
    excerpt: "Ten simple daily habits that keep teeth and gums strong.",
    sections: [
      { heading: "Every day", text: "Brush twice a day for two minutes with a fluoride toothpaste, and make one of those times just before bed. Use a soft brush and gentle circles. Clean between your teeth once a day with floss or an interdental brush. Brush your tongue too." },
      { heading: "What you eat and drink", text: "Keep sweets and sugary drinks to mealtimes instead of sipping or snacking all day. Drink water after food. Wait about half an hour to brush after something sour, because acid softens the surface of the tooth for a while." },
      { heading: "Habits to change", text: "Avoid tobacco in every form, including gutka and paan. Do not open packets or bottles with your teeth. Change your brush every three months, or sooner if the bristles spread." },
      { heading: "Check-ups", text: "See a dentist regularly even when nothing hurts. Small problems are easier to treat than big ones." },
    ],
  },
  {
    slug: "how-to-prevent-cavities", title: "How to Prevent Cavities", category: "Preventive Care", image: photo("1579684385127-1ef15d508118"),
    excerpt: "Why cavities form, and what stops them.",
    sections: [
      { heading: "How a cavity starts", text: "Bacteria on the teeth turn sugar into acid. The acid slowly dissolves the hard outer layer, the enamel. Early damage has no pain and can often be stopped. Once there is a hole, it needs a filling." },
      { heading: "What helps most", text: "Fluoride toothpaste twice a day, and less frequent sugar. How often you have sugar matters more than how much, because each snack or sweet drink starts a new acid attack." },
      { heading: "Extra protection", text: "A dentist may suggest sealants, which are thin coatings on the grooves of back teeth, or fluoride varnish. These are useful for children and for anyone who gets cavities often." },
    ],
  },
  {
    slug: "benefits-regular-dental-checkups", title: "Why Regular Dental Check-ups Matter", category: "Oral Health", image: photo("1598256989800-fe5f95da9787"),
    excerpt: "What a dentist looks for when nothing hurts.",
    sections: [
      { heading: "Finding problems early", text: "Cavities and gum disease usually grow without pain. At a check-up the dentist can find them while treatment is still small, quick and less costly." },
      { heading: "More than teeth", text: "The dentist also looks at your gums, tongue, cheeks and jaw, and checks for unusual patches or sores. This is especially important for people who use tobacco." },
      { heading: "How often", text: "Many people go every six months, but the right gap depends on you. Someone with gum disease or diabetes may need to come more often. Ask your dentist what suits you." },
    ],
  },
  {
    slug: "braces-vs-aligners", title: "Braces or Aligners: Which Is Right for You?", category: "Treatments", image: photo("1609840114035-3c981b782dfe"),
    excerpt: "The real differences between fixed braces and clear aligners.",
    sections: [
      { heading: "Braces", text: "Brackets are fixed to the teeth and joined by a wire. They work all the time and can handle almost any problem, including difficult ones. They need careful cleaning, and hard or sticky food can break them." },
      { heading: "Clear aligners", text: "These are removable plastic trays changed every week or two. They are hard to notice and easy to clean. They only work if you wear them for most of the day, usually 20 to 22 hours, and they are not suitable for every case." },
      { heading: "How to choose", text: "It depends on how your teeth meet, your budget and whether you will keep the trays in. An examination is the only way to know which options fit you. Both need a retainer afterwards." },
    ],
  },
  {
    slug: "foods-that-strengthen-teeth", title: "Foods That Are Good for Your Teeth", category: "Nutrition", image: photo("1606811841689-23dfddce3e95"),
    excerpt: "What to eat more of, and what to keep for mealtimes.",
    sections: [
      { heading: "Good choices", text: "Milk, curd, paneer and ragi give calcium. Crunchy vegetables and fruit such as carrot, cucumber and apple make you chew more, which brings more saliva. Nuts are a better snack than biscuits." },
      { heading: "Go easy on", text: "Sticky sweets, packaged juices, soft drinks and sweet tea or coffee many times a day. Dried fruit is healthy but sticks to the teeth, so have it with a meal." },
      { heading: "A simple rule", text: "Drink water after eating, and leave your teeth a few hours without food between meals." },
    ],
  },
  {
    slug: "signs-you-need-dentist-visit", title: "Signs You Should See a Dentist", category: "Oral Health", image: photo("1588776814546-1ffcf47267a5"),
    excerpt: "Warning signs that should not wait.",
    sections: [
      { heading: "Book a visit soon", text: "Pain when chewing, or with hot, cold or sweet food. Gums that bleed when you brush. Bad breath that does not go away. A loose tooth, or a broken filling." },
      { heading: "Do not ignore", text: "A mouth sore, lump, or white or red patch that lasts more than two weeks. Have it looked at even if it does not hurt." },
      { heading: "Get urgent help", text: "Swelling of the face or jaw with fever, bleeding that will not stop, or a knocked-out tooth. If you have trouble breathing or swallowing, go to the nearest hospital emergency department at once." },
    ],
  },
  {
    slug: "post-root-canal-care-guide", title: "After a Root Canal: What to Expect", category: "Treatments", image: photo("1629909615184-74f495363b67"),
    excerpt: "Looking after the tooth in the days after treatment.",
    sections: [
      { heading: "The first hours", text: "Do not eat until the numbness has gone, so you do not bite your cheek or tongue. Some tenderness for a few days is common. Take only the medicines your dentist prescribed, in the way they told you." },
      { heading: "Until the crown is fitted", text: "The tooth is weaker for now. Chew on the other side and avoid hard food. Keep your appointment for the permanent filling or crown." },
      { heading: "Call your dentist if", text: "The pain gets worse instead of better, you see swelling, you have fever, the temporary filling comes out, or you get a rash or other reaction to a medicine." },
    ],
  },
  {
    slug: "childrens-dental-health-tips", title: "Dental Health Tips for Children", category: "Pediatric Dentistry", image: photo("1489710437720-ebb67ec84dd2"),
    excerpt: "Good habits from the first tooth.",
    sections: [
      { heading: "Brushing", text: "Start when the first tooth appears. Use a smear of fluoride toothpaste the size of a grain of rice up to age three, and a pea-sized amount from three to six. Help your child brush until about seven or eight." },
      { heading: "Feeding", text: "Do not let a child sleep with a bottle of milk or juice. Give water between meals, and keep sweets for after food." },
      { heading: "First visit", text: "Take your child to a dentist by their first birthday, or when the first tooth comes. Early, easy visits help them feel safe. Avoid using the dentist as a threat." },
    ],
  },
];
