import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import ProductCard from "../components/ProductCard";
import {
  HiOutlineAdjustments, HiChevronDown, HiX, HiChevronLeft, HiChevronRight,
  HiOutlineUserGroup, HiOutlineRefresh, HiOutlineCube, HiOutlineShieldCheck
} from "react-icons/hi";

// ─── Category Cards ────────────────────────────────────
const categoryCards = [
  { label: "KITCHEN & BACKSPLASH", image: "https://www.roccia.com/cdn/shop/files/Cianni_Residence_-_Kitchen_Banner.jpg?v=1727103735&width=800", value: "KITCHEN" },
  { label: "BATHROOM & SHOWER", image: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=600&q=80", value: "BATHROOM" },
  { label: "WALL TILE", image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=600&q=80", value: "WALL" },
  { label: "FLOOR TILE", image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80", value: "FLOOR" },
];

// ─── Categories ───────────────────────────────────────
const categories = [
  { label: "All", value: null },
  { label: "Bathroom", value: "BATHROOM" },
  { label: "Kitchen", value: "KITCHEN" },
  { label: "Living Room", value: "LIVING ROOM" },
  { label: "Bedroom", value: "BEDROOM" },
  { label: "Floor", value: "FLOOR" },
  { label: "Wall", value: "WALL" },
  { label: "Outdoor", value: "OUTDOOR" },
  { label: "Parking", value: "PARKING" },
];

// ─── Filter options ────────────────────────────────────
const filterOptions = {
  Size: ['12x12"', '24x24"', '12x24"', '18x18"', '6x6"', '3x6"'],
  Finish: ["Matte", "Glossy", "Polished", "Textured", "Satin"],
  "Sort By": ["Price: Low to High", "Price: High to Low", "Newest First", "Most Popular"],
};

// ─── Hero Slides ───────────────────────────────────────
const heroSlides = [
  {
    image: "/fwdimagesforsite 1/Alchimia 2.jpg",
    topText: "Everything here",
    bottomText: "Starts with Samples,",
    btnText: "Shop Samples",
    link: "/Shop By Sample",
  },
  {
    image: "/fwdimagesforsite 1/Always Moka.jpg",
    topText: "Imagination is",
    bottomText: "The only Limitation",
    btnText: "Shop Collections",
    link: "/Shop By Collections",
  },
  {
    image: "/fwdimagesforsite 1/Arizona Fresco 2.jpg",
    topText: "From detail",
    bottomText: "to Big Surfaces",
    btnText: "Shop Formats",
    link: "/Shop By Formats",
  },
  {
    image: "/fwdimagesforsite 1/Brush.jpg",
    topText: "In Association",
    bottomText: "with Design Fraternity",
    btnText: "Join Now",
    link: "/", // Add appropriate link when known
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState(null);
  const [openFilter, setOpenFilter] = useState(null);
  const [activeFilters, setActiveFilters] = useState({});
  const [sortBy, setSortBy] = useState("Newest First");
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroVisible, setHeroVisible] = useState(true);

  // Products fetch
  useEffect(() => {
    axios
      .get('https://tile-backend-6xtp.onrender.com/api/products/all')
      .then((res) => {
        setProducts(res.data?.products || res.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Filtered products
  let filteredProducts = [...products];

  // 1. Category Filter
  if (activeCategory) {
    filteredProducts = filteredProducts.filter(p => p.category?.toUpperCase() === activeCategory);
  }

  // 3. Dropdown Filters (Size, Finish)
  Object.entries(activeFilters).forEach(([key, filterValue]) => {
    if (key === "Size") {
      filteredProducts = filteredProducts.filter(p => {
        // filterValue from dropdown usually has quotes e.g. '12x12"'
        // Backend sizes usually look like '12x12"' or '12x12" '
        const val = filterValue.trim().toLowerCase();
        const strippedVal = val.replace(/["\s]/g, '');

        if (p.sizes && Array.isArray(p.sizes)) {
          return p.sizes.some(s => {
            const cleanS = s.toLowerCase().trim();
            return cleanS.includes(val) || cleanS.replace(/["\s]/g, '').includes(strippedVal);
          });
        }
        if (p.size) {
          const cleanS = p.size.toLowerCase().trim();
          return cleanS.includes(val) || cleanS.replace(/["\s]/g, '').includes(strippedVal);
        }
        return false;
      });
    } else if (key === "Finish") {
      filteredProducts = filteredProducts.filter(p => {
        const val = filterValue.toLowerCase().trim();
        // Check exact finish property if it exists
        if (p.finish && p.finish.toLowerCase().includes(val)) return true;

        // Otherwise search within name and description
        const searchStr = `${p.name || ''} ${p.description || ''}`.toLowerCase();
        return searchStr.includes(val);
      });
    }
  });

  // 4. Sort By
  if (sortBy === "Price: Low to High") {
    filteredProducts.sort((a, b) => (a.priceSqFt || 0) - (b.priceSqFt || 0));
  } else if (sortBy === "Price: High to Low") {
    filteredProducts.sort((a, b) => (b.priceSqFt || 0) - (a.priceSqFt || 0));
  } else if (sortBy === "Newest First") {
    filteredProducts.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }

  // Auto-rotate hero every 4 seconds with fade
  useEffect(() => {
    const timer = setInterval(() => {
      setHeroVisible(false);
      setTimeout(() => {
        setHeroIndex((prev) => (prev + 1) % heroSlides.length);
        setHeroVisible(true);
      }, 400);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const goToSlide = (idx) => {
    setHeroVisible(false);
    setTimeout(() => {
      setHeroIndex(idx);
      setHeroVisible(true);
    }, 300);
  };

  const prevHero = () => goToSlide((heroIndex - 1 + heroSlides.length) % heroSlides.length);
  const nextHero = () => goToSlide((heroIndex + 1) % heroSlides.length);

  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // The announcement bar hides after 60px.
      setIsScrolled(window.scrollY > 60);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    // Initial check
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const clearFilter = (key) => {
    const updated = { ...activeFilters };
    delete updated[key];
    setActiveFilters(updated);
  };

  const activeFilterCount = Object.keys(activeFilters).length;
  const slide = heroSlides[heroIndex];

  return (
    <div className="bg-white min-h-screen">
      <Helmet>
        <title>CÉRÀGRÈS LUXE | Premium Floor, Wall, Bathroom & Kitchen Tiles India</title>
        <meta name="description" content="India's leading brand for luxury tiles. Explore 2500+ designs in vitrified, ceramic, and digital tiles. Shop bathroom and kitchen tiles online." />
        <meta name="keywords" content="luxury tiles, premium flooring, vitrified tiles India, digital wall tiles, ceramic floor tiles, designer tiles, CÉRÀGRÈS LUXE home, best tiles for kitchen, bathroom tile online" />
      </Helmet>

      {/* ══════════════════════════════════════════ */}
      {/* HERO BANNER — AUTO-ROTATING CAROUSEL      */}
      {/* ══════════════════════════════════════════ */}
      <section className="relative w-full h-[calc(100vh-108px)] min-h-[450px] overflow-hidden flex bg-gray-900">

        {/* Background Image (fade transition) */}
        <img
          key={`img-${heroIndex}`}
          src={slide.image}
          alt={slide.title}
          className="absolute inset-0 w-full h-full object-cover"
          style={{
            opacity: heroVisible ? 1 : 0,
            transition: "opacity 0.5s ease-in-out",
          }}
        />

        {/* Overlay for Text Readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />

        {/* Content (fade transition) */}
        <div
          className="relative z-10 w-full max-w-[1400px] mx-auto px-6 md:px-12 py-10 transition-opacity duration-500 flex flex-col justify-end items-end pb-16 md:pb-24"
          style={{ opacity: heroVisible ? 1 : 0 }}
        >
          <div className="flex flex-col items-center">
            <div className="flex flex-col items-center mb-3">
              <h2 className="text-[26px] font-medium text-white drop-shadow-md mb-0 leading-none text-center">
                {slide.topText}
              </h2>
              <h1 className="text-[40px] font-normal leading-none text-white drop-shadow-lg text-center mt-1">
                {slide.bottomText}
              </h1>
            </div>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => navigate(slide.link)}
                className="h-[50px] px-12 flex items-center justify-center bg-[#00264B] text-white text-[15px] font-normal tracking-wide rounded-none hover:bg-white hover:text-[#00264B] transition-colors shadow-lg whitespace-nowrap"
              >
                {slide.btnText}
              </button>
            </div>
          </div>
        </div>

        {/* Prev / Next Arrows */}
        <button
          onClick={prevHero}
          className="absolute left-2 md:left-6 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/80 text-white rounded-none p-2 shadow-lg z-20 transition-all border border-white/10"
        >
          <HiChevronLeft className="text-2xl md:text-3xl" />
        </button>
        <button
          onClick={nextHero}
          className="absolute right-2 md:right-6 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/80 text-white rounded-none p-2 shadow-lg z-20 transition-all border border-white/10"
        >
          <HiChevronRight className="text-2xl md:text-3xl" />
        </button>
      </section>

      {/* ══════════════════════════════════════════ */}
      {/* CATEGORY IMAGE CARDS                      */}
      {/* ══════════════════════════════════════════ */}
      <section className="mt-10 w-full px-2 md:px-6 lg:px-10">
        <div className="text-center mb-6 md:mb-8">
          <h2 className="text-2xl md:text-3xl font-black tracking-widest uppercase text-gray-900">Explore Top Categories</h2>
          <p className="text-gray-500 text-sm mt-2">The materials and finishes you’re looking for.</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 lg:gap-10">
          {categoryCards.map((card) => (
            <button
              key={card.label}
              onClick={() => {
                setActiveCategory(card.value);
                document.getElementById('product-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="flex flex-col items-start gap-3 group focus:outline-none w-full text-left"
            >
              <div className="w-full aspect-[4/3] overflow-hidden bg-gray-100">
                <img
                  src={card.image}
                  alt={card.label}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <span className="text-[12px] md:text-[13px] font-bold text-gray-900 tracking-wider">
                {card.label}
              </span>
            </button>
          ))}
        </div>
      </section>



      {/* ══════════════════════════════════════════ */}
      {/* PROMO BANNER: GET 5 SAMPLES FOR $5        */}
      {/* ══════════════════════════════════════════ */}
      <section className="w-full mt-10 md:mt-16 flex flex-col md:flex-row bg-[#f7f7f7]">
        <div className="w-full md:w-1/2 min-h-[300px] md:min-h-[440px] relative overflow-hidden">
          <img
            src="/images/samples.webp"
            alt="Curated Tile Samples"
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>
        <div className="w-full md:w-1/2 flex flex-col justify-center items-start px-8 py-14 md:px-16 lg:px-24">
          <h2 className="text-[28px] md:text-[36px] font-normal text-gray-900 mb-4 tracking-tight">
            GET 5 SAMPLES FOR $5
          </h2>
          <p className="text-gray-700 text-[14px] md:text-[15px] mb-8 max-w-[420px] leading-relaxed">
            Visualize it in your space with samples. You can pick your own or order a curated bundle.
          </p>
          <button
            onClick={() => {
              navigate('/Shop By Sample');
              window.scrollTo(0, 0);
            }}
            className="border border-gray-900 text-gray-900 bg-transparent px-8 py-3 text-xs md:text-[13px] font-bold tracking-widest hover:bg-gray-900 hover:text-white transition-colors duration-300 uppercase"
          >
            ORDER SAMPLES
          </button>
        </div>
      </section>

      {/* ══════════════════════════════════════════ */}
      {/* INFO FOOTER SECTION                       */}
      {/* ══════════════════════════════════════════ */}
      <section className="w-full bg-white py-16 px-6 md:px-12 lg:px-20 mt-10">
        <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Trade Program */}
          <div className="flex flex-col items-start md:items-start text-left">
            <div className="flex items-center gap-2 mb-3">
              <HiOutlineUserGroup className="text-2xl text-gray-800" />
              <h2 className="text-sl tracking-widest text-gray-900 uppercase">PROFESSIONAL PROGRAM</h2>
            </div>
            <p className="text-gray-500 text-[13px] leading-relaxed">
              <Link to="/login" className="underline hover:text-gray-900">Sign in</Link> to your trade account or <Link to="/apply" className="underline hover:text-gray-900">apply today</Link> for tailored pricing, unlimited samples, and more.
            </p>
          </div>

          {/* Expert Design Services */}
          <div className="flex flex-col items-start md:items-start text-left">
            <div className="flex items-center gap-2 mb-3">
              <HiOutlineRefresh className="text-2xl text-gray-800" />
              <h2 className="text-sl tracking-widest text-gray-900 uppercase">365 DAY RETURNS</h2>
            </div>
            <p className="text-gray-500 text-[13px] leading-relaxed">
              Our Design Consultants help bring your project to life. And it's all complimentary.
            </p>
          </div>

          {/* Get Inspired */}
          <div className="flex flex-col items-start md:items-start text-left">
            <div className="flex items-center gap-2 mb-3">
              <HiOutlineCube className="text-2xl text-gray-800" />
              <h2 className="text-sl tracking-widest text-gray-900 uppercase">PALLET PACKAGING</h2>
            </div>
            <p className="text-gray-500 text-[13px] leading-relaxed">
              Browse <Link to="/lookbook" className="underline hover:text-gray-900">The Lookbook</Link> and see how customers are styling our products in real life.
            </p>
          </div>

          <div className="flex flex-col items-start md:items-start text-left">
            <div className="flex items-center gap-2 mb-3">
              <HiOutlineShieldCheck className="text-2xl text-gray-800" />
              <h2 className="text-sl tracking-widest text-gray-900 uppercase">Warranty Card</h2>
            </div>
            <p className="text-gray-500 text-[13px] leading-relaxed">
              Browse <Link to="/lookbook" className="underline hover:text-gray-900">The Lookbook</Link> and see how customers are styling our products in real life.
            </p>
          </div>



        </div>
      </section>

      {/* ══════════════════════════════════════════ */}
      {/* CATEGORY PILLS                            */}
      {/* ══════════════════════════════════════════ */}
      <section className="mt-8 px-4 md:px-8">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none [&::-webkit-scrollbar]:hidden">
          {categories.map((cat) => (
            <button
              key={cat.label}
              onClick={() => setActiveCategory(cat.value)}
              className={`shrink-0 px-5 py-2 rounded-none text-sm font-bold transition-all border ${activeCategory === cat.value
                ? 'bg-gray-900 text-white border-gray-900 shadow-md'
                : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400 hover:text-gray-900'
                }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </section>


      <section
        className="mt-6 px-4 md:px-8 border-y border-gray-200 py-3 sticky bg-white z-[100] transition-all duration-300"
        style={{
          top: isScrolled ? "var(--header-height-scrolled, 64px)" : "var(--header-height-initial, 64px)",
          // For mobile, the category nav is hidden, so header is always 64px + optional 44px announcement bar.
          // On desktop, category nav adds 44px. We can use a responsive class approach instead.
        }}
      >
        <style>
          {`
            @media (min-width: 768px) {
              section.sticky {
                top: ${isScrolled ? '108px' : '152px'} !important;
              }
            }
            @media (max-width: 767px) {
              section.sticky {
                top: ${isScrolled ? '64px' : '108px'} !important;
              }
            }
          `}
        </style>
        {/* Changed from overflow-x-auto to flex-wrap to prevent clipping absolute dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Filter buttons */}
          {Object.keys(filterOptions).filter(k => k !== "Sort By").map((key) => (
            <div key={key} className="relative shrink-0">
              <button
                onClick={() => setOpenFilter(openFilter === key ? null : key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-none text-xs font-semibold transition-colors ${activeFilters[key]
                  ? "bg-gray-900 text-white border-gray-900"
                  : "border-gray-300 text-gray-600 hover:border-gray-500 bg-gray-50"
                  }`}
              >
                {key}
                {activeFilters[key] ? (
                  <span className="ml-1 text-[10px] bg-white/20 rounded-none px-1">{activeFilters[key]}</span>
                ) : (
                  <HiChevronDown className="text-sm" />
                )}
              </button>
              {/* Dropdown */}
              {openFilter === key && (
                <div className="absolute top-[calc(100%+4px)] left-0 bg-white border border-gray-200 rounded-none shadow-xl z-[200] min-w-[160px] py-2">
                  {filterOptions[key].map((opt) => (
                    <button
                      key={opt}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveFilters({ ...activeFilters, [key]: opt });
                        setOpenFilter(null);
                      }}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-blue-50 hover:text-blue-600 transition-colors ${activeFilters[key] === opt ? "font-bold text-blue-600 bg-blue-50" : "text-gray-700"
                        }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* All Filters */}
          <button className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 rounded-none text-xs font-semibold text-gray-600 hover:border-gray-500 bg-white transition-colors">
            <HiOutlineAdjustments className="text-sm" />
            All Filters
            {activeFilterCount > 0 && (
              <span className="ml-0.5 bg-blue-600 text-white rounded-none w-4 h-4 text-[10px] flex items-center justify-center font-bold">
                {activeFilterCount}
              </span>
            )}
          </button>

          {/* Sort By */}
          <div className="ml-auto shrink-0 relative">
            <button
              onClick={() => setOpenFilter(openFilter === "Sort By" ? null : "Sort By")}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 rounded-none text-xs font-semibold text-gray-600 hover:border-gray-500 bg-white transition-colors"
            >
              Sort: {sortBy}
              <HiChevronDown className="text-sm" />
            </button>
            {openFilter === "Sort By" && (
              <div className="absolute top-[calc(100%+4px)] right-0 bg-white border border-gray-200 rounded-none shadow-xl z-[200] min-w-[180px] py-2">
                {filterOptions["Sort By"].map((opt) => (
                  <button
                    key={opt}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSortBy(opt);
                      setOpenFilter(null);
                    }}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-blue-50 hover:text-blue-600 transition-colors ${sortBy === opt ? "font-bold text-blue-600 bg-blue-50" : "text-gray-700"
                      }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Active Filter Pills */}
        {activeFilterCount > 0 && (
          <div className="flex gap-2 mt-2 flex-wrap">
            {Object.entries(activeFilters).map(([key, val]) => (
              <span
                key={key}
                className="flex items-center gap-1.5 bg-gray-200 text-gray-800 text-xs font-semibold px-3 py-1 rounded-none border border-gray-300"
              >
                {key}: {val}
                <button onClick={() => clearFilter(key)} className="hover:text-blue-900">
                  <HiX className="text-xs" />
                </button>
              </span>
            ))}
            <button
              onClick={() => setActiveFilters({})}
              className="text-xs text-gray-500 underline hover:text-gray-800"
            >
              Clear all
            </button>
          </div>
        )}
      </section>

      {/* ══════════════════════════════════════════ */}
      {/* PRODUCTS GRID                             */}
      {/* ══════════════════════════════════════════ */}
      <section className="px-4 md:px-8 py-6">
        {/* Count */}
        {!loading && (
          <p className="text-sm text-gray-500 mb-4 font-medium">
            <span className="font-bold text-gray-800">{filteredProducts.length}</span> results
            {activeCategory && <span className="text-blue-600 font-bold"> · {activeCategory}</span>}
          </p>
        )}

        {loading ? (
          /* Skeleton Loader */
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="rounded-xl overflow-hidden bg-gray-100 animate-pulse">
                <div className="aspect-square bg-gray-200" />
                <div className="p-4 space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                  <div className="h-8 bg-gray-200 rounded mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 text-lg font-semibold">No products in this category</p>
            <p className="text-gray-400 text-sm mt-1">Try selecting a different category</p>
            <button onClick={() => setActiveCategory(null)} className="mt-4 px-6 py-2 bg-gray-900 text-white text-sm font-bold rounded-full">Show All</button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
            {filteredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Click outside to close filter dropdowns */}
      {openFilter && (
        <div
          className="fixed inset-0 z-[100]"
          onClick={() => setOpenFilter(null)}
        />
      )}
    </div>
  );
}
