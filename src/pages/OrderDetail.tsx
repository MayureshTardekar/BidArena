import Header from '@/components/Header';
import ReviewForm from '@/components/ReviewForm';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { fetchOrderById, updateOrderStatus, fetchOrderReview } from '@/lib/api';
import { 
  ArrowLeft, 
  CheckCircle, 
  Clock, 
  CreditCard, 
  Loader2, 
  MapPin, 
  Package, 
  Star, 
  Truck, 
  User 
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

interface Order {
  id: string;
  amount: string;
  paymentStatus: string;
  orderStatus: string;
  trackingNumber?: string;
  shippingAddress: string;
  shippingCity?: string;
  shippingState?: string;
  shippingZipCode?: string;
  shippingCountry?: string;
  invoiceUrl?: string;
  createdAt: string;
  updatedAt: string;
  auction: {
    id: string;
    title: string;
    description: string;
    imageUrl: string;
    category?: { name: string };
  };
  buyer: {
    id: string;
    username: string;
    name?: string;
    email: string;
    avatar?: string;
  };
  seller: {
    id: string;
    username: string;
    name?: string;
    email: string;
    reputation: number;
  };
  reviews: {
    id: string;
    rating: number;
    comment?: string;
    reviewer: { username: string; name?: string; avatar?: string };
  }[];
}

const statusSteps = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED'];

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [canReview, setCanReview] = useState(false);
  const [hasReview, setHasReview] = useState(false);

  useEffect(() => {
    loadOrder();
  }, [id]);

  const loadOrder = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const data = await fetchOrderById(id);
      setOrder(data);
      
      // Check review status
      const reviewData = await fetchOrderReview(id);
      setHasReview(reviewData.exists);
      setCanReview(reviewData.canReview);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to load order",
        variant: "destructive"
      });
      navigate('/orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus: string) => {
    if (!id) return;
    try {
      setUpdating(true);
      await updateOrderStatus(id, newStatus, newStatus === 'SHIPPED' ? trackingNumber : undefined);
      toast({
        title: "Status Updated",
        description: `Order marked as ${newStatus.toLowerCase()}`
      });
      loadOrder();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update status",
        variant: "destructive"
      });
    } finally {
      setUpdating(false);
    }
  };

  const isBuyer = user?.id === order?.buyer.id;
  const isSeller = user?.id === order?.seller.id;
  const currentStepIndex = statusSteps.indexOf(order?.orderStatus || 'PENDING');

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-6 pt-32 pb-12">
          <div className="text-center py-20">
            <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">Loading order...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-background/95">
        <Header />
        <div className="container mx-auto px-6 pt-32 pb-12">
          <Link 
            to="/orders" 
            className="inline-flex items-center text-muted-foreground hover:text-primary mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Orders
          </Link>
          <div className="text-center py-20">
            <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
            <h3 className="text-xl font-semibold mb-2">Order not found</h3>
            <p className="text-muted-foreground mb-4">
              The order you're looking for doesn't exist or you don't have access to it.
            </p>
            <Link to="/orders">
              <Button>View All Orders</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/95">
      <Header />
      <div className="container mx-auto px-6 pt-32 pb-12">
        <Link 
          to="/orders" 
          className="inline-flex items-center text-muted-foreground hover:text-primary mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Orders
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Header */}
            <Card className="bg-card/50 backdrop-blur-sm border-border">
              <CardContent className="p-6">
                <div className="flex gap-6">
                  <div className="w-32 h-32 rounded-xl overflow-hidden bg-muted flex-shrink-0">
                    <img 
                      src={order.auction.imageUrl} 
                      alt={order.auction.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <h1 className="text-2xl font-bold mb-2">{order.auction.title}</h1>
                    {order.auction.category && (
                      <Badge variant="outline" className="mb-3">
                        {order.auction.category.name}
                      </Badge>
                    )}
                    <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
                      {order.auction.description}
                    </p>
                    <p className="text-3xl font-bold text-primary">
                      ${parseFloat(order.amount).toLocaleString()}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Order Progress */}
            <Card className="bg-card/50 backdrop-blur-sm border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5 text-primary" />
                  Order Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between mb-6">
                  {statusSteps.map((step, index) => (
                    <div key={step} className="flex flex-col items-center flex-1">
                      <div 
                        className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 transition-colors ${
                          index <= currentStepIndex 
                            ? 'bg-primary text-primary-foreground' 
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {index < currentStepIndex ? (
                          <CheckCircle className="w-5 h-5" />
                        ) : index === 0 ? (
                          <Clock className="w-5 h-5" />
                        ) : index === 1 ? (
                          <CreditCard className="w-5 h-5" />
                        ) : index === 2 ? (
                          <Truck className="w-5 h-5" />
                        ) : (
                          <CheckCircle className="w-5 h-5" />
                        )}
                      </div>
                      <span className={`text-xs font-medium ${
                        index <= currentStepIndex ? 'text-primary' : 'text-muted-foreground'
                      }`}>
                        {step}
                      </span>
                      {index < statusSteps.length - 1 && (
                        <div className={`absolute w-full h-0.5 top-5 left-1/2 ${
                          index < currentStepIndex ? 'bg-primary' : 'bg-muted'
                        }`} />
                      )}
                    </div>
                  ))}
                </div>

                {/* Action Buttons */}
                {order.orderStatus === 'PENDING' && isBuyer && (
                  <Link to={`/payment/${order.id}`}>
                    <Button className="w-full">
                      <CreditCard className="w-4 h-4 mr-2" />
                      Pay Now
                    </Button>
                  </Link>
                )}

                {order.orderStatus === 'PAID' && isSeller && (
                  <div className="space-y-4">
                    <div>
                      <Label>Tracking Number (Optional)</Label>
                      <Input
                        value={trackingNumber}
                        onChange={(e) => setTrackingNumber(e.target.value)}
                        placeholder="Enter tracking number"
                        className="mt-2"
                      />
                    </div>
                    <Button 
                      className="w-full" 
                      onClick={() => handleStatusUpdate('SHIPPED')}
                      disabled={updating}
                    >
                      {updating ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Truck className="w-4 h-4 mr-2" />
                      )}
                      Mark as Shipped
                    </Button>
                  </div>
                )}

                {order.orderStatus === 'SHIPPED' && isBuyer && (
                  <Button 
                    className="w-full" 
                    onClick={() => handleStatusUpdate('DELIVERED')}
                    disabled={updating}
                  >
                    {updating ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <CheckCircle className="w-4 h-4 mr-2" />
                    )}
                    Confirm Delivery
                  </Button>
                )}

                {order.trackingNumber && (
                  <div className="mt-4 p-4 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">Tracking Number</p>
                    <p className="font-mono font-semibold">{order.trackingNumber}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Review Section */}
            {order.orderStatus === 'DELIVERED' && isBuyer && (
              <Card className="bg-card/50 backdrop-blur-sm border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-primary" />
                    {hasReview ? 'Your Review' : 'Leave a Review'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {hasReview && order.reviews.length > 0 ? (
                    <div className="flex items-start gap-4">
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star 
                            key={star}
                            className={`w-5 h-5 ${
                              star <= order.reviews[0].rating 
                                ? 'text-yellow-400 fill-yellow-400' 
                                : 'text-muted-foreground'
                            }`}
                          />
                        ))}
                      </div>
                      {order.reviews[0].comment && (
                        <p className="text-muted-foreground">
                          "{order.reviews[0].comment}"
                        </p>
                      )}
                    </div>
                  ) : canReview ? (
                    <ReviewForm orderId={order.id} onSuccess={loadOrder} />
                  ) : (
                    <p className="text-muted-foreground">
                      You can leave a review after the order is delivered.
                    </p>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Shipping Address */}
            <Card className="bg-card/50 backdrop-blur-sm border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <MapPin className="w-5 h-5 text-primary" />
                  Shipping Address
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-foreground">{order.shippingAddress}</p>
                {order.shippingCity && (
                  <p className="text-muted-foreground">
                    {order.shippingCity}, {order.shippingState} {order.shippingZipCode}
                  </p>
                )}
                {order.shippingCountry && (
                  <p className="text-muted-foreground">{order.shippingCountry}</p>
                )}
              </CardContent>
            </Card>

            {/* Buyer Info */}
            <Card className="bg-card/50 backdrop-blur-sm border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <User className="w-5 h-5 text-primary" />
                  Buyer
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                    <User className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{order.buyer.name || order.buyer.username}</p>
                    <p className="text-sm text-muted-foreground">{order.buyer.email}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Seller Info */}
            <Card className="bg-card/50 backdrop-blur-sm border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <User className="w-5 h-5 text-primary" />
                  Seller
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                    <User className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{order.seller.name || order.seller.username}</p>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                      <span>{order.seller.reputation}% positive</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Separator />

            {/* Order Summary */}
            <div className="text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Order ID</span>
                <span className="font-mono">{order.id.slice(-8)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Created</span>
                <span>{new Date(order.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment</span>
                <Badge variant={order.paymentStatus === 'PAID' ? 'default' : 'secondary'}>
                  {order.paymentStatus}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
