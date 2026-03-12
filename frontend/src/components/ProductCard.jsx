import React from 'react';

const ProductCard = ({ product, onAdd, onRemove, onImageClick, quantity }) => {
  return (
    <div className="bg-[var(--tg-theme-bg-color)] shadow-sm rounded-xl overflow-hidden flex flex-col border border-gray-100 relative h-full">
      <div 
        className="w-full pt-[130%] relative bg-gray-50/50 cursor-pointer active:opacity-90 transition-opacity"
        onClick={() => onImageClick()}
      >
        <img 
          src={product.image} 
          alt={product.title} 
          className="absolute inset-0 w-full h-full object-contain p-1 mix-blend-multiply"
        />
      </div>
      <div className="p-2 flex flex-col flex-grow">
        <h3 className="font-bold text-[var(--tg-theme-text-color)] text-sm leading-tight mb-1 line-clamp-1">{product.title}</h3>
        <p className="text-[var(--tg-theme-hint-color)] text-[11px] mb-2 line-clamp-2 leading-tight flex-grow">{product.description}</p>
        <div className="mt-auto flex flex-col gap-2">
          <span className="font-extrabold text-[var(--tg-theme-text-color)] text-[13px]">
            {product.price.toLocaleString()} UZS
          </span>
          
          {quantity === 0 ? (
            <button 
              onClick={() => onAdd(product)}
              className="w-full bg-[var(--tg-theme-button-color)] text-[var(--tg-theme-button-text-color)] py-1.5 rounded-lg font-medium active:scale-95 transition-transform text-xs"
            >
              Qo'shish
            </button>
          ) : (
            <div className="flex items-center justify-between w-full bg-[var(--color-tg-secondary-bg)] rounded-lg border border-gray-100">
              <button 
                onClick={() => onRemove(product)}
                className="w-8 h-8 flex items-center justify-center font-bold text-[var(--tg-theme-text-color)] active:scale-90"
              >
                -
              </button>
              <span className="font-bold text-xs">{quantity}</span>
              <button 
                onClick={() => onAdd(product)}
                className="w-8 h-8 flex items-center justify-center font-bold text-[var(--tg-theme-button-color)] active:scale-90"
              >
                +
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
