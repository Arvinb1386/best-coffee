import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from 'motion/react';
import { ASSETS, INITIAL_CART, PRODUCTS } from './data/catalog';
import { CartItem, CheckoutFormValues, Product, ProductCategory } from './types/store';
import { LUXURY_EASE, PANEL_ENTRANCE } from './utils/motionPresets';
import {
  addItemToCart,
  buildOrderReceipt,
  calculateCartSummary,
  filterProducts,
  getNextIndex,
  removeCartItem,
  updateCartQuantity,
} from './utils/storeLogic';
import { CartPanel } from './components/CartPanel';
import { CellarGrid } from './components/CellarGrid';
import { CheckoutModal } from './components/CheckoutModal';
import { DiscoverPanel } from './components/DiscoverPanel';
import { IslandHeader } from './components/IslandHeader';
import {
  BRAND_CUP_FLIGHT_DURATION_MS,
  LoaderStage,
  PageLoader,
} from './components/PageLoader';
import { ProductDetailPanel } from './components/ProductDetailPanel';

const STORAGE_CART_KEY = 'better-coffee-fa-cart-v1';
const STORAGE_FAV_KEY = 'better-coffee-fa-favs-v1';
const SESSION_LOADER_KEY = 'better-coffee-entry-loader-shown-v1';

function shouldRunEntryLoader(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_LOADER_KEY) !== '1';
  } catch {
    return true;
  }
}

type MobileView = 'home' | 'detail' | 'cart';

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const handleChange = (event: MediaQueryListEvent) => setIsDesktop(event.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  return isDesktop;
}

function readStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_CART_KEY);
    if (!raw) return INITIAL_CART;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return INITIAL_CART;
    const validIds = new Set(PRODUCTS.map((p) => p.id));
    return parsed.filter(
      (entry): entry is CartItem =>
        typeof entry?.productId === 'string' &&
        validIds.has(entry.productId) &&
        typeof entry?.quantity === 'number' &&
        entry.quantity > 0
    );
  } catch {
    return INITIAL_CART;
  }
}

function readStoredFavorites(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_FAV_KEY);
    if (!raw) return ['velvet-latte'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : ['velvet-latte'];
  } catch {
    return ['velvet-latte'];
  }
}

export default function App() {
  const isDesktop = useIsDesktop();
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(readStoredFavorites);
  const [cart, setCart] = useState<CartItem[]>(readStoredCart);
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [selectedProductId, setSelectedProductId] = useState<string>('velvet-latte');
  const [detailQuantity, setDetailQuantity] = useState<number>(2);
  const [mobileView, setMobileView] = useState<MobileView>('home');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [orderSequence, setOrderSequence] = useState(2048);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [cartHighlight, setCartHighlight] = useState(false);
  const [loaderStage, setLoaderStage] = useState<LoaderStage>(() =>
    shouldRunEntryLoader() ? 'loading' : 'ready'
  );

  useEffect(() => {
    if (loaderStage !== 'loading') return;
    let cancelled = false;
    let revealTimer: number | null = null;

    const preloadImage = (src: string) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => {
          if (typeof img.decode === 'function') {
            img.decode().catch(() => undefined).finally(() => resolve());
          } else {
            resolve();
          }
        };
        img.onerror = () => resolve();
        img.src = src;
      });

    const imageUrls = Array.from(new Set(Object.values(ASSETS)));
    const imagesReady = Promise.all(imageUrls.map(preloadImage));
    const fontsReady =
      typeof document !== 'undefined' && document.fonts
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve();
    const minLoaderDuration = new Promise<void>((resolve) => window.setTimeout(resolve, 2000));
    const maxSafetyWait = new Promise<void>((resolve) => window.setTimeout(resolve, 4500));

    // Wait at least 2 seconds AND for fonts/images before flying the coffee cup to the header
    Promise.race([Promise.all([imagesReady, fontsReady, minLoaderDuration]), maxSafetyWait]).then(
      () => {
        if (cancelled) return;
        setLoaderStage('flying');
        // Reveal the page only after the coffee cup has finished arriving at its header seat
        revealTimer = window.setTimeout(() => {
          if (!cancelled) {
            try {
              window.sessionStorage.setItem(SESSION_LOADER_KEY, '1');
            } catch {
              // Ignore storage restrictions
            }
            setLoaderStage('ready');
          }
        }, BRAND_CUP_FLIGHT_DURATION_MS + 60);
      }
    );

    return () => {
      cancelled = true;
      if (revealTimer !== null) window.clearTimeout(revealTimer);
    };
  }, []);

  useEffect(() => {
    if (loaderStage === 'ready') return;
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [loaderStage]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_FAV_KEY, JSON.stringify(favoriteIds));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [favoriteIds]);

  useEffect(() => {
    if (!statusMessage) return;
    const timer = window.setTimeout(() => setStatusMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [statusMessage]);

  useEffect(() => {
    if (!cartHighlight) return;
    const timer = window.setTimeout(() => setCartHighlight(false), 900);
    return () => window.clearTimeout(timer);
  }, [cartHighlight]);

  const featuredProducts = useMemo(() => {
    const base = PRODUCTS.filter((p) => p.isFeatured);
    return base.length > 0 ? base : PRODUCTS.slice(0, 3);
  }, []);

  const filteredProducts = useMemo(
    () => filterProducts(PRODUCTS, activeCategory, favoritesOnly, favoriteIds),
    [activeCategory, favoritesOnly, favoriteIds]
  );

  const selectedProduct = useMemo(
    () => PRODUCTS.find((p) => p.id === selectedProductId) ?? PRODUCTS[0],
    [selectedProductId]
  );

  const cartSummary = useMemo(() => calculateCartSummary(cart, PRODUCTS), [cart]);

  const handleSelectCategory = (category: ProductCategory) => {
    setActiveCategory(category);
    const matching = filterProducts(PRODUCTS, category, favoritesOnly, favoriteIds);
    if (matching.length > 0 && !matching.some((p) => p.id === selectedProductId)) {
      setSelectedProductId(matching[0].id);
      setDetailQuantity(1);
    }
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProductId(product.id);
    setDetailQuantity(product.id === 'velvet-latte' ? 2 : 1);
    if (!isDesktop) {
      setMobileView('detail');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (window.scrollY > 360) {
      document.getElementById('brew-bar')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const isMobileDetailLocked = !isDesktop && mobileView === 'detail';

  useEffect(() => {
    if (!isMobileDetailLocked) return;
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevOverscroll = document.body.style.overscrollBehavior;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.overscrollBehavior = prevOverscroll;
    };
  }, [isMobileDetailLocked]);

  const handleAddToCart = (product: Product, quantity = 1) => {
    setCart((prev) => addItemToCart(prev, product.id, quantity));
  };

  const handleUpdateCartQty = (productId: string, delta: number) => {
    setCart((prev) => updateCartQuantity(prev, productId, delta));
  };

  const handleRemoveCartItem = (productId: string) => {
    const removed = PRODUCTS.find((p) => p.id === productId);
    setCart((prev) => removeCartItem(prev, productId));
    if (removed) {
      setStatusMessage(`${removed.name} از سبد خرید حذف شد`);
    }
  };

  const handleToggleFavorite = (productId: string) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    const alreadyFav = favoriteIds.includes(productId);
    setFavoriteIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
    if (product) {
      setStatusMessage(
        alreadyFav
          ? `${product.name} از علاقه‌مندی‌ها حذف شد`
          : `${product.name} به علاقه‌مندی‌ها اضافه شد`
      );
    }
  };

  const handleToggleFavoritesFilter = () => {
    const nextValue = !favoritesOnly;
    setFavoritesOnly(nextValue);
    setStatusMessage(nextValue ? 'نمایش محصولات مورد علاقه فعال شد' : 'نمایش همه محصولات کافه');
    if (nextValue) {
      document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCycleDetailPrev = () => {
    const list = filteredProducts.length > 0 ? filteredProducts : PRODUCTS;
    const idx = list.findIndex((p) => p.id === selectedProduct.id);
    const prevIdx = getNextIndex(idx === -1 ? 0 : idx, list.length, -1);
    setSelectedProductId(list[prevIdx].id);
    setDetailQuantity(1);
  };

  const handleNextFeatured = () => {
    const nextIdx = getNextIndex(featuredIndex, featuredProducts.length, 1);
    setFeaturedIndex(nextIdx);
    const nextProduct = featuredProducts[nextIdx];
    if (nextProduct) {
      setSelectedProductId(nextProduct.id);
    }
  };

  const handleChangeFeaturedIndex = (index: number) => {
    setFeaturedIndex(index);
    const target = featuredProducts[index];
    if (target) {
      setSelectedProductId(target.id);
    }
  };

  const handleOpenCart = () => {
    if (!isDesktop) {
      setMobileView('cart');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setCartHighlight(true);
    const el = document.getElementById('cart-panel');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleConfirmOrder = (values: CheckoutFormValues) => {
    const receipt = buildOrderReceipt(cart, PRODUCTS, values, orderSequence);
    setOrderSequence((prev) => prev + 1);
    setCart([]);
    setStatusMessage(`سفارش ${receipt.orderNumber} با موفقیت ثبت شد`);
    return receipt;
  };

  const handleExploreMenu = () => {
    if (!isDesktop) {
      setMobileView('home');
      window.setTimeout(() => {
        document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
      }, 220);
      return;
    }
    document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetId: string,
    targetMobileView: MobileView
  ) => {
    e.preventDefault();
    if (!isDesktop) {
      setMobileView(targetMobileView);
      if (targetId === 'menu') {
        window.setTimeout(() => {
          document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
        }, 220);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup>
        <PageLoader stage={loaderStage} />

        <div
          className={
            isMobileDetailLocked
              ? 'h-[100dvh] overflow-hidden flex flex-col'
              : 'min-h-screen flex flex-col'
          }
        >
          {/* Scroll-to-Island Morphing Header */}
          <IslandHeader
            totalItems={cartSummary.totalItems}
            disableIsland={isMobileDetailLocked || loaderStage !== 'ready'}
            loaderStage={loaderStage}
            onNavClick={handleNavClick}
            onOpenCart={handleOpenCart}
          />

        {/* Animated Polite Toast Notification */}
        <div
          aria-live="polite"
          className="pointer-events-none fixed bottom-5 left-1/2 -translate-x-1/2 z-40"
        >
          <AnimatePresence>
            {statusMessage && (
              <motion.div
                key={statusMessage}
                initial={{ opacity: 0, y: 16, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.22, ease: LUXURY_EASE }}
                className="px-5 py-2.5 rounded-full bg-[#281812] text-white text-[13px] font-medium shadow-xl whitespace-nowrap"
              >
                {statusMessage}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Main Content — Single Active Layout Tree to prevent duplicate layoutId & ID bugs */}
        <main
          className={
            isMobileDetailLocked
              ? 'flex-1 min-h-0 max-w-[1360px] w-full mx-auto px-3.5 py-3 flex flex-col overflow-hidden'
              : 'flex-1 max-w-[1360px] w-full mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-9'
          }
        >
          {!isDesktop ? (
            <div
              className={
                isMobileDetailLocked
                  ? 'flex-1 min-h-0 flex flex-col overflow-hidden'
                  : 'overflow-x-clip'
              }
            >
              <AnimatePresence mode="wait" initial={false}>
                {mobileView === 'home' && (
                  <motion.div
                    key="mobile-home"
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 18 }}
                    transition={{ duration: 0.24, ease: LUXURY_EASE }}
                    className="space-y-8"
                  >
                    <DiscoverPanel
                      featuredProducts={featuredProducts}
                      featuredIndex={featuredIndex}
                      onChangeFeaturedIndex={handleChangeFeaturedIndex}
                      onNextFeatured={handleNextFeatured}
                      onSelectProduct={handleSelectProduct}
                      onQuickAdd={(p) => handleAddToCart(p, 1)}
                      cart={cart}
                      cartSummary={cartSummary}
                      products={PRODUCTS}
                      favoritesCount={favoriteIds.length}
                      favoritesOnly={favoritesOnly}
                      onToggleFavoritesFilter={handleToggleFavoritesFilter}
                      onOpenCart={handleOpenCart}
                    />

                    <CellarGrid
                      products={filteredProducts}
                      activeCategory={activeCategory}
                      onSelectCategory={handleSelectCategory}
                      selectedProductId={selectedProduct.id}
                      favoriteIds={favoriteIds}
                      favoritesOnly={favoritesOnly}
                      onToggleFavoritesOnly={handleToggleFavoritesFilter}
                      onToggleFavorite={handleToggleFavorite}
                      onSelectProduct={handleSelectProduct}
                      onQuickAdd={(p) => handleAddToCart(p, 1)}
                    />
                  </motion.div>
                )}

                {mobileView === 'detail' && (
                  <motion.div
                    key="mobile-detail"
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.24, ease: LUXURY_EASE }}
                    className="flex-1 min-h-0 flex flex-col"
                  >
                    <ProductDetailPanel
                      product={selectedProduct}
                      quantity={detailQuantity}
                      onChangeQuantity={setDetailQuantity}
                      isFavorite={favoriteIds.includes(selectedProduct.id)}
                      onToggleFavorite={handleToggleFavorite}
                      onAddToCart={handleAddToCart}
                      onBack={() => setMobileView('home')}
                      backLabel="بازگشت به خانه"
                    />
                  </motion.div>
                )}

                {mobileView === 'cart' && (
                  <motion.div
                    key="mobile-cart"
                    initial={{ opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 22 }}
                    transition={{ duration: 0.26, ease: LUXURY_EASE }}
                  >
                    <CartPanel
                      cart={cart}
                      products={PRODUCTS}
                      summary={cartSummary}
                      onUpdateQty={handleUpdateCartQty}
                      onRemoveItem={handleRemoveCartItem}
                      onSelectProduct={handleSelectProduct}
                      onMakePayment={() => setIsCheckoutOpen(true)}
                      onExploreMenu={handleExploreMenu}
                      showBackButton
                      onBack={() => setMobileView('home')}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div>
              <div className="grid grid-cols-12 gap-7 items-stretch">
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...PANEL_ENTRANCE, delay: 0.04 }}
                  className="col-span-4 flex flex-col"
                >
                  <DiscoverPanel
                    featuredProducts={featuredProducts}
                    featuredIndex={featuredIndex}
                    onChangeFeaturedIndex={handleChangeFeaturedIndex}
                    onNextFeatured={handleNextFeatured}
                    onSelectProduct={handleSelectProduct}
                    onQuickAdd={(p) => handleAddToCart(p, 1)}
                    cart={cart}
                    cartSummary={cartSummary}
                    products={PRODUCTS}
                    favoritesCount={favoriteIds.length}
                    favoritesOnly={favoritesOnly}
                    onToggleFavoritesFilter={handleToggleFavoritesFilter}
                    onOpenCart={handleOpenCart}
                  />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...PANEL_ENTRANCE, delay: 0.1 }}
                  className="col-span-4 flex flex-col"
                >
                  <ProductDetailPanel
                    product={selectedProduct}
                    quantity={detailQuantity}
                    onChangeQuantity={setDetailQuantity}
                    isFavorite={favoriteIds.includes(selectedProduct.id)}
                    onToggleFavorite={handleToggleFavorite}
                    onAddToCart={handleAddToCart}
                    onBack={handleCycleDetailPrev}
                    backLabel="محصول قبلی"
                  />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...PANEL_ENTRANCE, delay: 0.16 }}
                  className="col-span-4 flex flex-col"
                >
                  <CartPanel
                    cart={cart}
                    products={PRODUCTS}
                    summary={cartSummary}
                    onUpdateQty={handleUpdateCartQty}
                    onRemoveItem={handleRemoveCartItem}
                    onSelectProduct={handleSelectProduct}
                    onMakePayment={() => setIsCheckoutOpen(true)}
                    onExploreMenu={handleExploreMenu}
                    highlighted={cartHighlight}
                  />
                </motion.div>
              </div>

              <CellarGrid
                products={filteredProducts}
                activeCategory={activeCategory}
                onSelectCategory={handleSelectCategory}
                selectedProductId={selectedProduct.id}
                favoriteIds={favoriteIds}
                favoritesOnly={favoritesOnly}
                onToggleFavoritesOnly={handleToggleFavoritesFilter}
                onToggleFavorite={handleToggleFavorite}
                onSelectProduct={handleSelectProduct}
                onQuickAdd={(p) => handleAddToCart(p, 1)}
              />
            </div>
          )}
        </main>

        {/* Quiet Boutique Footer (hidden on locked mobile detail screen) */}
        {!isMobileDetailLocked && (
          <footer className="mt-10 sm:mt-12 border-t border-[#DECFC4] bg-[#F4ECE6]/70">
            <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-3 text-center sm:text-right text-[12.5px] sm:text-[13px] text-[#6D5247]">
              <p className="font-bold text-[#4A271D]">
                بهترین قهوه · صبح‌های دلنشین
              </p>
              <p>
                برشته‌کاری تازه روزانه · هزینه ارسال ۳۰٬۰۰۰ تومان · دم‌آوری با عشق
              </p>
            </div>
          </footer>
        )}

          <CheckoutModal
            isOpen={isCheckoutOpen}
            summary={cartSummary}
            onClose={() => setIsCheckoutOpen(false)}
            onConfirmOrder={handleConfirmOrder}
          />
        </div>
      </LayoutGroup>
    </MotionConfig>
  );
}
