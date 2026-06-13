import React, { useState, useEffect } from 'react';

// Types
interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: 'user' | 'admin';
  verified: boolean;
}

interface PizzaOption {
  id: string;
  name: string;
  stock: number;
}

interface Order {
  id: string;
  userId: string;
  userName: string;
  base: string;
  sauce: string;
  cheese: string;
  veggies: string[];
  total: number;
  status: 'Received' | 'In Kitchen' | 'Sent to Delivery';
  createdAt: string;
}

interface CartItem {
  base: string;
  sauce: string;
  cheese: string;
  veggies: string[];
  total: number;
}

// Mock Data
const INITIAL_BASES: PizzaOption[] = [
  { id: 'b1', name: 'Thin Crust', stock: 45 },
  { id: 'b2', name: 'Thick Crust', stock: 32 },
  { id: 'b3', name: 'Stuffed Crust', stock: 28 },
  { id: 'b4', name: 'Gluten-Free', stock: 19 },
  { id: 'b5', name: 'Cheese Burst', stock: 37 },
];

const INITIAL_SAUCES: PizzaOption[] = [
  { id: 's1', name: 'Classic Tomato', stock: 50 },
  { id: 's2', name: 'Spicy Arrabbiata', stock: 25 },
  { id: 's3', name: 'Garlic White Sauce', stock: 30 },
  { id: 's4', name: 'BBQ Sauce', stock: 22 },
  { id: 's5', name: 'Pesto', stock: 18 },
];

const INITIAL_CHEESES: PizzaOption[] = [
  { id: 'c1', name: 'Mozzarella', stock: 60 },
  { id: 'c2', name: 'Cheddar', stock: 35 },
  { id: 'c3', name: 'Parmesan', stock: 28 },
  { id: 'c4', name: 'Vegan Cheese', stock: 15 },
];

const INITIAL_VEGGIES: PizzaOption[] = [
  { id: 'v1', name: 'Mushrooms', stock: 40 },
  { id: 'v2', name: 'Bell Peppers', stock: 55 },
  { id: 'v3', name: 'Onions', stock: 70 },
  { id: 'v4', name: 'Olives', stock: 33 },
  { id: 'v5', name: 'Jalapeños', stock: 27 },
  { id: 'v6', name: 'Pineapple', stock: 19 },
  { id: 'v7', name: 'Spinach', stock: 25 },
];

const PIZZA_VARIETIES = [
  { name: "Margherita", desc: "Classic tomato, mozzarella & fresh basil" },
  { name: "Pepperoni Feast", desc: "Spicy pepperoni with extra cheese" },
  { name: "Veggie Supreme", desc: "Loaded with mushrooms, peppers & olives" },
  { name: "BBQ Chicken", desc: "Grilled chicken, onions & smoky BBQ sauce" },
];

const LOW_STOCK_THRESHOLD = 20;

export default function App() {
  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [view, setView] = useState<'landing' | 'login' | 'register' | 'verify' | 'forgot'>('landing');
  const [authMode, setAuthMode] = useState<'user' | 'admin'>('user');
  
  // Forms
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [verifyEmail, setVerifyEmail] = useState('');
  const [verifyCode, setVerifyCode] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Pizza Builder
  const [step, setStep] = useState(1);
  const [selectedBase, setSelectedBase] = useState('');
  const [selectedSauce, setSelectedSauce] = useState('');
  const [selectedCheese, setSelectedCheese] = useState('');
  const [selectedVeggies, setSelectedVeggies] = useState<string[]>([]);
  const [cart, setCart] = useState<CartItem | null>(null);
  const [showPayment, setShowPayment] = useState(false);

  // Data
  const [bases, setBases] = useState<PizzaOption[]>(INITIAL_BASES);
  const [sauces, setSauces] = useState<PizzaOption[]>(INITIAL_SAUCES);
  const [cheeses, setCheeses] = useState<PizzaOption[]>(INITIAL_CHEESES);
  const [veggies, setVeggies] = useState<PizzaOption[]>(INITIAL_VEGGIES);
  const [orders, setOrders] = useState<Order[]>([]);
  const [userOrders, setUserOrders] = useState<Order[]>([]);

  // Load from localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      const user = JSON.parse(savedUser);
      setCurrentUser(user);
      setView('landing');
    }
    
    const savedOrders = localStorage.getItem('orders');
    if (savedOrders) setOrders(JSON.parse(savedOrders));
    
    const savedBases = localStorage.getItem('bases');
    if (savedBases) setBases(JSON.parse(savedBases));
    const savedSauces = localStorage.getItem('sauces');
    if (savedSauces) setSauces(JSON.parse(savedSauces));
    const savedCheeses = localStorage.getItem('cheeses');
    if (savedCheeses) setCheeses(JSON.parse(savedCheeses));
    const savedVeggies = localStorage.getItem('veggies');
    if (savedVeggies) setVeggies(JSON.parse(savedVeggies));
  }, []);

  // Save to localStorage
  const saveData = (newOrders?: Order[], newBases?: PizzaOption[]) => {
    if (newOrders) {
      localStorage.setItem('orders', JSON.stringify(newOrders));
      setOrders(newOrders);
    }
    if (newBases) {
      localStorage.setItem('bases', JSON.stringify(newBases));
      setBases(newBases);
    }
    localStorage.setItem('sauces', JSON.stringify(sauces));
    localStorage.setItem('cheeses', JSON.stringify(cheeses));
    localStorage.setItem('veggies', JSON.stringify(veggies));
  };

  // Auth Functions
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!formData.name || !formData.email || !formData.password) {
      setError('All fields are required');
      return;
    }

    const users: User[] = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.find(u => u.email === formData.email)) {
      setError('Email already registered');
      return;
    }

    const newUser: User = {
      id: Date.now().toString(),
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role: authMode,
      verified: false,
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    setVerifyEmail(formData.email);
    setMessage('Registration successful! Please verify your email.');
    setView('verify');
    setFormData({ name: '', email: '', password: '' });
  };

  const handleVerify = () => {
    if (verifyCode !== '1234') {
      setError('Invalid verification code. Use 1234 for demo.');
      return;
    }

    const users: User[] = JSON.parse(localStorage.getItem('users') || '[]');
    const updatedUsers = users.map(u => 
      u.email === verifyEmail ? { ...u, verified: true } : u
    );
    localStorage.setItem('users', JSON.stringify(updatedUsers));
    
    setMessage('Email verified! You can now login.');
    setView('login');
    setVerifyCode('');
    setError('');
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const users: User[] = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => 
      u.email === formData.email && 
      u.password === formData.password &&
      u.role === authMode
    );

    if (!user) {
      setError('Invalid credentials or wrong account type');
      return;
    }
    if (!user.verified) {
      setError('Please verify your email first');
      return;
    }

    setCurrentUser(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
    setFormData({ name: '', email: '', password: '' });
    setView('landing');
  };

  const handleForgotPassword = () => {
    if (!resetEmail) {
      setError('Enter your email');
      return;
    }
    setMessage(`Password reset link sent to ${resetEmail} (Demo: Use any password)`);
    setView('login');
    setResetEmail('');
  };

  const logout = () => {
    localStorage.removeItem('currentUser');
    setCurrentUser(null);
    setView('landing');
    resetBuilder();
  };

  // Pizza Builder
  const resetBuilder = () => {
    setStep(1);
    setSelectedBase('');
    setSelectedSauce('');
    setSelectedCheese('');
    setSelectedVeggies([]);
    setCart(null);
    setShowPayment(false);
  };

  const addVeggie = (veggie: string) => {
    if (!selectedVeggies.includes(veggie)) {
      setSelectedVeggies([...selectedVeggies, veggie]);
    }
  };

  const removeVeggie = (veggie: string) => {
    setSelectedVeggies(selectedVeggies.filter(v => v !== veggie));
  };

  const calculateTotal = () => {
    return 249 + (selectedVeggies.length * 25);
  };

  const proceedToCheckout = () => {
    if (!selectedBase || !selectedSauce || !selectedCheese) {
      setError('Please complete all selections');
      return;
    }
    const item: CartItem = {
      base: selectedBase,
      sauce: selectedSauce,
      cheese: selectedCheese,
      veggies: selectedVeggies,
      total: calculateTotal(),
    };
    setCart(item);
    setShowPayment(true);
  };

  // Razorpay Simulation
  const handleRazorpayPayment = (success: boolean) => {
    if (!success || !cart || !currentUser) return;

    // Deduct stock
    const newBases = bases.map(b => b.name === selectedBase ? { ...b, stock: b.stock - 1 } : b);
    const newSauces = sauces.map(s => s.name === selectedSauce ? { ...s, stock: s.stock - 1 } : s);
    const newCheeses = cheeses.map(c => c.name === selectedCheese ? { ...c, stock: c.stock - 1 } : c);
    const newVeggiesList = veggies.map(v => 
      selectedVeggies.includes(v.name) ? { ...v, stock: v.stock - 1 } : v
    );

    setBases(newBases);
    setSauces(newSauces);
    setCheeses(newCheeses);
    setVeggies(newVeggiesList);

    // Create Order
    const newOrder: Order = {
      id: 'ORD' + Date.now().toString().slice(-6),
      userId: currentUser.id,
      userName: currentUser.name,
      base: selectedBase,
      sauce: selectedSauce,
      cheese: selectedCheese,
      veggies: selectedVeggies,
      total: cart.total,
      status: 'Received',
      createdAt: new Date().toISOString(),
    };

    const updatedOrders = [...orders, newOrder];
    saveData(updatedOrders, newBases);
    
    // Update user orders
    setUserOrders(prev => [...prev, newOrder]);

    setMessage(`Order placed! Order ID: ${newOrder.id}`);
    setShowPayment(false);
    resetBuilder();
    
    // Check low stock
    checkLowStock(newBases, newSauces, newCheeses, newVeggiesList);
  };

  const checkLowStock = (b: PizzaOption[], s: PizzaOption[], c: PizzaOption[], v: PizzaOption[]) => {
    const lowItems = [...b, ...s, ...c, ...v].filter(item => item.stock < LOW_STOCK_THRESHOLD);
    if (lowItems.length > 0) {
      console.log('%c[EMAIL ALERT] Low stock notification sent to admin@pizzashop.com', 'color:#f59e0b');
    }
  };

  // Admin Functions
  const updateOrderStatus = (orderId: string, newStatus: Order['status']) => {
    const updated = orders.map(o => 
      o.id === orderId ? { ...o, status: newStatus } : o
    );
    saveData(updated);
    
    // Update user view
    setUserOrders(updated.filter(o => currentUser && o.userId === currentUser.id));
  };

  const updateInventory = (type: string, id: string, newStock: number) => {
    if (type === 'base') {
      const updated = bases.map(b => b.id === id ? { ...b, stock: newStock } : b);
      setBases(updated);
      saveData(undefined, updated);
    } else if (type === 'sauce') {
      const updated = sauces.map(s => s.id === id ? { ...s, stock: newStock } : s);
      setSauces(updated);
    } else if (type === 'cheese') {
      const updated = cheeses.map(c => c.id === id ? { ...c, stock: newStock } : c);
      setCheeses(updated);
    } else if (type === 'veggie') {
      const updated = veggies.map(v => v.id === id ? { ...v, stock: newStock } : v);
      setVeggies(updated);
    }
  };

  // Load user orders
  useEffect(() => {
    if (currentUser) {
      const myOrders = orders.filter(o => o.userId === currentUser.id);
      setUserOrders(myOrders);
    }
  }, [orders, currentUser]);

  // Render
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white">
        {/* Landing */}
        {view === 'landing' && (
          <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center">
            <div className="text-7xl mb-4">🍕</div>
            <h1 className="text-6xl font-bold tracking-tighter mb-3">PizzaCraft</h1>
            <p className="text-xl text-zinc-400 mb-10">Build your perfect pizza</p>
            
            <div className="flex gap-4">
              <button onClick={() => { setAuthMode('user'); setView('login'); }} 
                className="px-9 py-4 bg-white text-black rounded-2xl font-semibold">User Login</button>
              <button onClick={() => { setAuthMode('admin'); setView('login'); }} 
                className="px-9 py-4 bg-zinc-800 hover:bg-zinc-700 rounded-2xl font-semibold">Admin Login</button>
            </div>
            <button onClick={() => { setAuthMode('user'); setView('register'); }} className="mt-4 text-sm text-zinc-400 hover:text-white">
              Create new account
            </button>
          </div>
        )}

        {/* Auth Forms */}
        {(view === 'login' || view === 'register' || view === 'verify' || view === 'forgot') && (
          <div className="max-w-md mx-auto pt-20 px-6">
            <div className="text-center mb-8">
              <div className="text-4xl mb-3">🍕</div>
              <h2 className="text-3xl font-semibold">{view === 'login' ? 'Welcome Back' : view === 'register' ? 'Create Account' : view === 'verify' ? 'Verify Email' : 'Reset Password'}</h2>
            </div>

            {error && <div className="mb-4 p-4 bg-red-950 text-red-400 rounded-2xl text-sm">{error}</div>}
            {message && <div className="mb-4 p-4 bg-emerald-950 text-emerald-400 rounded-2xl text-sm">{message}</div>}

            {view === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4">
                <input type="email" placeholder="Email" className="w-full p-4 bg-zinc-900 rounded-2xl" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} required />
                <input type="password" placeholder="Password" className="w-full p-4 bg-zinc-900 rounded-2xl" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} required />
                <button type="submit" className="w-full py-4 bg-emerald-600 rounded-2xl font-semibold">Login as {authMode}</button>
                <div className="flex justify-between text-sm">
                  <button type="button" onClick={() => setView('forgot')} className="text-zinc-400">Forgot password?</button>
                  <button type="button" onClick={() => setView('register')} className="text-emerald-400">Create account</button>
                </div>
              </form>
            )}

            {view === 'register' && (
              <form onSubmit={handleRegister} className="space-y-4">
                <input type="text" placeholder="Full Name" className="w-full p-4 bg-zinc-900 rounded-2xl" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
                <input type="email" placeholder="Email" className="w-full p-4 bg-zinc-900 rounded-2xl" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} required />
                <input type="password" placeholder="Password" className="w-full p-4 bg-zinc-900 rounded-2xl" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} required />
                <button type="submit" className="w-full py-4 bg-white text-black rounded-2xl font-semibold">Register as {authMode}</button>
                <button type="button" onClick={() => setView('login')} className="w-full text-sm text-zinc-400">Back to login</button>
              </form>
            )}

            {view === 'verify' && (
              <div className="space-y-4">
                <p className="text-center text-sm text-zinc-400">Enter the verification code sent to {verifyEmail}</p>
                <input type="text" placeholder="Enter code (1234)" className="w-full p-4 bg-zinc-900 rounded-2xl text-center text-2xl tracking-[8px]" value={verifyCode} onChange={e => setVerifyCode(e.target.value)} maxLength={4} />
                <button onClick={handleVerify} className="w-full py-4 bg-emerald-600 rounded-2xl font-semibold">Verify Email</button>
              </div>
            )}

            {view === 'forgot' && (
              <div className="space-y-4">
                <input type="email" placeholder="Your email" className="w-full p-4 bg-zinc-900 rounded-2xl" value={resetEmail} onChange={e => setResetEmail(e.target.value)} />
                <button onClick={handleForgotPassword} className="w-full py-4 bg-white text-black rounded-2xl font-semibold">Send Reset Link</button>
                <button onClick={() => setView('login')} className="w-full text-sm text-zinc-400">Back</button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // ==================== ADMIN DASHBOARD ====================
  if (currentUser.role === 'admin') {
    const lowStockItems = [...bases, ...sauces, ...cheeses, ...veggies].filter(i => i.stock < LOW_STOCK_THRESHOLD);

    return (
      <div className="min-h-screen bg-zinc-950 text-white p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-10">
            <div>
              <div className="text-emerald-400 text-sm">ADMIN PANEL</div>
              <h1 className="text-4xl font-semibold">PizzaCraft Dashboard</h1>
            </div>
            <button onClick={logout} className="px-6 py-2.5 bg-zinc-800 rounded-xl text-sm">Logout</button>
          </div>

          {/* Low Stock Alert */}
          {lowStockItems.length > 0 && (
            <div className="mb-8 p-5 bg-amber-950 border border-amber-900 rounded-2xl text-amber-400 text-sm">
              ⚠️ Low Stock Alert: {lowStockItems.length} items below threshold. Email notification sent to admin@pizzashop.com
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Orders Management */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Incoming Orders</h2>
              <div className="space-y-3">
                {orders.length === 0 && <div className="text-zinc-500">No orders yet</div>}
                {orders.map(order => (
                  <div key={order.id} className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800">
                    <div className="flex justify-between mb-3">
                      <div>
                        <div className="font-medium">{order.userName}</div>
                        <div className="text-xs text-zinc-500">{order.id}</div>
                      </div>
                      <div className="text-right text-sm">₹{order.total}</div>
                    </div>
                    <div className="text-sm text-zinc-400 mb-4">
                      {order.base} • {order.sauce} • {order.cheese}
                    </div>
                    <div className="flex gap-2">
                      {(['Received', 'In Kitchen', 'Sent to Delivery'] as const).map(status => (
                        <button key={status} onClick={() => updateOrderStatus(order.id, status)}
                          className={`px-3 py-1 text-xs rounded-full ${order.status === status ? 'bg-emerald-600' : 'bg-zinc-800'}`}>
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Inventory Management */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Inventory Management</h2>
              {[
                { title: 'Pizza Bases', data: bases, type: 'base' },
                { title: 'Sauces', data: sauces, type: 'sauce' },
                { title: 'Cheeses', data: cheeses, type: 'cheese' },
                { title: 'Veggies', data: veggies, type: 'veggie' },
              ].map(section => (
                <div key={section.title} className="mb-6">
                  <div className="text-sm text-zinc-400 mb-2">{section.title}</div>
                  <div className="grid grid-cols-2 gap-2">
                    {section.data.map(item => (
                      <div key={item.id} className="flex items-center bg-zinc-900 px-4 py-3 rounded-xl text-sm">
                        <div className="flex-1">{item.name}</div>
                        <input type="number" value={item.stock} onChange={(e) => updateInventory(section.type, item.id, parseInt(e.target.value) || 0)}
                          className="w-16 bg-zinc-950 text-center rounded-lg py-1 text-emerald-400" />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== USER DASHBOARD ====================
  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-10">
          <div>
            <div className="text-emerald-400">Welcome back,</div>
            <div className="text-3xl font-semibold">{currentUser.name}</div>
          </div>
          <button onClick={logout} className="px-6 py-2 bg-zinc-800 rounded-xl text-sm">Logout</button>
        </div>

        {/* Pizza Varieties */}
        <div className="mb-12">
          <h2 className="text-xl mb-4 text-zinc-400">Signature Pizzas</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {PIZZA_VARIETIES.map((pizza, i) => (
              <div key={i} className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800">
                <div className="font-medium mb-1">{pizza.name}</div>
                <div className="text-sm text-zinc-400">{pizza.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Custom Pizza Builder */}
        {!showPayment && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold">Build Your Pizza</h2>
              <button onClick={resetBuilder} className="text-sm text-zinc-400">Reset</button>
            </div>

            {/* Stepper */}
            <div className="flex gap-2 mb-8">
              {[1,2,3,4].map(s => (
                <div key={s} className={`flex-1 h-1 rounded ${step >= s ? 'bg-emerald-500' : 'bg-zinc-800'}`} />
              ))}
            </div>

            {/* Step Content */}
            {step === 1 && (
              <div>
                <h3 className="font-medium mb-4">Choose Pizza Base</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {bases.map(b => (
                    <button key={b.id} onClick={() => { setSelectedBase(b.name); setStep(2); }}
                      disabled={b.stock === 0}
                      className={`p-5 rounded-2xl border text-left ${selectedBase === b.name ? 'border-emerald-500 bg-emerald-950' : 'border-zinc-800 bg-zinc-900'} disabled:opacity-40`}>
                      {b.name} <div className="text-xs text-zinc-500 mt-1">{b.stock} left</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h3 className="font-medium mb-4">Choose Sauce</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {sauces.map(s => (
                    <button key={s.id} onClick={() => { setSelectedSauce(s.name); setStep(3); }}
                      className={`p-5 rounded-2xl border text-left ${selectedSauce === s.name ? 'border-emerald-500 bg-emerald-950' : 'border-zinc-800 bg-zinc-900'}`}>
                      {s.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h3 className="font-medium mb-4">Select Cheese</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {cheeses.map(c => (
                    <button key={c.id} onClick={() => { setSelectedCheese(c.name); setStep(4); }}
                      className={`p-5 rounded-2xl border text-left ${selectedCheese === c.name ? 'border-emerald-500 bg-emerald-950' : 'border-zinc-800 bg-zinc-900'}`}>
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 4 && (
              <div>
                <h3 className="font-medium mb-4">Add Veggies</h3>
                <div className="flex flex-wrap gap-2 mb-6">
                  {veggies.map(v => (
                    <button key={v.id} onClick={() => selectedVeggies.includes(v.name) ? removeVeggie(v.name) : addVeggie(v.name)}
                      className={`px-4 py-2 rounded-full text-sm border ${selectedVeggies.includes(v.name) ? 'bg-emerald-600 border-emerald-500' : 'border-zinc-700'}`}>
                      {v.name}
                    </button>
                  ))}
                </div>
                <button onClick={proceedToCheckout} className="w-full py-4 bg-emerald-600 rounded-2xl font-semibold text-lg">Continue to Checkout • ₹{calculateTotal()}</button>
              </div>
            )}
          </div>
        )}

        {/* Razorpay Checkout */}
        {showPayment && cart && (
          <div className="max-w-md mx-auto mt-12 bg-zinc-900 p-8 rounded-3xl border border-zinc-800 text-center">
            <div className="text-5xl mb-4">💳</div>
            <div className="text-xl mb-1">Razorpay Test Mode</div>
            <div className="text-emerald-400 text-sm mb-8">Secure Payment Gateway</div>
            
            <div className="bg-zinc-950 p-5 rounded-2xl mb-8 text-left text-sm">
              <div>{cart.base} + {cart.sauce}</div>
              <div>{cart.cheese} + {cart.veggies.length} toppings</div>
              <div className="mt-3 pt-3 border-t border-zinc-800 text-xl font-semibold">₹{cart.total}</div>
            </div>

            <button onClick={() => handleRazorpayPayment(true)} className="w-full py-4 bg-emerald-600 rounded-2xl font-semibold mb-3">
              Pay with Razorpay (Test Success)
            </button>
            <button onClick={() => setShowPayment(false)} className="text-sm text-zinc-400">Cancel</button>
          </div>
        )}

        {/* My Orders */}
        {userOrders.length > 0 && (
          <div className="mt-16">
            <h2 className="text-xl mb-4">My Orders</h2>
            <div className="space-y-3">
              {userOrders.map(order => (
                <div key={order.id} className="bg-zinc-900 p-5 rounded-2xl flex justify-between items-center">
                  <div>
                    <div className="font-medium">{order.id}</div>
                    <div className="text-sm text-zinc-400">{order.base} • {order.sauce}</div>
                  </div>
                  <div className={`px-4 py-1 rounded-full text-xs font-medium ${order.status === 'Sent to Delivery' ? 'bg-emerald-600' : 'bg-zinc-700'}`}>
                    {order.status}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
