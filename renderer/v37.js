/* v37.js - Pin Generator v37 (put it in renderer/ and load it LAST in index.html, after v35.js)
   1) Titles follow your master list of 500 titles ("15 Cozy Living Rooms You'll Love", "+20 Modern Kitchens to Copy", "Creamy Garlic Pasta You'll Love"):
        [number or +number] + adjective + your keyword + a short two-word ending
      The adjectives and endings come from the list (per niche: home, DIY, food, nails & beauty, fashion, travel, fitness, wedding, parenting, garden).
      The keyword stays exact, at most two words follow it, no adjective / ending is repeated inside a batch, recent titles are avoided.
      The AI prompt (Gemini / Groq / OpenRouter / Ollama) gets the same pattern and real examples of the niche.
   2) Adjust a photo inside its grid cell: the crop icon on every pin opens a window where you click a photo, drag it to move it, zoom with the slider / mouse wheel. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);

  /* ================= 1. titles ================= */
  const EX = {"home":["15 Cozy Living Rooms You'll Love","+20 Modern Kitchens to Copy","18 Minimalist Bedrooms Worth Saving","+30 Chic Bathrooms Done Right","12 Rustic Dining Rooms to Try","25 Small Apartments You'll Adore","+15 Neutral Spaces Made Easy","20 Aesthetic Desks Worth Copying","14 Luxury Entryways to Steal","+25 Boho Patios You'll Want","16 Affordable Walls Done Well","21 Vintage Bookshelves to Recreate","+10 Warm Mantels Styled Right","24 Elegant Tables You'll Like","11 Clever Laundries Made Simple","+25 Inviting Bedrooms Worth Trying","13 Scandinavian Nurseries to Save","23 Stunning Walls You'll Love","+20 Relaxing Nooks Done Right","15 Timeless Fireplaces Worth Saving","26 Coastal Porches to Admire","+15 Sleek Pantries Made Easy","31 Festive Tablescapes You'll Adore","19 Dreamy Balconies Worth Stealing","+20 Serene Suites Done Right","17 Moody Offices to Copy","+25 Farmhouse Mudrooms Worth Saving","22 Bright Sunrooms Done Well","14 Plush Rugs You'll Want","+15 Airy Lofts Made Simple","28 Sleek Vanities to Try","19 Rustic Closets Worth Copying","+30 Cozy Basements You'll Love","16 Chic Hallways Done Right","24 Modern Gazebos to Steal","+12 Warm Lighting Worth Saving","21 Vintage Mirrors Styled Right","18 Neat Drawers Made Easy","+20 Soft Curtains You'll Adore","13 Bold Ceilings to Recreate","27 Minimalist Shelves Worth Trying","+15 Luxe Bedding You'll Like","20 Coastal Kitchens Done Right","11 Tiny Balconies Made Simple","+25 Aesthetic Corners to Copy","29 Glamorous Foyers Worth Saving","15 Eclectic Galleries You'll Love","+18 Peaceful Gardens Done Well","23 Stylish Bars to Try","19 Charming Cottages Worth Stealing"],"craft":["+15 Easy Shelves to Build","12 Cheap Planters You'll Love","20 Simple Headboards Made Easy","+10 Clever Organizers Worth Making","18 Rustic Signs to Try","14 Cute Wreaths You'll Adore","+25 Genius Hacks Done Right","16 Quick Candles Made Simple","22 Pretty Vases to Copy","+15 Creative Mirrors Worth Trying","19 Fun Coasters You'll Like","11 Smart Racks Built Easy","+30 Budget Crafts You'll Love","17 Stylish Lamps to Recreate","24 Neat Baskets Made Simple","+15 Painted Pots Worth Saving","13 Macrame Hangings to Try","21 Wooden Trays Done Well","+20 Fabric Pillows You'll Want","15 Recycled Jars Made Easy","28 Wall Hangings to Steal","+12 Outdoor Benches Built Right","16 Desk Organizers You'll Adore","23 Terracotta Crafts Worth Copying","+15 Pallet Projects to Save","19 Woven Rugs Made Simple","+25 Chic Frames You'll Love","14 Clay Bowls Worth Trying","22 Wooden Crates Done Right","+10 Easy Curtains to Sew","18 Painted Furniture Worth Saving","26 Cute Keychains You'll Like","+15 Rustic Frames Built Well","12 Simple Ottomans to Copy","20 Floral Garlands Made Easy","+30 Clever Upcycles You'll Adore","17 Resin Trays Worth Stealing","24 Stenciled Walls Done Right","+15 Cozy Blankets to Knit","11 Mini Greenhouses Built Easy","29 Vintage Boxes Worth Copying","+20 Modern Planters You'll Want","16 Bead Chandeliers to Recreate","21 Rope Baskets Made Simple","+15 Painted Tiles Worth Saving","13 Leather Pulls Done Well","27 Holiday Ornaments You'll Love","+18 Garden Trellises to Try","25 Decorative Ladder Worth Making","14 Felt Crafts Made Easy"],"food":["Creamy Garlic Pasta You'll Love","Crispy Baked Chicken to Copy","Easy Chocolate Brownies Worth Saving","Spicy Shrimp Tacos Done Right","Fluffy Banana Pancakes to Try","Cheesy Potato Soup You'll Adore","Tender Beef Stew Made Easy","Crunchy Apple Crisp Worth Copying","Juicy Grilled Burgers to Steal","Sweet Berry Smoothies You'll Want","Savory Mushroom Risotto Done Well","Golden French Toast to Recreate","Fresh Greek Salad Tossed Right","Rich Pumpkin Bread You'll Like","Zesty Lemon Bars Made Simple","Hearty Lentil Curry Worth Trying","Sticky Honey Wings to Save","Melty Grilled Cheese You'll Love","Soft Cinnamon Rolls Done Right","Tangy Pulled Pork Worth Saving","Crispy Roasted Potatoes to Admire","Classic Banana Bread Made Easy","Loaded Nacho Fries You'll Adore","Warm Peach Cobbler Worth Stealing","Garlic Butter Salmon Done Right","Spicy Chicken Enchiladas to Copy","Creamy Tomato Soup Worth Saving","Chewy Oatmeal Cookies You'll Love","Crispy Fish Tacos Made Simple","Savory Breakfast Casserole Done Well","Sweet Strawberry Shortcake to Try","Rich Beef Lasagna Worth Copying","Zesty Cilantro Rice Made Easy","Fluffy Blueberry Muffins You'll Adore","Tender Pork Chops Cooked Right","Crunchy Granola Bars Worth Saving","Juicy Meatball Subs to Steal","Creamy Alfredo Sauce Made Simple","Golden Fried Rice You'll Like","Fresh Caprese Salad Done Right","Warm Apple Pie Worth Trying","Spicy Buffalo Dip to Copy","Soft Sugar Cookies You'll Want","Hearty Chili Con Carne Done Well","Crispy Hash Browns Made Easy","Sweet Lemon Tart Worth Saving","Savory Stuffed Peppers to Recreate","Melty Spinach Dip You'll Love","Rich Fudge Cake Done Right","Tangy Coleslaw Salad Made Simple"],"beauty":["+25 Classy Nails to Copy","30 Trendy Manicures You'll Love","+15 Cute Updos Worth Saving","22 Elegant Tips Done Right","15 Simple Braids to Try","+25 Chic Makeup You'll Adore","19 Minimalist Nails Made Easy","24 Glamorous Curls Worth Copying","+15 Aesthetic Nails to Recreate","21 Bold Lipsticks You'll Want","28 Pretty Ponytails Made Simple","+10 Luxury Acrylics Worth Trying","23 Festive Nails to Steal","20 Subtle Glows You'll Like","+15 Edgy Eyeliner Done Right","26 Soft Waves Worth Saving","12 Dainty Nails to Save","+25 Stunning Lashes You'll Love","13 Fresh Manicures Done Well","25 Sparkly Tips Made Easy","+15 Clean Nails to Copy","31 Cozy Nails You'll Adore","19 Artistic Nails Worth Stealing","+20 Glossy Lips Done Right","15 Vibrant Manicures You'll Want","+15 Sleek Buns Worth Saving","24 Pastel Nails Made Simple","18 Smokey Eyes You'll Love","+30 Cute Hairstyles to Try","22 Natural Blush Done Well","14 French Tips Worth Copying","+15 Chrome Nails You'll Adore","27 Messy Buns Made Easy","16 Velvet Nails to Recreate","+20 Dewy Skin Worth Trying","29 Ombre Nails You'll Like","11 Shimmer Shadows Done Right","+25 Floral Nails Worth Saving","20 Half Updos Made Simple","17 Matte Nails to Copy","+15 Bold Brows You'll Love","23 Coffin Nails Worth Stealing","19 Beach Waves Done Well","+30 Gel Nails Made Easy","15 Neutral Shadows You'll Want","26 Almond Nails Worth Copying","+12 Glowy Highlighters You'll Adore","21 Swirl Nails to Try","18 Polished Looks Done Right","+25 Short Nails Worth Saving"],"fashion":["+25 Chic Outfits to Copy","18 Casual Looks You'll Love","+15 Minimalist Wardrobes Worth Saving","22 Trendy Jackets Done Right","14 Classy Dresses to Try","+30 Cute Sweaters You'll Adore","19 Effortless Styles Made Easy","24 Vintage Coats Worth Copying","+12 Sleek Boots to Steal","20 Cozy Cardigans You'll Want","16 Elegant Skirts Done Well","+25 Street Styles to Recreate","21 Preppy Blazers Styled Right","13 Boho Tops You'll Like","+15 Edgy Denims Made Simple","28 Aesthetic Bags Worth Trying","17 Summer Fits to Save","+20 Timeless Trenches You'll Love","23 Monochrome Looks Done Right","11 Dainty Rings Worth Saving","+25 Layered Necklaces to Admire","15 Sporty Sets Made Easy","31 Festive Gowns You'll Adore","+18 Neutral Trousers Worth Stealing","26 Workwear Outfits Done Right","19 Cozy Scarves to Copy","+20 Oversized Tees Worth Saving","27 Flattering Jeans Done Well","14 Plush Robes You'll Want","+15 Airy Linens Made Simple","29 Sleek Heels to Try","18 Rustic Flannels Worth Copying","+30 Stylish Hats You'll Love","16 Chic Belts Done Right","24 Modern Jumpsuits to Steal","+12 Warm Knits Worth Saving","21 Vintage Sunglasses Styled Right","15 Neat Caps Made Easy","+20 Soft Loungewear You'll Adore","13 Bold Prints to Recreate","25 Minimalist Watches Worth Trying","+15 Luxe Shawls You'll Like","22 Coastal Linen Done Right","11 Tiny Purses Made Simple","+28 Aesthetic Sneakers to Copy","30 Glamorous Earrings Worth Saving","17 Eclectic Vests You'll Love","+18 Peaceful Pajamas Done Well","23 Stylish Loafers to Try","19 Charming Sundresses Worth Stealing"],"travel":["+15 Hidden Beaches to Visit","12 Cozy Cabins You'll Love","20 Scenic Hikes Made Easy","+10 Dreamy Islands Worth Saving","18 Historic Towns to Try","14 Cute Cafes You'll Adore","+25 Epic Roadtrips Done Right","16 Quiet Villages Made Simple","22 Pretty Lakes to Copy","+15 Secret Spots Worth Trying","19 Fun Markets You'll Like","11 Smart Packing Done Well","+30 Budget Trips You'll Love","17 Stylish Hotels to Recreate","24 Neat Itineraries Made Simple","+15 Sunny Resorts Worth Saving","13 Mountain Retreats to Try","21 Wooden Lodges Done Well","+20 Coastal Drives You'll Want","15 Tropical Escapes Made Easy","28 City Breaks to Steal","+12 Outdoor Camps Built Right","16 Desert Glamping You'll Adore","23 European Streets Worth Copying","+15 Solo Trips to Save","19 Romantic Getaways Made Simple","+25 Chic Airbnbs You'll Love","14 Crystal Lagoons Worth Trying","22 Ancient Ruins Done Right","+10 Easy Cruises to Book","18 Lush Forests Worth Saving","26 Cute Hostels You'll Like","+15 Rustic Farms Visited Well","12 Simple Staycations to Copy","20 Floral Gardens Made Easy","+30 Clever Hacks You'll Adore","17 Snowy Chalets Worth Stealing","24 Cobblestone Alleys Done Right","+15 Cozy Trains to Ride","11 Mini Vacations Planned Easy","29 Vintage Castles Worth Copying","+20 Modern Museums You'll Want","16 Sunset Viewpoints to Recreate","21 Island Hopping Made Simple","+15 Painted Towns Worth Saving","13 Scenic Trains Done Well","27 Holiday Markets You'll Love","+18 Garden Villas to Try","25 Decorative Bridges Worth Visiting","14 Weekend Trips Made Easy"],"fitness":["+15 Quick Workouts to Try","20 Morning Stretches You'll Love","+12 Calming Habits Worth Saving","18 Simple Pilates Done Right","14 Gentle Yoga to Copy","+25 Healthy Routines You'll Adore","16 Easy Core Made Simple","22 Toning Moves Worth Copying","+10 Mindful Walks to Steal","19 Restful Nights You'll Want","15 Strong Glutes Done Well","+30 Fitness Tips to Recreate","21 Daily Affirmations Styled Right","13 Deep Breaths You'll Like","+15 Clean Habits Made Simple","24 Posture Fixes Worth Trying","17 Ab Circuits to Save","+20 Peaceful Mornings You'll Love","23 Cardio Drills Done Right","11 Desk Stretches Worth Saving","+25 Barre Exercises to Admire","15 Energy Boosters Made Easy","31 Bedtime Rituals You'll Adore","+18 Lower Body Worth Stealing","26 Arm Workouts Done Right","19 Cozy Meditations to Copy","+20 Slow Mornings Worth Saving","27 Upper Body Done Well","14 Plush Mats You'll Want","+15 Airy Walks Made Simple","29 Sleek Dumbbells to Try","18 Rustic Retreats Worth Copying","+30 Healthy Swaps You'll Love","16 Chic Activewear Done Right","24 Modern Gyms to Steal","+12 Warm Baths Worth Saving","21 Holistic Teas Brewed Right","15 Neat Trackers Made Easy","+20 Soft Flows You'll Adore","13 Bold Goals to Recreate","25 Minimalist Gyms Worth Trying","+15 Luxe Spas You'll Like","22 Coastal Runs Done Right","11 Tiny Habits Made Simple","+28 Aesthetic Journals to Copy","30 Gratitude Prompts Worth Saving","17 Restorative Poses You'll Love","+18 Peaceful Mindsets Done Well","23 Stylish Bottles to Try","19 Charming Walks Worth Stealing"],"wedding":["+25 Dreamy Weddings to Copy","30 Chic Centerpieces You'll Love","+15 Cute Favors Worth Saving","22 Elegant Cakes Done Right","15 Simple Bouquets to Try","+25 Rustic Venues You'll Adore","19 Minimalist Invites Made Easy","24 Glamorous Arches Worth Copying","+15 Aesthetic Tables to Recreate","21 Bold Palettes You'll Want","28 Pretty Dresscodes Made Simple","+10 Luxury Rings Worth Trying","23 Festive Parties to Steal","20 Subtle Lights You'll Like","+15 Edgy Suits Done Right","26 Soft Veils Worth Saving","12 Dainty Corsages to Save","+25 Stunning Gowns You'll Love","13 Fresh Florals Done Well","25 Sparkly Sendoffs Made Easy","+15 Clean Menus to Copy","31 Cozy Showers You'll Adore","19 Artistic Signs Worth Stealing","+20 Glossy Balloons Done Right","15 Vibrant Themes You'll Want","+15 Sleek Aisles Worth Saving","24 Pastel Bridesmaids Made Simple","18 Romantic Candles You'll Love","+30 Cute Cocktails to Try","22 Natural Garlands Done Well","14 French Pastries Worth Copying","+15 Vintage Cars You'll Adore","27 Garden Parties Made Easy","16 Velvet Linens to Recreate","+20 Intimate Dinners Worth Trying","29 Boho Tents You'll Like","11 Shimmer Backdrops Done Right","+25 Floral Crowns Worth Saving","20 Half Updos Made Simple","17 Matte Plates to Copy","+15 Bold Cocktails You'll Love","23 Beach Ceremonies Worth Stealing","19 Fairy Lights Done Well","+30 Reception Games Made Easy","15 Neutral Napkins You'll Want","26 Bridesmaid Gifts Worth Copying","+12 Glowy Lanterns You'll Adore","21 Photo Booths to Try","18 Polished Glasses Done Right","+25 Bridal Shoes Worth Saving"],"parenting":["+15 Fun Crafts to Try","12 Easy Games You'll Love","20 Cute Playrooms Made Easy","+10 Clever Hacks Worth Saving","18 Simple Snacks to Copy","14 Cozy Bedrooms You'll Adore","+25 Sensory Bins Done Right","16 Quiet Activities Made Simple","22 Pretty Nurseries to Steal","+15 Outdoor Toys Worth Trying","19 Smart Routines You'll Like","11 Neat Closets Done Well","+30 Toddler Meals You'll Love","17 Stylish Strollers to Recreate","24 Creative Books Made Simple","+15 Rainy Games Worth Saving","13 Learning Cards to Try","21 Wooden Toys Done Well","+20 Family Traditions You'll Want","15 Bedtime Stories Made Easy","28 Birthday Themes to Steal","+12 Backyard Swings Built Right","16 School Lunches You'll Adore","23 Pastel Cribs Worth Copying","+15 Baby Names to Save","19 Travel Kits Made Simple","+25 Chic Outfits You'll Love","14 Reading Corners Worth Trying","22 Science Experiments Done Right","+10 Easy Chorecharts to Print","18 Painted Rocks Worth Saving","26 Cute Hairstyles You'll Like","+15 Rustic Teepees Built Well","12 Simple Puzzles to Copy","20 Holiday Traditions Made Easy","+30 Clever Organizers You'll Adore","17 Baby Showers Worth Stealing","24 Chalkboard Walls Done Right","+15 Cozy Blankets to Sew","11 Mini Kitchens Built Easy","29 Vintage Dolls Worth Copying","+20 Modern Highchairs You'll Want","16 Study Desks to Recreate","21 Toy Baskets Made Simple","+15 Painted Rooms Worth Saving","13 Sensory Bottles Done Well","27 Halloween Costumes You'll Love","+18 Garden Playhouses to Try","25 Decorative Mobiles Worth Making","14 Felt Busyboards Made Easy"],"garden":["+15 Easy Houseplants to Grow","12 Lush Gardens You'll Love","20 Small Patios Made Easy","+10 Clever Planters Worth Saving","18 Hardy Succulents to Try","14 Cute Terrariums You'll Adore","+25 Raised Beds Done Right","16 Indoor Herbs Made Simple","22 Pretty Flowers to Copy","+15 Shade Plants Worth Trying","19 Fun Veggies You'll Like","11 Smart Trellises Built Easy","+30 Budget Borders You'll Love","17 Stylish Pots to Recreate","24 Neat Pathways Made Simple","+15 Hanging Baskets Worth Saving","13 Fragrant Roses to Try","21 Wooden Decks Done Well","+20 Backyard Ponds You'll Want","15 Balcony Gardens Made Easy","28 Vertical Walls to Steal","+12 Outdoor Fountains Built Right","16 Fairy Gardens You'll Adore","23 Tropical Leaves Worth Copying","+15 Compost Bins to Save","19 Woven Planters Made Simple","+25 Chic Greenhouses You'll Love","14 Clay Pots Worth Trying","22 Stone Walkways Done Right","+10 Easy Perennials to Plant","18 Flowering Shrubs Worth Saving","26 Cute Cacti You'll Like","+15 Rustic Arbors Built Well","12 Simple Ferns to Copy","20 Blooming Bulbs Made Easy","+30 Clever Hacks You'll Adore","17 Edible Flowers Worth Stealing","24 Gravel Yards Done Right","+15 Cozy Firepits to Build","11 Mini Ponds Built Easy","29 Vintage Wheelbarrows Worth Copying","+20 Modern Pergolas You'll Want","16 Herb Spirals to Recreate","21 Mulch Beds Made Simple","+15 Painted Stones Worth Saving","13 Climbing Vines Done Well","27 Autumn Mums You'll Love","+18 Garden Benches to Try","25 Decorative Birdbaths Worth Making","14 Moss Gardens Made Easy"]};
  function RG(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const tidy = s => s.replace(/\s+/g, ' ').trim();

  const NR = [
    ['parenting', /\b(kids?|child|children|toddlers?|babys?|babies|parent\w*|moms?|busyboards?|playroom|preschool|school|bedtime|sensory|toys?)\b/i],
    ['garden', /garden|plant|flower|herb|veggie|succulent|cact|raised bed|pergola|compost|mulch|perennial|shrub|fern|trellis|backyard|lawn|birdbath|firepit/i],
    ['beauty', /nail|manicure|makeup|skincare|hair|lash|lip|braid|beauty|updo|ponytail|acrylic/i],
    ['food', /recipe|dinner|lunch|breakfast|dessert|cake|cookie|soup|salad|meal|snack|bread|pasta|chicken|drink|cocktail|food|bake|casserole|crockpot|pie|sauce|dip|tacos?|burger|smoothie|muffin|brownie|cobbler|stew|curry|pancake/i],
    ['wedding', /wedding|bridal|bride|bridesmaid|reception|engagement|party|shower|birthday/i],
    ['fitness', /workout|exercise|fitness|gym|pilates|yoga|stretch|cardio|wellness|self care|sleep|meditation|healthy|habit/i],
    ['fashion', /outfit|fashion|dress|jeans|wardrobe|coat|shoe|capsule|style|sweater|jacket|handbag|boots/i],
    ['travel', /travel|trip|vacation|destination|getaway|beach|visit|places to|road trip|hike|camping|island/i],
    ['craft', /craft|diy|project|sewing|knit|crochet|clay|paper|macrame|ornament|wreath|upcycle|resin/i],
    ['home', /bed|room|kitchen|bath|decor|home|house|porch|patio|entry|furniture|living|basement|closet|wall|shelf|organiz|apartment|nursery|office|nook|storage|table|mantel|tree|lighting|rug|curtain/i]
  ];
  const nicheOf = s => { for (const [n, re] of NR) if (re.test(s)) return n; return 'generic'; };

  /* adjectives that make sense in front of almost any keyword (taken from the master list) + a few per niche */
  const GEN = 'Cozy Modern Minimalist Chic Simple Easy Clever Cute Pretty Creative Fun Smart Neat Stylish Elegant Charming Fresh Stunning Classy Trendy Timeless Warm Budget Quick Classic Genius Casual Effortless Aesthetic'.split(' ');
  const ADJ = {
    home: ['Cozy', 'Modern', 'Minimalist', 'Chic', 'Rustic', 'Neutral', 'Aesthetic', 'Luxury', 'Boho', 'Affordable', 'Vintage', 'Warm', 'Airy', 'Plush', 'Coastal', 'Inviting', 'Timeless', 'Elegant', 'Bright', 'Peaceful', 'Charming'],
    craft: ['Easy', 'Cheap', 'Simple', 'Clever', 'Cute', 'Genius', 'Quick', 'Pretty', 'Creative', 'Fun', 'Smart', 'Neat', 'Budget', 'Stylish', 'Colorful'],
    food: ['Creamy', 'Crispy', 'Easy', 'Spicy', 'Fluffy', 'Cheesy', 'Tender', 'Crunchy', 'Juicy', 'Sweet', 'Savory', 'Golden', 'Rich', 'Zesty', 'Hearty', 'Sticky', 'Melty', 'Soft', 'Tangy', 'Loaded', 'Fresh', 'Warm', 'Classic', 'Chewy', 'Healthy', 'Simple', 'Quick'],
    beauty: ['Classy', 'Trendy', 'Cute', 'Elegant', 'Simple', 'Chic', 'Minimalist', 'Glamorous', 'Aesthetic', 'Bold', 'Pretty', 'Luxury', 'Dainty', 'Edgy', 'Glossy', 'Glowy', 'Matte', 'Subtle', 'Festive', 'Sparkly', 'Soft', 'Fresh', 'Polished', 'Dewy', 'Chrome'],
    fashion: ['Chic', 'Casual', 'Minimalist', 'Trendy', 'Classy', 'Cute', 'Effortless', 'Vintage', 'Sleek', 'Cozy', 'Elegant', 'Stylish', 'Preppy', 'Polished', 'Layered', 'Timeless', 'Bold', 'Soft', 'Neutral'],
    travel: ['Hidden', 'Cozy', 'Scenic', 'Dreamy', 'Historic', 'Cute', 'Epic', 'Quiet', 'Pretty', 'Secret', 'Fun', 'Smart', 'Charming', 'Romantic', 'Peaceful', 'Stunning', 'Budget', 'Easy', 'Magical'],
    fitness: ['Quick', 'Simple', 'Gentle', 'Healthy', 'Easy', 'Mindful', 'Strong', 'Calming', 'Relaxing', 'Restful', 'Fun', 'Smart', 'Effective', 'Daily', 'Energizing', 'Peaceful'],
    wedding: ['Dreamy', 'Chic', 'Cute', 'Elegant', 'Simple', 'Rustic', 'Minimalist', 'Glamorous', 'Aesthetic', 'Bold', 'Pretty', 'Luxury', 'Romantic', 'Timeless', 'Classic', 'Charming', 'Boho', 'Festive', 'Budget'],
    parenting: ['Fun', 'Easy', 'Cute', 'Clever', 'Simple', 'Cozy', 'Sensory', 'Quiet', 'Pretty', 'Smart', 'Neat', 'Creative', 'Quick', 'Budget', 'Playful', 'Colorful'],
    garden: ['Easy', 'Lush', 'Small', 'Clever', 'Hardy', 'Cute', 'Pretty', 'Fun', 'Smart', 'Fragrant', 'Flowering', 'Blooming', 'Cozy', 'Charming', 'Natural', 'Budget', 'Simple', 'Colorful'],
    generic: []
  };
  /* the endings of the master list (always two words) */
  const SUF = ["Worth Saving", "Done Right", "You'll Love", "Made Easy", "Made Simple", "You'll Adore", "to Try", "Done Well", "to Copy", "Worth Copying", "You'll Want", "to Recreate", "You'll Like", "Worth Trying", "to Steal", "Worth Stealing", "to Save"];
  const SUF_N = {
    home: ['Styled Right', 'to Admire'], craft: ['Worth Making'], beauty: ['to Admire'], fashion: ['Styled Right', 'to Admire'],
    travel: ['to Admire'], wedding: ['Styled Right', 'to Admire'], parenting: ['Worth Making'], garden: ['to Admire']
  };
  const BUILD = /shelf|shelves|bench|planter|trellis|\bbeds?\b|\brack|frame|\btables?\b|\bbox|\bdeck|arbor|pergola|firepit|greenhouse|pond|fountain|organizer|stand|desk|headboard|bin|crate|cabinet|ladder|swing|fence|walkway|pathway/i;
  const ALLADJ = new Set([].concat(GEN, ...Object.values(ADJ)).map(a => a.toLowerCase()));

  const REC_KEY = 'pg_recent_titles37';
  const recents = () => { try { return JSON.parse(lsGet(REC_KEY) || '[]'); } catch (e) { return []; } };
  const keyOf = t => aiNorm(String(t).replace(AI_NUMRE, ''));
  function remember(list) {
    const a = recents(), have = new Set(a.map(keyOf));
    list.forEach(t => { if (t && !have.has(keyOf(t))) { a.push(t); have.add(keyOf(t)); } });
    lsSet(REC_KEY, JSON.stringify(a.slice(-120)));
  }
  const isPlural = kw => { const w = kw.split(' ').pop().toLowerCase().replace(/[^a-z]/g, ''); return AI_PLURAL.test(kw) || AI_NOUN.has(w) || (/s$/.test(w) && !/ss$/.test(w)); };
  const tailWords = (t, kn) => { const i = t.toLowerCase().indexOf(kn.toLowerCase()); if (i < 0) return 99; return t.slice(i + kn.length).replace(/[():,\-]/g, ' ').trim().split(/\s+/).filter(Boolean).length; };

  const _off = aiOffline;
  aiOffline = function (src, seed, count, plan) {
    count = count || 5;
    const { kw, num } = aiKw(src);
    if (/^(how|why|what|when|where)\b/i.test(kw)) return _off(src, seed, count, plan);
    const nic = nicheOf(kw + ' ' + src), r = RG(aiHash(kw) + (seed || 0) * 7919 + Date.now() % 1e6 + Math.floor(Math.random() * 1e6));
    /* food titles name a dish ("Creamy Garlic Pasta You'll Love"); everything else is a plural list ("Cozy Living Rooms") */
    const kn = (nic === 'food' || isPlural(kw)) ? kw : kw + ' Ideas';
    const nums = plan || aiNumPlan(num, seed, count + 4, kw), kl = kw.toLowerCase(), avoid = new Set(recents().map(keyOf));
    const pool = (ADJ[nic] && ADJ[nic].length ? ADJ[nic] : GEN);
    const adjs = [...new Set(pool)].filter(a => !kl.includes(a.toLowerCase()));
    let sufs = SUF.concat(SUF_N[nic] || []);
    if (BUILD.test(kw)) sufs = sufs.concat(['Built Easy', 'Built Right', 'Built Well', 'to Build']);
    if (nic === 'food' && !/\b(recipes?|ideas)\s*$/i.test(kw)) sufs = sufs.concat(['Cooked Right']);
    const words = kw.split(/\s+/), kwWords = words.length, startsAdj = ALLADJ.has(words[0].toLowerCase()), wantAdj = !startsAdj && kwWords <= (nic === 'food' ? 2 : 3) && adjs.length;
    const out = [], seen = new Set(), usedA = new Set(), usedS = new Set();
    for (let tries = 0; out.length < count && tries < 1600; tries++) {
      const strict = tries < 500;
      let A = wantAdj && (r() < .94) ? pick(r, adjs) : '', S = pick(r, sufs);
      if ((A === 'Easy' && S === 'Made Easy') || (A === 'Simple' && S === 'Made Simple')) continue;
      if (strict && ((A && usedA.has(A)) || usedS.has(S))) continue;
      const N = nums ? nums[out.length % nums.length] + ' ' : '';
      const t = tidy(N + A + ' ' + kn + ' ' + S).replace(/\b(\w+) \1\b/gi, '$1'), k = keyOf(t);
      if (t.length > 100 || !aiHas(t, kw) || tailWords(t, kn) > 2 || seen.has(k) || (avoid.has(k) && tries < 900)) continue;
      seen.add(k); out.push(t); if (A) usedA.add(A); usedS.add(S);
      if (usedS.size >= sufs.length) usedS.clear();
      if (usedA.size >= adjs.length) usedA.clear();
    }
    if (out.length < count) return out.concat(_off(src, seed, count - out.length, plan)).slice(0, count);
    return out;
  };

  /* AI prompt: the same pattern + real examples of the niche */
  const _prompt = aiPrompt;
  aiPrompt = function (src, kw, count) {
    let p = _prompt.apply(this, arguments);
    const nic = nicheOf(kw + ' ' + src), r = RG(Date.now() % 1e9 + 17), all = [].concat(...Object.values(EX));
    const ex = shuffle(r, EX[nic] && EX[nic].length ? EX[nic] : all).slice(0, 10).map(t => '"' + String(t).replace(AI_NUMRE, '') + '"').join(' | ');
    const style = '\nTitle style to copy: short and punchy, 4 to 8 words: [the number if one is required] + one adjective + the keyword phrase + a short ending of exactly two words. Endings to use (a different one in every title): "You\'ll Love", "to Copy", "Worth Saving", "Done Right", "Made Easy", "Made Simple", "to Try", "Worth Trying", "to Steal", "You\'ll Adore", "Done Well", "Worth Copying", "to Recreate", "You\'ll Want", "You\'ll Like", "Worth Stealing", "to Save". Examples of the style (their numbers removed, their topics are only examples): ' + ex + '. Do not copy these examples; write titles for the keyword phrase.';
    p = p.replace('\n- "title":', style + '\n- "title":').replace('40 to 70 characters', '25 to 65 characters');
    return p;
  };
  const _run = aiRun;
  aiRun = async function () { await _run.apply(this, arguments); try { remember(aiItems.map(i => i.t)); } catch (e) { /* ignore */ } };

  /* ================= 2. adjust a photo inside its grid cell ================= */
  let curPin = null, calls = new Map(), rec = false;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const _cover = cover;
  cover = function (c, im, x, y, w, h) {
    const p = curPin;
    if (!p || !p.list || !im) return _cover(c, im, x, y, w, h);
    const n = p.list.length;
    if (n > 1 && w >= W - 1 && h >= H * .6) return _cover(c, im, x, y, w, h);       /* a full-pin backdrop, not a grid cell */
    const idx = []; for (let i = 0; i < n; i++) if (p.list[i] === im) idx.push(i);
    if (!idx.length) return _cover(c, im, x, y, w, h);
    const used = calls.get(im) || 0; calls.set(im, used + 1);
    const k = idx[used % idx.length], a = p.adj && p.adj[k], iw = im.width, ih = im.height;
    if (rec && iw && ih) {
      try {
        const m = c.getTransform(), pts = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([px, py]) => [m.a * px + m.c * py + m.e, m.b * px + m.d * py + m.f]);
        const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
        const R = { k, x: x0, y: y0, w: Math.max(...xs) - x0, h: Math.max(...ys) - y0, cw: w, ch: h, iw, ih };
        const old = p.cellRects.findIndex(q => q.k === k); if (old >= 0) p.cellRects[old] = R; else p.cellRects.push(R);
      } catch (e) { /* ignore */ }
    }
    if (!a || !iw || !ih || (!(a.z > 1) && (a.fx == null || a.fx === .5) && (a.fy == null || a.fy === .5))) return _cover(c, im, x, y, w, h);
    const z = clamp(+a.z || 1, 1, 4), s = Math.max(w / iw, h / ih) * z, dw = iw * s, dh = ih * s, fx = a.fx == null ? .5 : a.fx, fy = a.fy == null ? .5 : a.fy;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.drawImage(im, x + (w - dw) * fx, y + (h - dh) * fy, dw, dh);
    c.restore();
  };
  const _draw = draw;
  draw = function (p, cv, oo) {
    const pv = curPin, pc = calls, pr = rec;
    curPin = (p && p.cv) ? p : null; calls = new Map(); rec = !!curPin && ((cv || p.cv).width === W);
    if (rec) p.cellRects = [];
    try { return _draw.apply(this, arguments); } finally { curPin = pv; calls = pc; rec = pr; }
  };
  /* a replaced photo starts centered; a new photo count / design with another grid forgets the old adjustments */
  const _setCell = setCell;
  setCell = function (p, k, im) { if (p.adj && p.adj[k]) { delete p.adj[k]; tidyAdj(p); } return _setCell.apply(this, arguments); };
  const _applyTplPin = applyTplPin;
  applyTplPin = function (p, t) { if (t && t.grid !== p.list.length) p.adj = null; return _applyTplPin.apply(this, arguments); };
  const _adaptGrid = adaptGrid;
  adaptGrid = function () { const n = +$('grid').value; pins.forEach(p => { if (p.adj && p.list.length !== n) p.adj = null; }); return _adaptGrid.apply(this, arguments); };
  function tidyAdj(p) { if (p.adj && !Object.keys(p.adj).length) p.adj = null; }

  const st = document.createElement('style');
  st.textContent =
    '.adjb{position:absolute;top:8px;left:84px;width:30px;height:30px;border-radius:50%;border:0;background:rgba(0,0,0,.7);color:#fff;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center;transition:background .15s,transform .12s}' +
    '.adjb:hover{background:var(--accent);transform:scale(1.1)}.adjb.has{background:var(--accent)}' +
    '.adjb svg{width:16px;height:16px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '#adjCv{cursor:move;touch-action:none}.adjhint{font-size:12px;color:var(--muted);margin:6px 0}' +
    '.adjzoom{display:flex;align-items:center;gap:8px;margin:8px 0}.adjzoom input{flex:1}';
  document.head.append(st);

  const ov = document.createElement('div');
  ov.className = 'ov'; ov.id = 'adj'; ov.hidden = true;
  ov.innerHTML = '<div class="edbox"><div class="edcanvas"><canvas id="adjCv" width="1000" height="1778"></canvas></div><div class="edpanel">' +
    '<h3>Adjust photos</h3><div class="status" id="adjInfo">Click a photo on the pin</div>' +
    '<div class="adjhint">Click a photo, then drag it to move it inside its cell. Mouse wheel or the slider zooms. Arrow keys nudge the photo.</div>' +
    '<label class="h">Zoom <span class="mut" id="adjZv">100%</span></label>' +
    '<div class="adjzoom"><button class="btn sec" id="adjMinus" style="flex:0 0 46px;padding:6px" type="button">\u2212</button><input type="range" id="adjZ" min="1" max="4" step="0.05" value="1"><button class="btn sec" id="adjPlus" style="flex:0 0 46px;padding:6px" type="button">+</button></div>' +
    '<div class="row" style="margin-top:10px"><button class="btn sec" id="adjCenter" style="padding:8px" type="button">Center this photo</button><button class="btn sec" id="adjReset" style="padding:8px" type="button">Reset this photo</button></div>' +
    '<div class="row" style="margin-top:10px"><button class="btn sec" id="adjResetAll" style="padding:8px" type="button">Reset all photos</button><button class="btn" id="adjDone" style="padding:8px" type="button">Done</button></div>' +
    '<div class="adjhint" id="adjNone" hidden>This design has no photo cells that can be adjusted (outfit boards and product boards use cut-outs).</div>' +
    '</div></div>';
  document.body.append(ov);

  const A = { p: null, k: -1, drag: null, raf: 0, cardT: 0 };
  const cellOf = k => (A.p && A.p.cellRects || []).find(r => r.k === k);
  const adjOf = k => { const a = (A.p.adj && A.p.adj[k]) || {}; return { z: a.z || 1, fx: a.fx == null ? .5 : a.fx, fy: a.fy == null ? .5 : a.fy }; };
  function setAdj(k, a) {
    const p = A.p; p.adj = p.adj || {};
    if (a.z <= 1.001 && Math.abs(a.fx - .5) < .001 && Math.abs(a.fy - .5) < .001) delete p.adj[k];
    else p.adj[k] = { z: +a.z.toFixed(3), fx: +a.fx.toFixed(4), fy: +a.fy.toFixed(4) };
    tidyAdj(p);
  }
  function paint() {
    A.raf = 0;
    const p = A.p; if (!p) return;
    const cv = $('adjCv'); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    draw(p, cv);
    const c = cv.getContext('2d'), rs = p.cellRects || [];
    c.save(); c.lineWidth = 3; c.setLineDash([18, 12]); c.strokeStyle = 'rgba(255,255,255,.9)';
    rs.forEach(r => { if (r.k !== A.k) c.strokeRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4); });
    const s = cellOf(A.k);
    if (s) { c.setLineDash([]); c.lineWidth = 8; c.strokeStyle = '#19b5ff'; c.strokeRect(s.x + 4, s.y + 4, s.w - 8, s.h - 8); }
    c.restore();
    $('adjNone').hidden = rs.length > 0;
    const on = !!s, a = on ? adjOf(A.k) : { z: 1 };
    ['adjZ', 'adjMinus', 'adjPlus', 'adjCenter', 'adjReset'].forEach(id => { $(id).disabled = !on; });
    $('adjZ').value = a.z; $('adjZv').textContent = Math.round(a.z * 100) + '%';
    $('adjInfo').textContent = on ? 'Photo ' + (A.k + 1) + ' of ' + p.list.length + ' selected' : (rs.length ? 'Click a photo on the pin' : 'Nothing to adjust');
    $('adjResetAll').disabled = !(p.adj && Object.keys(p.adj).length);
    clearTimeout(A.cardT); A.cardT = setTimeout(() => { if (A.p === p) { draw(p); badge(p); } }, 250);   /* the small pin card follows after a short pause */
  }
  const refresh = () => { if (!A.raf) A.raf = requestAnimationFrame(paint); };
  function badge(p) { const b = p.el && p.el.querySelector('.adjb'); if (b) b.classList.toggle('has', !!(p.adj && Object.keys(p.adj).length)); }
  function openAdj(p) {
    A.p = p; A.k = -1; A.drag = null; ov.hidden = false;
    draw(p, $('adjCv')); const f = (p.cellRects || [])[0]; if (f && p.list.length === 1) A.k = f.k;
    paint();
  }
  function closeAdj() { const p = A.p; ov.hidden = true; A.p = null; A.drag = null; clearTimeout(A.cardT); cancelAnimationFrame(A.raf); A.raf = 0; if (p) { draw(p); badge(p); } }
  function hit(e) {
    const q = toPt($('adjCv'), e); let best = null;
    (A.p.cellRects || []).forEach(r => { if (q.x >= r.x && q.x <= r.x + r.w && q.y >= r.y && q.y <= r.y + r.h) best = r; });
    return { q, r: best };
  }
  $('adjCv').addEventListener('mousedown', e => {
    if (!A.p) return; const { q, r } = hit(e); if (!r) return;
    A.k = r.k; const a = adjOf(r.k); A.drag = { x: q.x, y: q.y, fx: a.fx, fy: a.fy, z: a.z }; e.preventDefault(); refresh();
  });
  window.addEventListener('mousemove', e => {
    if (!A.drag || !A.p) return; const r = cellOf(A.k); if (!r) return;
    const q = toPt($('adjCv'), e), d = A.drag, a = adjOf(A.k);
    const s = Math.max(r.cw / r.iw, r.ch / r.ih) * a.z, sx = r.iw * s - r.cw, sy = r.ih * s - r.ch;
    const fx = sx > 1 ? clamp(d.fx - (q.x - d.x) / sx, 0, 1) : a.fx, fy = sy > 1 ? clamp(d.fy - (q.y - d.y) / sy, 0, 1) : a.fy;
    setAdj(A.k, { z: a.z, fx, fy }); refresh();
  });
  window.addEventListener('mouseup', () => { A.drag = null; });
  function setZoom(z) { if (A.k < 0 || !A.p) return; const a = adjOf(A.k); setAdj(A.k, { z: clamp(z, 1, 4), fx: a.fx, fy: a.fy }); refresh(); }
  $('adjZ').addEventListener('input', () => setZoom(+$('adjZ').value));
  $('adjMinus').onclick = () => { if (A.k >= 0) setZoom(adjOf(A.k).z - .1); };
  $('adjPlus').onclick = () => { if (A.k >= 0) setZoom(adjOf(A.k).z + .1); };
  $('adjCv').addEventListener('wheel', e => {
    if (!A.p) return; e.preventDefault();
    const { r } = hit(e); if (r) A.k = r.k;
    if (A.k >= 0) setZoom(adjOf(A.k).z - e.deltaY * .002); else refresh();
  }, { passive: false });
  $('adjCenter').onclick = () => { if (A.k < 0) return; const a = adjOf(A.k); setAdj(A.k, { z: a.z, fx: .5, fy: .5 }); refresh(); };
  $('adjReset').onclick = () => { if (A.k < 0) return; setAdj(A.k, { z: 1, fx: .5, fy: .5 }); refresh(); };
  $('adjResetAll').onclick = () => { A.p.adj = null; refresh(); };
  $('adjDone').onclick = closeAdj;
  ov.addEventListener('mousedown', e => { if (e.target === ov) closeAdj(); });
  window.addEventListener('keydown', e => {
    if (ov.hidden || !A.p) return;
    if (e.key === 'Escape') { e.preventDefault(); closeAdj(); return; }
    const tg = e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || A.k < 0) return;
    const d = e.shiftKey ? .1 : .03, a = adjOf(A.k); let nx = a.fx, ny = a.fy;
    if (e.key === 'ArrowLeft') nx += d; else if (e.key === 'ArrowRight') nx -= d; else if (e.key === 'ArrowUp') ny += d; else if (e.key === 'ArrowDown') ny -= d; else return;
    e.preventDefault(); setAdj(A.k, { z: a.z, fx: clamp(nx, 0, 1), fy: clamp(ny, 0, 1) }); refresh();
  });

  /* the crop icon on every pin card (also on cards restored by autosave / undo) */
  const _addCard = addCard;
  addCard = function (p) {
    _addCard.apply(this, arguments);
    try {
      const cw = p.el && p.el.querySelector('.cw');
      if (cw && !cw.querySelector('.adjb')) {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'adjb'; b.title = 'Adjust the photos: move or zoom a photo inside its cell'; b.setAttribute('aria-label', 'Adjust the photos of this pin');
        b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M2 6h14a2 2 0 0 1 2 2v14"/></svg>';
        b.addEventListener('click', e => { e.stopPropagation(); openAdj(p); });
        cw.append(b); badge(p);
      }
    } catch (e) { /* ignore */ }
  };
  window.PinAdjust = { open: openAdj };
  window.PG37 = { ALLADJ: [...ALLADJ], nicheOf };
})();
