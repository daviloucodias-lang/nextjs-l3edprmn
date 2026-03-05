'use client';

import React, { useEffect, useState } from 'react';
import { create } from 'zustand';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  ShieldCheck,
} from 'lucide-react';

// ==========================================
// 1. BANCO DE DADOS MOCK (PRODUTOS REAIS)
// ==========================================
type Product = {
  id: string;
  name: string;
  price: number;
  image: string;
  tag: string;
};

const PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Apple iPhone 15 Pro Max 256GB',
    price: 10999.0,
    tag: 'Smartphone',
    image:
      'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&q=80&w=800',
  },
  {
    id: '2',
    name: 'Samsung Galaxy S24 Ultra 512GB',
    price: 9999.0,
    tag: 'Smartphone',
    image:
      'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&q=80&w=800',
  },
  {
    id: '3',
    name: 'Geladeira Bespoke French Door',
    price: 15499.0,
    tag: 'Eletrodoméstico',
    image:
      'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?auto=format&fit=crop&q=80&w=800',
  },
  {
    id: '4',
    name: 'Smart TV LG OLED Evo C3 65"',
    price: 12999.0,
    tag: 'Eletrônicos',
    image:
      'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&q=80&w=800',
  },
];

// ==========================================
// 2. STATE MANAGEMENT (ZUSTAND)
// ==========================================
type ViewState = 'store' | 'cart' | 'checkout';

interface StoreState {
  view: ViewState;
  items: Product[];
  setView: (view: ViewState) => void;
  addToCart: (item: Product) => void;
  removeFromCart: (index: number) => void;
  getTotal: () => number;
}

const useStore = create<StoreState>((set, get) => ({
  view: 'store',
  items: [],
  setView: (view) => set({ view }),
  addToCart: (item) => set((state) => ({ items: [...state.items, item] })),
  removeFromCart: (index) =>
    set((state) => ({ items: state.items.filter((_, i) => i !== index) })),
  getTotal: () => get().items.reduce((total, item) => total + item.price, 0),
}));

// ==========================================
// 3. VALIDAÇÃO ZERO-TRUST (ZOD)
// ==========================================
const addressSchema = z.object({
  cep: z.string().regex(/^\d{5}-?\d{3}$/, 'CEP Inválido'),
  street: z.string().min(3, 'Obrigatório'),
  number: z.string().min(1, 'Obrigatório'),
  neighborhood: z.string().min(2, 'Obrigatório'),
  city: z.string().min(2, 'Obrigatório'),
  state: z.string().length(2, 'Obrigatório'),
});

type AddressForm = z.infer<typeof addressSchema>;

// ==========================================
// 4. VIEWS DA APLICAÇÃO
// ==========================================

// VIEW 1: VITRINE
function StoreView() {
  const { addToCart } = useStore();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
    >
      {PRODUCTS.map((product, idx) => (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: idx * 0.1 }}
          key={product.id}
          className="group bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden hover:border-zinc-600 transition-all duration-300"
        >
          <div className="h-64 overflow-hidden relative bg-zinc-800">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <span className="absolute top-4 left-4 bg-black/60 backdrop-blur-md text-white text-xs px-3 py-1 rounded-full font-medium">
              {product.tag}
            </span>
          </div>
          <div className="p-6">
            <h2 className="text-lg font-semibold text-white leading-tight mb-2 h-12">
              {product.name}
            </h2>
            <p className="text-2xl font-light text-zinc-300 mb-6">
              R${' '}
              {product.price.toLocaleString('pt-BR', {
                minimumFractionDigits: 2,
              })}
            </p>
            <button
              onClick={() => addToCart(product)}
              className="w-full bg-white text-black font-semibold py-3 rounded-xl hover:bg-zinc-200 transition-colors flex items-center justify-center gap-2"
            >
              <ShoppingBag size={18} /> Adicionar
            </button>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}

// VIEW 2: CARRINHO
function CartView() {
  const { items, removeFromCart, getTotal, setView } = useStore();

  if (items.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        className="text-center py-20"
      >
        <ShoppingBag size={64} className="mx-auto text-zinc-700 mb-6" />
        <h2 className="text-2xl font-bold text-white mb-4">
          Seu carrinho está vazio
        </h2>
        <button
          onClick={() => setView('store')}
          className="text-blue-400 hover:text-blue-300"
        >
          Voltar para a loja
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-3xl mx-auto"
    >
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 mb-6">
        <h2 className="text-2xl font-bold text-white mb-6 border-b border-zinc-800 pb-4">
          Revisão do Pedido
        </h2>
        {items.map((item, idx) => (
          <div
            key={idx}
            className="flex items-center gap-4 py-4 border-b border-zinc-800/50 last:border-0"
          >
            <img
              src={item.image}
              alt={item.name}
              className="w-16 h-16 rounded-lg object-cover bg-zinc-800"
            />
            <div className="flex-1">
              <h3 className="text-white font-medium">{item.name}</h3>
              <p className="text-zinc-400 text-sm">
                R${' '}
                {item.price.toLocaleString('pt-BR', {
                  minimumFractionDigits: 2,
                })}
              </p>
            </div>
            <button
              onClick={() => removeFromCart(idx)}
              className="text-red-400 hover:text-red-300 text-sm font-medium px-4 py-2 bg-red-400/10 rounded-lg"
            >
              Remover
            </button>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between p-6 bg-zinc-900 border border-zinc-800 rounded-2xl">
        <div>
          <p className="text-zinc-400 text-sm mb-1">Total a pagar</p>
          <p className="text-3xl font-bold text-white">
            R${' '}
            {getTotal().toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        </div>
        <button
          onClick={() => setView('checkout')}
          className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 px-8 rounded-xl transition-all shadow-lg shadow-blue-900/20 flex items-center gap-2"
        >
          Continuar <ArrowRight size={20} />
        </button>
      </div>
    </motion.div>
  );
}

// VIEW 3: CHECKOUT (CEP)
function CheckoutView() {
  const { getTotal } = useStore();
  const [isLoadingCep, setIsLoadingCep] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<AddressForm>({
    resolver: zodResolver(addressSchema),
  });

  const cepValue = watch('cep');

  useEffect(() => {
    const fetchCep = async () => {
      const cleanCep = cepValue?.replace(/\D/g, '');
      if (cleanCep?.length === 8) {
        setIsLoadingCep(true);
        try {
          const res = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
          const data = await res.json();
          if (!data.erro) {
            setValue('street', data.logradouro, { shouldValidate: true });
            setValue('neighborhood', data.bairro, { shouldValidate: true });
            setValue('city', data.localidade, { shouldValidate: true });
            setValue('state', data.uf, { shouldValidate: true });
            document.getElementById('numero_casa')?.focus();
          }
        } catch (err) {
          console.error(err);
        } finally {
          setIsLoadingCep(false);
        }
      }
    };
    fetchCep();
  }, [cepValue, setValue]);

  const onSubmit = async (data: AddressForm) => {
    // Simulação de processamento seguro antes do redirect
    await new Promise((resolve) => setTimeout(resolve, 800));
    console.log('[PAYLOAD_HIGIENIZADO]', data);
    // Redirecionamento forçado para a rota do Gateway
    window.location.assign('/checkout/secure-gateway');
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-2xl mx-auto"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8"
      >
        <div className="flex items-center gap-3 mb-8 border-b border-zinc-800 pb-6">
          <ShieldCheck className="text-emerald-400" size={32} />
          <div>
            <h2 className="text-2xl font-bold text-white">
              Endereço de Entrega
            </h2>
            <p className="text-zinc-400 text-sm">
              Ambiente seguro com criptografia ponta a ponta.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <div className="relative">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 block">
              CEP
            </label>
            <input
              {...register('cep')}
              maxLength={9}
              placeholder="Ex: 88140-000"
              className="w-full p-4 bg-zinc-950 text-white rounded-xl border border-zinc-800 focus:border-blue-500 outline-none transition-colors"
            />
            {isLoadingCep && (
              <span className="absolute right-4 top-[42px] text-blue-500 text-sm animate-pulse">
                Buscando...
              </span>
            )}
            {errors.cep && (
              <span className="text-red-400 text-xs mt-1 block">
                {errors.cep.message}
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 gap-5">
            <div className="col-span-2">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 block">
                Logradouro / Rua
              </label>
              <input
                {...register('street')}
                className="w-full p-4 bg-zinc-950 text-white rounded-xl border border-zinc-800 focus:border-blue-500 outline-none transition-colors"
              />
              {errors.street && (
                <span className="text-red-400 text-xs mt-1 block">
                  {errors.street.message}
                </span>
              )}
            </div>
            <div className="col-span-1">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 block">
                Número
              </label>
              <input
                id="numero_casa"
                {...register('number')}
                className="w-full p-4 bg-zinc-950 text-white rounded-xl border border-zinc-800 focus:border-blue-500 outline-none transition-colors"
              />
              {errors.number && (
                <span className="text-red-400 text-xs mt-1 block">
                  {errors.number.message}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-5">
            <div className="col-span-2">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 block">
                Bairro
              </label>
              <input
                {...register('neighborhood')}
                className="w-full p-4 bg-zinc-950/50 text-zinc-300 rounded-xl border border-zinc-800 outline-none"
                readOnly
              />
            </div>
            <div className="col-span-1">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 block">
                Cidade
              </label>
              <input
                {...register('city')}
                className="w-full p-4 bg-zinc-950/50 text-zinc-300 rounded-xl border border-zinc-800 outline-none"
                readOnly
              />
            </div>
            <div className="col-span-1">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 block">
                UF
              </label>
              <input
                {...register('state')}
                className="w-full p-4 bg-zinc-950/50 text-zinc-300 rounded-xl border border-zinc-800 outline-none"
                readOnly
              />
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-zinc-800">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-5 rounded-xl transition-all shadow-[0_0_30px_rgba(16,185,129,0.15)] flex items-center justify-center gap-2 text-lg"
          >
            {isSubmitting
              ? 'Processando...'
              : `Finalizar Compra (R$ ${getTotal().toLocaleString('pt-BR', {
                  minimumFractionDigits: 2,
                })})`}
            {!isSubmitting && <CheckCircle size={22} />}
          </button>
        </div>
      </form>
    </motion.div>
  );
}

// ==========================================
// 5. MAIN COMPONENT (ORQUESTRADOR)
// ==========================================
export default function StoreApp() {
  const { view, items, setView } = useStore();

  return (
    <main className="min-h-screen bg-black font-sans selection:bg-blue-500/30">
      {/* HEADER NAVBAR */}
      <header className="sticky top-0 z-50 bg-black/80 backdrop-blur-xl border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {view !== 'store' && (
              <button
                onClick={() => setView(view === 'checkout' ? 'cart' : 'store')}
                className="text-zinc-400 hover:text-white transition-colors"
              >
                <ArrowLeft size={24} />
              </button>
            )}
            <h1
              className="text-2xl font-extrabold text-white tracking-tighter cursor-pointer"
              onClick={() => setView('store')}
            >
              Tech<span className="text-blue-500">Premium</span>
            </h1>
          </div>

          <button
            onClick={() => setView('cart')}
            className="relative p-2 text-zinc-300 hover:text-white transition-colors bg-zinc-900 rounded-full border border-zinc-800"
          >
            <ShoppingBag size={24} />
            {items.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-black">
                {items.length}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* RENDERIZAÇÃO DINÂMICA DE VIEWS */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {view === 'store' && <StoreView key="store" />}
          {view === 'cart' && <CartView key="cart" />}
          {view === 'checkout' && <CheckoutView key="checkout" />}
        </AnimatePresence>
      </div>
    </main>
  );
}
