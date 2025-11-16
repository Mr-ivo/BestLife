'use client';

import { useState, useEffect, useContext } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { PanierContext } from '@/context/PanierContext';
import { API_ENDPOINTS, API_BASE_URL } from '@/config/api';

export default function DetailProduitPage() {
  const params = useParams();
  const { ajouterAuPanier } = useContext(PanierContext);
  const [produit, setProduit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    fetchProduct();
  }, [params.id]);

  const fetchProduct = async () => {
    try {
      const response = await fetch(API_ENDPOINTS.PRODUCT(params.id));
      const data = await response.json();
      
      if (data.success) {
        // Construct proper image URL with API_BASE_URL
        const product = {
          ...data.data,
          image: data.data.image?.startsWith('http') 
            ? data.data.image 
            : `${API_BASE_URL}${data.data.image}`
        };
        setProduit(product);
      } else {
        console.error('Product not found:', data.message);
      }
    } catch (error) {
      console.error('Error fetching product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAjouterPanier = () => {
    if (produit) {
      ajouterAuPanier(produit, 1);
      setMessage('✓ Produit ajouté au panier !');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500"></div>
      </div>
    );
  }

  if (!produit) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Produit non trouvé</h2>
          <Link href="/produits" className="text-blue-600 hover:underline">Retour aux produits</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 text-sm text-gray-600">
          <Link href="/" className="hover:text-yellow-400">Accueil</Link>
          <span className="mx-2">/</span>
          <Link href="/produits" className="hover:text-yellow-400">Produits</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-900">{produit.nom}</span>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              {/* Main Image */}
              <div className="bg-gray-100 rounded-lg flex items-center justify-center h-96 relative overflow-hidden mb-4">
                <Image 
                  src={produit.images && produit.images[selectedImage] ? produit.images[selectedImage] : produit.image} 
                  alt={produit.nom} 
                  fill
                  className="object-contain p-8"
                  unoptimized={produit.image?.startsWith('http')}
                />
              </div>
              
              {/* Thumbnail Gallery */}
              <div className="grid grid-cols-4 gap-3">
                {(() => {
                  const images = produit.images && produit.images.length > 0 
                    ? produit.images 
                    : [produit.image, produit.image, produit.image, produit.image];
                  
                  return images.slice(0, 4).map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`relative h-20 bg-gray-100 rounded-lg overflow-hidden border-2 transition ${
                        selectedImage === index 
                          ? 'border-amber-600 ring-2 ring-amber-200' 
                          : 'border-gray-300 hover:border-amber-400'
                      }`}
                    >
                      <Image 
                        src={img}
                        alt={`${produit.nom} - Image ${index + 1}`}
                        fill
                        className="object-contain p-2"
                        unoptimized={img?.startsWith('http')}
                      />
                    </button>
                  ));
                })()}
              </div>
            </div>

            <div>
              <div className="text-sm text-yellow-600 font-bold mb-2 uppercase">{produit.marque}</div>
              <h1 className="text-3xl font-bold mb-4">{produit.nom}</h1>
              <div className="flex items-center mb-6">
                <div>
                  {produit.ancienPrix && (
                    <span className="text-lg text-red-500 line-through font-semibold block">
                      {produit.ancienPrix.toLocaleString()} CFA
                    </span>
                  )}
                  <span className="text-4xl font-bold text-black">{produit.prix.toLocaleString()} CFA</span>
                </div>
                <span className="ml-4 px-4 py-2 rounded-full text-sm bg-green-100 text-green-800 font-bold">
                  {produit.stock} en stock
                </span>
              </div>
              <p className="text-gray-700 mb-6">{produit.description}</p>

              {/* Section Garanties */}
              <div className="mb-6 bg-gray-50 rounded-lg p-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex items-center space-x-3">
                    <span className="text-green-600 text-xl">✓</span>
                    <span className="text-sm font-semibold text-gray-700">Livraison gratuite</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="text-green-600 text-xl">✓</span>
                    <span className="text-sm font-semibold text-gray-700">Paiement à la livraison</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="text-green-600 text-xl">✓</span>
                    <span className="text-sm font-semibold text-gray-700">Garantie 100% Satisfait</span>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="font-bold text-lg mb-3">Caractéristiques principales</h3>
                <ul className="space-y-2">
                  {produit.caracteristiques && produit.caracteristiques.map((carac, index) => (
                    <li key={index} className="flex items-center text-gray-700">
                      <span className="text-green-600 mr-2">✓</span>{carac}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t pt-6">
                <button onClick={handleAjouterPanier} disabled={produit.stock === 0}
                  className="w-full bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-400 text-black font-bold py-4 rounded-lg transition transform hover:scale-105 mb-4">
                  {produit.stock > 0 ? ' Ajouter au panier' : 'Rupture de stock'}
                </button>
                {message && (
                  <div className="mt-4 bg-green-50 border-l-4 border-green-500 text-green-700 px-4 py-3 rounded font-semibold">{message}</div>
                )}
                <p className="text-sm text-gray-600 mt-4 text-center">
                  Vous pourrez modifier la quantité dans votre panier
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
