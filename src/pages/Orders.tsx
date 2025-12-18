import Header from '@/components/Header';
import EmptyState from '@/components/EmptyState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { fetchOrders } from '@/lib/api';
import { Package, ShoppingBag, Truck, CheckCircle, Clock, XCircle, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

interface Order {
  id: string;
  amount: string;
  paymentStatus: string;
  orderStatus: string;
  trackingNumber?: string;
  createdAt: string;
  auction: {
    id: string;
    title: string;
    imageUrl: string;
  };
  buyer: {
    id: string;
    username: string;
    name?: string;
  };
  seller: {
    id: string;
    username: string;
    name?: string;
  };
  reviews: { id: string; rating: number }[];
}

const statusConfig: Record<string, { color: string; icon: React.ReactNode }> = {
  PENDING: { color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30', icon: <Clock className="w-4 h-4" /> },
  PAID: { color: 'bg-blue-500/20 text-blue-400 border-blue-500/30', icon: <CheckCircle className="w-4 h-4" /> },
  SHIPPED: { color: 'bg-purple-500/20 text-purple-400 border-purple-500/30', icon: <Truck className="w-4 h-4" /> },
  DELIVERED: { color: 'bg-green-500/20 text-green-400 border-green-500/30', icon: <CheckCircle className="w-4 h-4" /> },
  CANCELLED: { color: 'bg-red-500/20 text-red-400 border-red-500/30', icon: <XCircle className="w-4 h-4" /> },
};

const OrderCard = ({ order, role }: { order: Order; role: 'buyer' | 'seller' }) => {
  const config = statusConfig[order.orderStatus] || statusConfig.PENDING;
  const otherParty = role === 'buyer' ? order.seller : order.buyer;

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border hover:border-primary/30 transition-all">
      <CardContent className="p-4">
        <div className="flex gap-4">
          {/* Image */}
          <div className="w-24 h-24 rounded-lg overflow-hidden bg-muted flex-shrink-0">
            <img 
              src={order.auction.imageUrl} 
              alt={order.auction.title}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Details */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-semibold text-foreground truncate">
                {order.auction.title}
              </h3>
              <Badge className={`${config.color} flex items-center gap-1 flex-shrink-0`}>
                {config.icon}
                {order.orderStatus}
              </Badge>
            </div>

            <p className="text-sm text-muted-foreground mb-1">
              {role === 'buyer' ? 'Seller' : 'Buyer'}: {otherParty.name || otherParty.username}
            </p>

            <p className="text-lg font-bold text-primary mb-2">
              ${parseFloat(order.amount).toLocaleString()}
            </p>

            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {new Date(order.createdAt).toLocaleDateString()}
              </span>
              
              <Link to={`/orders/${order.id}`}>
                <Button size="sm" variant="outline">
                  View Details
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const Orders = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'buyer' | 'seller'>('all');

  useEffect(() => {
    loadOrders();
  }, [activeTab]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const role = activeTab === 'all' ? undefined : activeTab;
      const data = await fetchOrders(role);
      setOrders(data.orders || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to load orders",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const buyerOrders = orders.filter(o => o.buyer);
  const sellerOrders = orders.filter(o => o.seller);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/95">
      <Header />
      <div className="container mx-auto px-6 pt-32 pb-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">
              My <span className="text-gradient-primary">Orders</span>
            </h1>
            <p className="text-muted-foreground">
              Track your purchases and sales
            </p>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="mb-6">
            <TabsTrigger value="all" className="flex items-center gap-2">
              <Package className="w-4 h-4" />
              All Orders
            </TabsTrigger>
            <TabsTrigger value="buyer" className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4" />
              Purchases
            </TabsTrigger>
            <TabsTrigger value="seller" className="flex items-center gap-2">
              <Truck className="w-4 h-4" />
              Sales
            </TabsTrigger>
          </TabsList>

          {loading ? (
            <div className="text-center py-20">
              <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-primary" />
              <p className="text-muted-foreground">Loading orders...</p>
            </div>
          ) : orders.length === 0 ? (
            <EmptyState
              type="no-orders"
              title="No orders yet"
              description={
                activeTab === 'buyer' 
                  ? "You haven't won any auctions yet. Start bidding to win items!"
                  : activeTab === 'seller'
                  ? "None of your auctions have ended with a sale. Create auctions to start selling!"
                  : "You don't have any orders yet. Browse auctions to get started!"
              }
              actionLabel="Browse Auctions"
              onAction={() => navigate('/')}
            />
          ) : (
            <>
              <TabsContent value="all">
                <div className="grid gap-4">
                  {orders.map(order => (
                    <OrderCard 
                      key={order.id} 
                      order={order} 
                      role={order.buyer ? 'buyer' : 'seller'} 
                    />
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="buyer">
                <div className="grid gap-4">
                  {buyerOrders.map(order => (
                    <OrderCard key={order.id} order={order} role="buyer" />
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="seller">
                <div className="grid gap-4">
                  {sellerOrders.map(order => (
                    <OrderCard key={order.id} order={order} role="seller" />
                  ))}
                </div>
              </TabsContent>
            </>
          )}
        </Tabs>
      </div>
    </div>
  );
};

export default Orders;
