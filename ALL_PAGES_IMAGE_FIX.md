# Complete Image Fix - All Pages

## Summary
Fixed image loading across all pages to properly fetch and display images from the backend API.

## Pages Updated

### 1. ✅ Homepage (`src/app/page.jsx`)
**Changes:**
- Added `API_BASE_URL` import
- Added `useEffect` to fetch products from backend API
- Constructs full image URLs: `http://localhost:5000/uploads/products/...`
- Added loading state and error handling
- Dynamic product display with backend data

**Image URL Construction:**
```javascript
image: product.image?.startsWith('http') 
  ? product.image 
  : `${API_BASE_URL}${product.image}`
```

### 2. ✅ Products Listing Page (`src/app/produits/page.jsx`)
**Changes:**
- Added `API_BASE_URL` import
- Updated `fetchProducts()` to construct proper image URLs
- Maps all products with full backend image URLs

**Before:** `product.image` → `/uploads/products/image.jpg`
**After:** `product.image` → `http://localhost:5000/uploads/products/image.jpg`

### 3. ✅ Product Detail Page (`src/app/produits/[id]/page.jsx`)
**Changes:**
- Added `API_BASE_URL` import
- Updated `fetchProduct()` to construct proper image URLs
- Single product image now loads from backend

**Implementation:**
```javascript
const product = {
  ...data.data,
  image: data.data.image?.startsWith('http') 
    ? data.data.image 
    : `${API_BASE_URL}${data.data.image}`
};
```

### 4. ✅ Admin Products Page (`src/app/admin/produits/page.jsx`)
**Changes:**
- Already had `API_BASE_URL` imported
- Updated `fetchProducts()` to construct proper image URLs
- Admin panel now displays product images correctly

### 5. ✅ Shopping Cart Page (`src/app/panier/page.jsx`)
**No changes needed:**
- Cart displays products that were already added
- Since we fixed image URLs at the source (when fetching), cart automatically has correct URLs
- Products added to cart now have proper backend image URLs

**Note:** Users may need to clear their cart localStorage if they have old items with incorrect image paths.

## Configuration Updates

### Next.js Config (`next.config.mjs`)
Updated image domain configuration:
```javascript
images: {
  remotePatterns: [
    {
      protocol: 'https',
      hostname: '**',
    },
    {
      protocol: 'http',
      hostname: 'localhost',
      port: '5000',
      pathname: '/uploads/**',
    },
    {
      protocol: 'http',
      hostname: 'localhost',
      pathname: '/uploads/**',
    },
  ],
  unoptimized: false,
}
```

## How It Works

### Data Flow:
1. **Backend** stores images in `backend/uploads/products/`
2. **Backend API** returns image paths like `/uploads/products/filename.jpg`
3. **Frontend** fetches products and prepends `API_BASE_URL`
4. **Final URL**: `http://localhost:5000/uploads/products/filename.jpg`
5. **Next.js Image** component loads from backend server

### Image URL Handling:
- **Relative paths**: `/uploads/...` → Prepended with `API_BASE_URL`
- **Absolute URLs**: `http://...` → Used as-is
- **Dynamic**: Works in both development and production

## Testing Checklist

- [x] Homepage displays products with images from backend
- [x] Products listing page shows all product images
- [x] Product detail page displays product image
- [x] Admin panel shows product images in table
- [x] Shopping cart displays product images
- [x] Images load from `http://localhost:5000/uploads/products/`

## Backend Requirements

### Backend must be running:
```bash
cd backend
npm start
```

### Backend serves images via:
```javascript
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
```

### Image directory structure:
```
backend/
  └── uploads/
      └── products/
          ├── image1.jpg
          ├── image2.png
          └── ...
```

## Environment Variables

**Optional** - Create `.env.local` in root (defaults to localhost:5000):
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

## For Production

When deploying to production:
1. Update `NEXT_PUBLIC_API_URL` to your production backend URL
2. Update `next.config.mjs` remotePatterns with production domain
3. Ensure backend CORS allows frontend domain
4. Verify backend static file serving is enabled

## Troubleshooting

### Images not loading?
1. ✅ Check backend is running on port 5000
2. ✅ Verify images exist in `backend/uploads/products/`
3. ✅ Check browser console for 404 errors
4. ✅ Verify `API_BASE_URL` is correct
5. ✅ Clear browser cache and localStorage

### Old cart items with wrong images?
```javascript
// In browser console:
localStorage.removeItem('panier');
```

## Files Modified

1. ✅ `src/app/page.jsx` - Homepage
2. ✅ `src/app/produits/page.jsx` - Products listing
3. ✅ `src/app/produits/[id]/page.jsx` - Product detail
4. ✅ `src/app/admin/produits/page.jsx` - Admin products
5. ✅ `next.config.mjs` - Image configuration

## Implementation Pattern

All pages now follow this consistent pattern:

```javascript
// 1. Import API_BASE_URL
import { API_ENDPOINTS, API_BASE_URL } from '@/config/api';

// 2. Fetch and construct image URLs
const fetchProducts = async () => {
  const response = await fetch(API_ENDPOINTS.PRODUCTS);
  const data = await response.json();
  
  if (data.success) {
    const productsWithImages = data.data.map(product => ({
      ...product,
      image: product.image?.startsWith('http') 
        ? product.image 
        : `${API_BASE_URL}${product.image}`
    }));
    setProducts(productsWithImages);
  }
};

// 3. Use in Image component
<Image 
  src={product.image} 
  alt={product.nom}
  unoptimized={product.image?.startsWith('http')}
/>
```

## Success! 🎉

All pages now properly load images from the backend API. Images are consistently displayed across:
- Homepage
- Product listings
- Product details
- Admin panel
- Shopping cart
