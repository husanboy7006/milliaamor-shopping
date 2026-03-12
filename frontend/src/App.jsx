import { useState, useEffect, useMemo } from 'react';
import WebApp from '@twa-dev/sdk';
import { ShoppingBag, Search, X } from 'lucide-react';
import ProductCard from './components/ProductCard';
import { products } from './data/products';

function App() {
  const [cartItems, setCartItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('Barchasi');
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    WebApp.ready();
    WebApp.expand();
  }, []);

  useEffect(() => {
    if (previewImage) {
      WebApp.BackButton.show();
      const handleBack = () => setPreviewImage(null);
      WebApp.BackButton.onClick(handleBack);
      return () => {
        WebApp.BackButton.offClick(handleBack);
        WebApp.BackButton.hide();
      };
    } else {
      WebApp.BackButton.hide();
    }
  }, [previewImage]);

  const onAdd = (product) => {
    WebApp.HapticFeedback.impactOccurred('light');
    const exist = cartItems.find((x) => x.id === product.id);
    if (exist) {
      setCartItems(
        cartItems.map((x) =>
          x.id === product.id ? { ...exist, qty: exist.qty + 1 } : x
        )
      );
    } else {
      setCartItems([...cartItems, { ...product, qty: 1 }]);
    }
  };

  const onRemove = (product) => {
    WebApp.HapticFeedback.impactOccurred('light');
    const exist = cartItems.find((x) => x.id === product.id);
    if (exist.qty === 1) {
      setCartItems(cartItems.filter((x) => x.id !== product.id));
    } else {
      setCartItems(
        cartItems.map((x) =>
          x.id === product.id ? { ...exist, qty: exist.qty - 1 } : x
        )
      );
    }
  };

  useEffect(() => {
    const total = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);

    if (cartItems.length === 0) {
      WebApp.MainButton.hide();
    } else {
      WebApp.MainButton.show();
      WebApp.MainButton.setParams({
        text: `Buyurtma berish: ${total.toLocaleString()} UZS`,
        color: WebApp.themeParams.button_color || '#2481cc',
        text_color: WebApp.themeParams.button_text_color || '#ffffff',
      });
    }

    const handleMainButton = () => {
      // Send data back to telegram bot
      const data = {
        items: cartItems,
        totalPrice: total,
      };
      
      WebApp.sendData(JSON.stringify(data));
      WebApp.close();
    };

    WebApp.MainButton.onClick(handleMainButton);

    return () => {
      WebApp.MainButton.offClick(handleMainButton);
    };
  }, [cartItems]);

  const categories = useMemo(() => ['Barchasi', '2406', '1462', '2407', '2407-k', '2402'], []);

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesSearch = product.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           product.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = activeCategory === 'Barchasi' || product.title.includes(activeCategory);
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, activeCategory]);

  const totalItemsCount = cartItems.reduce((acc, item) => acc + item.qty, 0);

  return (
    <div className="min-h-screen bg-[var(--color-tg-secondary-bg)] bg-gray-50 pb-24">
      {/* Premium Sticky Header */}
      <div className="sticky top-0 z-50 bg-[var(--tg-theme-bg-color)]/90 backdrop-blur-md border-b border-gray-100 p-4 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-xl font-extrabold text-[var(--tg-theme-text-color)] tracking-tight">MILLIA AMOR</h1>
            <p className="text-[var(--tg-theme-hint-color)] text-[10px] uppercase tracking-widest font-bold">Premium Nightwear</p>
          </div>
          <div className="relative p-2 bg-[var(--color-tg-secondary-bg)] rounded-full">
            <ShoppingBag className="w-5 h-5 text-[var(--tg-theme-text-color)]" />
            {totalItemsCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold animate-bounce">
                {totalItemsCount}
              </span>
            )}
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text" 
            placeholder="Qidirish..." 
            className="w-full bg-[var(--color-tg-secondary-bg)] border-none rounded-xl py-2.5 pl-10 pr-10 text-sm focus:ring-1 focus:ring-[var(--tg-theme-button-color)] transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <X 
              className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 cursor-pointer" 
              onClick={() => setSearchTerm('')}
            />
          )}
        </div>

        {/* Categories Pills */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-5 py-2 rounded-full text-[11px] font-bold whitespace-nowrap transition-all duration-300 ${
                activeCategory === cat 
                ? 'bg-[var(--tg-theme-button-color)] text-[var(--tg-theme-button-text-color)] shadow-md translate-y-[-1px]' 
                : 'bg-[var(--color-tg-secondary-bg)] text-[var(--tg-theme-hint-color)] hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      <div className="p-3">
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {filteredProducts.map((product) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                onAdd={onAdd}
                onRemove={onRemove}
                onImageClick={() => setPreviewImage(product.image)}
                quantity={cartItems.find((x) => x.id === product.id)?.qty || 0}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center pt-20 text-center px-10">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <Search className="w-8 h-8 text-gray-300" />
            </div>
            <h3 className="text-gray-500 font-bold mb-1">Xarich topilmadi</h3>
            <p className="text-gray-400 text-xs text-balance">Boshqa so'z bilan qidirib ko'ring yoki filterni tozalang.</p>
          </div>
        )}
      </div>

      {/* Premium Image Preview Modal */}
      {previewImage && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-sm transition-all duration-300 animate-in fade-in"
          onClick={() => setPreviewImage(null)}
        >
          <button 
            className="absolute top-4 right-4 z-[101] p-2 bg-white/10 rounded-full text-white active:scale-90 transition-transform"
            onClick={(e) => {
              e.stopPropagation();
              setPreviewImage(null);
            }}
          >
            <X className="w-6 h-6" />
          </button>
          
          <div 
            className="w-full h-full p-4 flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img 
              src={previewImage} 
              alt="Preview" 
              className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl animate-in zoom-in-95 duration-200"
            />
          </div>
          
          <div className="absolute bottom-10 left-0 right-0 text-center px-10">
            <p className="text-white/60 text-xs font-medium uppercase tracking-widest">Rasmdan chiqish uchun istalgan joyga bosing</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
