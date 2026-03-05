# AHH Product Shield - Smart Product Authenticity Checker

## Current State
New project. No existing backend or frontend code.

## Requested Changes (Diff)

### Add
- Product registration system: admins can register authentic products with a unique product ID, name, brand, description, and serial number
- Authenticity verification: users can scan/enter a product code or serial number to check if it is genuine
- Product database: store registered products with metadata (name, brand, category, serial, registration date, status)
- Verification history: track each verification attempt (product ID, timestamp, result)
- Admin panel: add, view, and manage registered authentic products
- Public checker page: anyone can enter a product code and see authenticity result (genuine/counterfeit/not found)
- Result display: clear visual feedback — green for authentic, red for counterfeit/not found, with product details if genuine
- "AHH Product Shield" branding with shield logo on all pages

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan
1. Backend (Motoko):
   - Data model: Product (id, name, brand, category, description, serialNumber, registeredAt, isActive)
   - Data model: VerificationRecord (id, productCode, checkedAt, result)
   - Functions: registerProduct, getProduct, getAllProducts, verifyProduct, getVerificationHistory, deactivateProduct
   - Authorization: admin-only for registration/management; public for verification

2. Frontend:
   - Landing/Home page with hero section and AHH Product Shield logo
   - Product Checker page: prominent input field for product code/serial, verify button, result card
   - Admin page: form to register new products, list of registered products with status
   - Navigation between pages
   - Responsive layout with shield branding throughout
