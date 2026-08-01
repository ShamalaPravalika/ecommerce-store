import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { db } from './server/db';
import { INITIAL_CATEGORIES } from './src/data/initialProducts';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Helper auth extraction middleware
  const getAuthUser = (req: Request) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    const token = authHeader.split(' ')[1];
    return db.getUserByToken(token);
  };

  // --- API ROUTES ---

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Categories
  app.get('/api/categories', (_req: Request, res: Response) => {
    res.json(INITIAL_CATEGORIES);
  });

  // Auth Routes
  app.post('/api/auth/register', (req: Request, res: Response) => {
    try {
      const { name, email, password, role } = req.body;
      if (!name || !email || !password) {
        res.status(400).json({ error: 'Name, email, and password are required.' });
        return;
      }
      const result = db.registerUser(name, email, password, role || 'customer');
      res.status(201).json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Registration failed.' });
    }
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required.' });
        return;
      }
      const result = db.loginUser(email, password);
      res.json(result);
    } catch (err: any) {
      res.status(401).json({ error: err.message || 'Authentication failed.' });
    }
  });

  app.get('/api/auth/me', (req: Request, res: Response) => {
    const user = getAuthUser(req);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized session.' });
      return;
    }
    res.json({ user });
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      db.logoutUser(token);
    }
    res.json({ success: true });
  });

  // Products Routes
  app.get('/api/products', (req: Request, res: Response) => {
    let products = db.getProducts();
    const category = req.query.category as string;
    const search = req.query.search as string;

    if (category && category !== 'all') {
      products = products.filter((p) => p.category === category);
    }

    if (search) {
      const q = search.toLowerCase();
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    res.json(products);
  });

  app.get('/api/products/:id', (req: Request, res: Response) => {
    const product = db.getProductById(req.params.id);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json(product);
  });

  app.post('/api/products', (req: Request, res: Response) => {
    const user = getAuthUser(req);
    if (!user || user.role !== 'admin') {
      res.status(403).json({ error: 'Admin access required.' });
      return;
    }

    try {
      const newProduct = db.addProduct(req.body);
      res.status(201).json(newProduct);
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to create product.' });
    }
  });

  app.put('/api/products/:id', (req: Request, res: Response) => {
    const user = getAuthUser(req);
    if (!user || user.role !== 'admin') {
      res.status(403).json({ error: 'Admin access required.' });
      return;
    }

    const updated = db.updateProduct(req.params.id, req.body);
    if (!updated) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json(updated);
  });

  app.delete('/api/products/:id', (req: Request, res: Response) => {
    const user = getAuthUser(req);
    if (!user || user.role !== 'admin') {
      res.status(403).json({ error: 'Admin access required.' });
      return;
    }

    const success = db.deleteProduct(req.params.id);
    if (!success) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ success: true });
  });

  app.post('/api/products/:id/reviews', (req: Request, res: Response) => {
    const user = getAuthUser(req);
    const { rating, comment } = req.body;

    if (!rating || !comment) {
      res.status(400).json({ error: 'Rating and comment are required.' });
      return;
    }

    const userName = user ? user.name : req.body.userName || 'Anonymous Buyer';
    const userId = user ? user.id : 'guest';

    const updatedProduct = db.addProductReview(req.params.id, {
      userId,
      userName,
      rating: Number(rating),
      comment,
    });

    if (!updatedProduct) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    res.json(updatedProduct);
  });

  // Cart Routes
  app.get('/api/cart', (req: Request, res: Response) => {
    const cartKey = (req.query.key as string) || 'guest';
    const cart = db.getCart(cartKey);
    res.json(cart);
  });

  app.post('/api/cart', (req: Request, res: Response) => {
    const { cartKey, items } = req.body;
    const key = cartKey || 'guest';
    const saved = db.saveCart(key, items || []);
    res.json(saved);
  });

  // Orders Routes
  app.post('/api/orders', (req: Request, res: Response) => {
    try {
      const user = getAuthUser(req);
      const orderData = req.body;

      if (!orderData.items || orderData.items.length === 0) {
        res.status(400).json({ error: 'Cannot place order with empty cart.' });
        return;
      }

      if (user) {
        orderData.userId = user.id;
        orderData.userEmail = user.email;
      }

      const order = db.createOrder(orderData);
      res.status(201).json(order);
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Order creation failed.' });
    }
  });

  app.get('/api/orders', (req: Request, res: Response) => {
    const user = getAuthUser(req);
    if (user && user.role === 'admin') {
      res.json(db.getAllOrders());
      return;
    }

    if (user) {
      res.json(db.getOrdersByUser(user.id, user.email));
      return;
    }

    const email = req.query.email as string;
    if (email) {
      res.json(db.getOrdersByUser(undefined, email));
      return;
    }

    res.status(401).json({ error: 'Login required to view orders.' });
  });

  app.patch('/api/orders/:id/status', (req: Request, res: Response) => {
    const user = getAuthUser(req);
    if (!user || user.role !== 'admin') {
      res.status(403).json({ error: 'Admin access required.' });
      return;
    }

    const { status } = req.body;
    const updated = db.updateOrderStatus(req.params.id, status);
    if (!updated) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json(updated);
  });

  app.post('/api/admin/reset', (req: Request, res: Response) => {
    const user = getAuthUser(req);
    if (!user || user.role !== 'admin') {
      res.status(403).json({ error: 'Admin access required.' });
      return;
    }

    db.resetToSeedData();
    res.json({ success: true, message: 'Database reset to initial state.' });
  });

  // --- VITE DEV OR PRODUCTION STATIC SERVING ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
