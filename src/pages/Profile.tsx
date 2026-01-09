import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { deleteAccount, fetchMyAuctions, fetchMyBids, fetchWonAuctions, removeToken, updateUserSettings, uploadImage, updateProfile, changePassword, checkUsernameAvailability } from '@/lib/api';
import {
    AlertCircle,
    CheckCircle,
    Clock,
    EyeOff,
    Gavel,
    Key,
    LogOut,
    Moon,
    Package,
    Settings,
    Sun,
    Trash2,
    Trophy,
    User,
    XCircle
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

// Debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

interface BidHistory {
  id: string;
  amount: string;
  timestamp: string;
  auction: {
    id: string;
    title: string;
    status: string;
    currentBid: string;
    imageUrl?: string;
  };
}

interface WonAuction {
  id: string;
  title: string;
  currentBid: string;
  endTime: string;
  imageUrl?: string;
}

const Profile = () => {
  const { user, logout, updateUser } = useAuth();
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [bids, setBids] = useState<BidHistory[]>([]);
  const [wonAuctions, setWonAuctions] = useState<WonAuction[]>([]);
  const [myAuctions, setMyAuctions] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('bids');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    setLoading(true);
    try {
      const [bidsData, wonData, auctionsData] = await Promise.all([
        fetchMyBids().catch(() => ({ bids: [] })),
        fetchWonAuctions().catch(() => ({ auctions: [] })),
        fetchMyAuctions().catch(() => ({ auctions: [] }))
      ]);
      
      setBids(bidsData.bids || []);
      setWonAuctions(wonData.auctions || []);
      setMyAuctions(auctionsData.auctions || []);
    } catch (error) {
      console.error('Failed to load profile data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    toast({
      title: 'Logged Out',
      description: 'You have been successfully logged out',
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const [deletePassword, setDeletePassword] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isAnonymous, setIsAnonymous] = useState(user?.isAnonymous || false);
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isRemovingAvatar, setIsRemovingAvatar] = useState(false);
  const [username, setUsername] = useState(user?.username || '');
  const [isSavingUsername, setIsSavingUsername] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken' | 'invalid' | 'error'>('idle');
  const [usernameError, setUsernameError] = useState('');
  const [avatarError, setAvatarError] = useState('');
  const debouncedUsername = useDebounce(username, 500);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Real-time username availability check
  useEffect(() => {
    const checkUsername = async () => {
      // Skip if same as current username
      if (debouncedUsername === user?.username) {
        setUsernameStatus('idle');
        setUsernameError('');
        return;
      }

      // Validate format first
      if (!debouncedUsername.trim()) {
        setUsernameStatus('idle');
        setUsernameError('');
        return;
      }

      if (debouncedUsername.length < 3 || debouncedUsername.length > 30) {
        setUsernameStatus('invalid');
        setUsernameError('Username must be 3-30 characters');
        return;
      }

      if (!/^[a-zA-Z0-9_]+$/.test(debouncedUsername)) {
        setUsernameStatus('invalid');
        setUsernameError('Only letters, numbers, and underscores allowed');
        return;
      }

      setUsernameStatus('checking');
      setUsernameError('');

      try {
        const result = await checkUsernameAvailability(debouncedUsername);
        if (result.available) {
          setUsernameStatus('available');
          setUsernameError('');
        } else {
          setUsernameStatus('taken');
          setUsernameError(result.message || 'Username is already taken');
        }
      } catch (error: any) {
        // If API doesn't exist yet, assume available for now
        if (error.message?.includes('Failed to fetch') || error.message?.includes('404')) {
          setUsernameStatus('available');
          setUsernameError('');
        } else {
          setUsernameStatus('error');
          setUsernameError('Could not check availability');
        }
      }
    };

    checkUsername();
  }, [debouncedUsername, user?.username]);

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file size (2MB)
    if (file.size > 2 * 1024 * 1024) {
      setAvatarError('Please upload an image under 2MB');
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setAvatarError('Please upload an image file (JPG, PNG)');
      return;
    }

    setAvatarError('');
    const previousAvatar = avatar;
    
    setIsUploadingAvatar(true);
    try {
      // Upload to Cloudinary
      const imageUrl = await uploadImage(file);
      
      // Optimistic update
      setAvatar(imageUrl);
      updateUser({ avatar: imageUrl });
      
      // Save to backend
      await updateProfile({ avatar: imageUrl });
      
      toast({
        title: '✅ Photo uploaded',
        description: 'Your profile photo has been updated'
      });
    } catch (error: any) {
      // Rollback on error
      setAvatar(previousAvatar);
      updateUser({ avatar: previousAvatar });
      setAvatarError(error.message || 'Upload failed. Please try again.');
    } finally {
      setIsUploadingAvatar(false);
      // Clear input so same file can be selected again
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveAvatar = async () => {
    const previousAvatar = avatar;
    setAvatarError('');
    
    // Optimistic update
    setAvatar('');
    updateUser({ avatar: '' });
    
    setIsRemovingAvatar(true);
    try {
      await updateProfile({ avatar: '' });
      toast({
        title: '✅ Photo removed',
        description: 'Your profile photo has been removed'
      });
    } catch (error: any) {
      // Rollback on error
      setAvatar(previousAvatar);
      updateUser({ avatar: previousAvatar });
      setAvatarError(error.message || 'Failed to remove. Please try again.');
    } finally {
      setIsRemovingAvatar(false);
    }
  };

  const handleSaveUsername = async () => {
    // Validate before saving
    if (usernameStatus === 'taken') {
      setUsernameError('Username is already taken');
      return;
    }
    
    if (usernameStatus === 'invalid') {
      return; // Error already shown
    }

    if (!username.trim()) {
      setUsernameError('Please enter a username');
      return;
    }

    if (username === user?.username) {
      return;
    }

    const previousUsername = user?.username || '';
    setUsernameError('');
    
    // Optimistic update
    updateUser({ username });
    
    setIsSavingUsername(true);
    try {
      await updateProfile({ username });
      toast({
        title: '✅ Username updated',
        description: 'Your username has been saved'
      });
      setUsernameStatus('idle');
    } catch (error: any) {
      // Rollback on error
      updateUser({ username: previousUsername });
      setUsernameError(error.message || 'Failed to save. Please try again.');
    } finally {
      setIsSavingUsername(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast({
        title: 'All fields required',
        description: 'Please fill in all password fields',
        variant: 'destructive'
      });
      return;
    }

    if (newPassword.length < 8) {
      toast({
        title: 'Password too short',
        description: 'Password must be at least 8 characters',
        variant: 'destructive'
      });
      return;
    }

    if (!/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      toast({
        title: 'Weak password',
        description: 'Password must contain uppercase, lowercase, and a number',
        variant: 'destructive'
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({
        title: 'Passwords don\'t match',
        description: 'New password and confirmation must match',
        variant: 'destructive'
      });
      return;
    }

    setIsChangingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast({
        title: '✅ Password changed',
        description: 'Your password has been updated successfully'
      });
    } catch (error: any) {
      toast({
        title: 'Failed to change password',
        description: error.message || 'Please check your current password',
        variant: 'destructive'
      });
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleAnonymousToggle = async (checked: boolean) => {
    try {
      await updateUserSettings({ isAnonymous: checked });
      setIsAnonymous(checked);
      toast({
        title: checked ? '🎭 Anonymous Mode Enabled' : '👤 Anonymous Mode Disabled',
        description: checked 
          ? 'Your bids will now appear as "Anonymous Bidder"' 
          : 'Your username will be visible when bidding',
      });
    } catch (error: any) {
      toast({
        title: 'Failed to update setting',
        description: error.message || 'Please try again',
        variant: 'destructive'
      });
    }
  };

  const handleDeleteAccount = async () => {
    if (!deletePassword) {
      toast({ title: 'Please enter your password', variant: 'destructive' });
      return;
    }

    setIsDeleting(true);
    try {
      await deleteAccount(deletePassword);
      toast({ title: 'Account deleted successfully' });
      removeToken();
      logout(); // Clean up context
      navigate('/');
      window.location.reload(); 
    } catch (error: any) {
      toast({ 
        title: 'Failed to delete account', 
        description: error.message,
        variant: 'destructive' 
      });
    } finally {
      setIsDeleting(false);
      setDeletePassword('');
      setShowDeleteDialog(false);
    }
  };

  // Stats
  const totalBids = bids.length;
  const wonCount = wonAuctions.length;
  const activeBids = bids.filter(b => b.auction?.status === 'ACTIVE').length;
  const createdAuctions = myAuctions.length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/95">
      <Header />
      
      <div className="container mx-auto px-6 pt-32 pb-12">
        {/* Profile Header */}
        <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-8 mb-8">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="w-24 h-24 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center overflow-hidden">
              {avatar ? (
                <img src={avatar} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <User className="w-12 h-12 text-primary-foreground" />
              )}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold mb-1">{user?.username || 'User'}</h1>
              <p className="text-muted-foreground">{user?.email}</p>
            </div>
            <Button variant="outline" onClick={handleLogout}>
              Sign Out
            </Button>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            <div className="bg-background/50 rounded-lg p-4 text-center">
              <Gavel className="w-6 h-6 mx-auto mb-2 text-primary" />
              <p className="text-2xl font-bold">{totalBids}</p>
              <p className="text-sm text-muted-foreground">Total Bids</p>
            </div>
            <div className="bg-background/50 rounded-lg p-4 text-center">
              <Clock className="w-6 h-6 mx-auto mb-2 text-yellow-500" />
              <p className="text-2xl font-bold">{activeBids}</p>
              <p className="text-sm text-muted-foreground">Active Bids</p>
            </div>
            <div className="bg-background/50 rounded-lg p-4 text-center">
              <Trophy className="w-6 h-6 mx-auto mb-2 text-green-500" />
              <p className="text-2xl font-bold">{wonCount}</p>
              <p className="text-sm text-muted-foreground">Auctions Won</p>
            </div>
            <div className="bg-background/50 rounded-lg p-4 text-center">
              <Package className="w-6 h-6 mx-auto mb-2 text-blue-500" />
              <p className="text-2xl font-bold">{createdAuctions}</p>
              <p className="text-sm text-muted-foreground">Created</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-card/50 border border-border">
            <TabsTrigger value="bids" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Gavel className="w-4 h-4 mr-2" />
              Bid History
            </TabsTrigger>
            <TabsTrigger value="won" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Trophy className="w-4 h-4 mr-2" />
              Won Auctions
            </TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </TabsTrigger>
          </TabsList>

          {/* Bid History Tab */}
          <TabsContent value="bids" className="space-y-4">
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : bids.length === 0 ? (
              <div className="text-center py-12 bg-card/50 border border-border rounded-xl">
                <Gavel className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className="text-muted-foreground">No bids placed yet</p>
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => navigate('/')}
                >
                  Browse Auctions
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {bids.map((bid) => (
                  <div 
                    key={bid.id}
                    className="bg-card/50 border border-border rounded-xl p-4 flex items-center gap-4 hover:border-primary/50 transition-colors cursor-pointer"
                    onClick={() => navigate(`/auction/${bid.auction?.id}`)}
                  >
                    <div className="w-16 h-16 bg-muted rounded-lg overflow-hidden flex-shrink-0">
                      {bid.auction?.imageUrl ? (
                        <img 
                          src={bid.auction.imageUrl} 
                          alt={bid.auction.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-6 h-6 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold truncate">{bid.auction?.title || 'Unknown Auction'}</h3>
                      <p className="text-sm text-muted-foreground">{formatDate(bid.timestamp)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary">${bid.amount}</p>
                      <div className="flex items-center gap-1 text-xs">
                        {bid.auction?.status === 'ACTIVE' ? (
                          <>
                            <Clock className="w-3 h-3 text-yellow-500" />
                            <span className="text-yellow-500">Active</span>
                          </>
                        ) : bid.amount === bid.auction?.currentBid ? (
                          <>
                            <CheckCircle className="w-3 h-3 text-green-500" />
                            <span className="text-green-500">Winning</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3 h-3 text-red-500" />
                            <span className="text-red-500">Outbid</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Won Auctions Tab */}
          <TabsContent value="won" className="space-y-4">
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : wonAuctions.length === 0 ? (
              <div className="text-center py-12 bg-card/50 border border-border rounded-xl">
                <Trophy className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className="text-muted-foreground">No auctions won yet</p>
                <p className="text-sm text-muted-foreground mt-1">Keep bidding to win!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {wonAuctions.map((auction) => (
                  <div 
                    key={auction.id}
                    className="bg-card/50 border border-border rounded-xl overflow-hidden hover:border-green-500/50 transition-colors cursor-pointer"
                    onClick={() => navigate(`/auction/${auction.id}`)}
                  >
                    <div className="h-32 bg-muted relative">
                      {auction.imageUrl ? (
                        <img 
                          src={auction.imageUrl} 
                          alt={auction.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-8 h-8 text-muted-foreground" />
                        </div>
                      )}
                      <div className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                        <Trophy className="w-3 h-3" />
                        Won
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold truncate">{auction.title}</h3>
                      <p className="text-lg font-bold text-primary mt-1">${auction.currentBid}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Won on {formatDate(auction.endTime)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <div className="bg-card/50 border border-border rounded-xl p-6 space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Profile Settings
                </h3>
                
                {/* Profile Photo */}
                <div className="flex items-center gap-6 mb-6">
                  <div className="w-20 h-20 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center overflow-hidden">
                    {avatar ? (
                      <img src={avatar} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-10 h-10 text-primary-foreground" />
                    )}
                  </div>
                  <div>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleAvatarUpload}
                      accept="image/*"
                      className="hidden"
                    />
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploadingAvatar || isRemovingAvatar}
                      >
                        {isUploadingAvatar ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Uploading...
                          </>
                        ) : (
                          'Upload Photo'
                        )}
                      </Button>
                      {avatar && (
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={handleRemoveAvatar}
                          disabled={isRemovingAvatar || isUploadingAvatar}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          {isRemovingAvatar ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            'Remove Photo'
                          )}
                        </Button>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">JPG, PNG up to 2MB</p>
                    {avatarError && (
                      <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {avatarError}
                      </p>
                    )}
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="username">Username</Label>
                    <div className="relative">
                      <Input 
                        id="username" 
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Enter username"
                        className={`mt-1 pr-8 ${
                          usernameStatus === 'taken' || usernameStatus === 'invalid' || usernameError 
                            ? 'border-destructive focus-visible:ring-destructive' 
                            : usernameStatus === 'available' 
                              ? 'border-green-500 focus-visible:ring-green-500' 
                              : ''
                        }`}
                      />
                      {usernameStatus === 'checking' && (
                        <Loader2 className="w-4 h-4 absolute right-2 top-1/2 -translate-y-1/2 mt-0.5 animate-spin text-muted-foreground" />
                      )}
                      {usernameStatus === 'available' && (
                        <CheckCircle className="w-4 h-4 absolute right-2 top-1/2 -translate-y-1/2 mt-0.5 text-green-500" />
                      )}
                      {(usernameStatus === 'taken' || usernameStatus === 'invalid') && (
                        <XCircle className="w-4 h-4 absolute right-2 top-1/2 -translate-y-1/2 mt-0.5 text-destructive" />
                      )}
                    </div>
                    {usernameError ? (
                      <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {usernameError}
                      </p>
                    ) : usernameStatus === 'available' ? (
                      <p className="text-xs text-green-500 mt-1 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        Username is available
                      </p>
                    ) : (
                      <p className="text-xs text-muted-foreground mt-1">3-30 characters, letters, numbers, underscores only</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input 
                      id="email" 
                      value={user?.email || ''} 
                      disabled 
                      className="mt-1"
                    />
                  </div>
                </div>
                <Button 
                  className="mt-4" 
                  size="sm"
                  onClick={handleSaveUsername}
                  disabled={isSavingUsername || username === user?.username || usernameStatus === 'taken' || usernameStatus === 'invalid' || usernameStatus === 'checking'}
                >
                  {isSavingUsername ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </Button>
              </div>

              <div className="border-t border-border pt-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Preferences
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Theme</p>
                      <p className="text-sm text-muted-foreground">Switch between light and dark mode</p>
                    </div>
                    {mounted && (
                      <div className="flex gap-2">
                        <Button 
                          variant={theme === 'light' ? 'default' : 'outline'} 
                          size="sm"
                          onClick={() => setTheme('light')}
                        >
                          <Sun className="w-4 h-4 mr-1" /> Light
                        </Button>
                        <Button 
                          variant={theme === 'dark' ? 'default' : 'outline'} 
                          size="sm"
                          onClick={() => setTheme('dark')}
                        >
                          <Moon className="w-4 h-4 mr-1" /> Dark
                        </Button>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Email Notifications</p>
                      <p className="text-sm text-muted-foreground">Receive emails about bids and auctions</p>
                    </div>
                    <Button variant="outline" size="sm" disabled>Manage</Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Watchlist Alerts</p>
                      <p className="text-sm text-muted-foreground">Get notified when watched auctions update</p>
                    </div>
                    <Button variant="outline" size="sm" disabled>Configure</Button>
                  </div>

                  {/* Anonymous Bidding Toggle - Beta */}
                  <div className="flex items-center justify-between pt-4 border-t border-border/50">
                    <div>
                      <div className="flex items-center gap-2">
                        <EyeOff className="w-4 h-4 text-muted-foreground" />
                        <p className="font-medium">Anonymous Bidding</p>
                        <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded font-medium">
                          BETA
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        Hide your identity when placing bids. Others will see "Anonymous Bidder"
                      </p>
                    </div>
                    <Switch
                      checked={isAnonymous}
                      onCheckedChange={handleAnonymousToggle}
                    />
                  </div>
                </div>
              </div>

              {/* Password Change Section - Collapsible */}
              <Collapsible className="border-t border-border pt-6">
                <CollapsibleTrigger className="flex items-center justify-between w-full group">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Key className="w-5 h-5" />
                    Change Password
                  </h3>
                  <ChevronDown className="w-5 h-5 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180" />
                </CollapsibleTrigger>
                <CollapsibleContent className="pt-4">
                  <div className="space-y-4 max-w-md">
                    <div>
                      <Label htmlFor="currentPassword">Current Password</Label>
                      <Input
                        id="currentPassword"
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Enter current password"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="newPassword">New Password</Label>
                      <Input
                        id="newPassword"
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter new password"
                        className="mt-1"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        At least 8 characters with uppercase, lowercase, and a number
                      </p>
                    </div>
                    <div>
                      <Label htmlFor="confirmPassword">Confirm New Password</Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm new password"
                        className="mt-1"
                      />
                    </div>
                    <Button
                      onClick={handleChangePassword}
                      disabled={isChangingPassword || !currentPassword || !newPassword || !confirmPassword}
                      size="sm"
                    >
                      {isChangingPassword ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Changing...
                        </>
                      ) : (
                        'Change Password'
                      )}
                    </Button>
                  </div>
                </CollapsibleContent>
              </Collapsible>

              <div className="border-t border-border pt-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Account
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Sign Out</p>
                      <p className="text-sm text-muted-foreground">Log out from this device</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={handleLogout}>
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign Out
                    </Button>
                  </div>
                </div>
              </div>

              <div className="border-t border-border pt-6">
                <h3 className="text-lg font-semibold mb-4 text-destructive flex items-center gap-2">
                  <Trash2 className="w-5 h-5" />
                  Danger Zone
                </h3>
                
                <div className="flex items-center justify-between p-4 border border-destructive/20 bg-destructive/5 rounded-lg">
                  <div>
                    <h4 className="font-medium text-destructive">Delete Account</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Permanently delete your account and all data. This cannot be undone.
                    </p>
                  </div>
                  
                  <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                    <DialogTrigger asChild>
                      <Button variant="destructive">
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete Account
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Are you absolutely sure?</DialogTitle>
                        <DialogDescription>
                          This will permanently delete your account and remove:
                          <ul className="list-disc list-inside mt-2 mb-4 space-y-1">
                            <li>Your profile and settings</li>
                            <li>All your bid history</li>
                            <li>Your watchlist</li>
                            <li>All notifications</li>
                            <li>Active auctions will be cancelled</li>
                          </ul>
                        </DialogDescription>
                      </DialogHeader>
                      
                      <div className="space-y-4 py-4">
                        <Label>Enter your password to confirm:</Label>
                        <Input 
                          type="password"
                          value={deletePassword}
                          onChange={(e) => setDeletePassword(e.target.value)}
                          placeholder="Your password"
                        />
                      </div>
                      
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
                          Cancel
                        </Button>
                        <Button 
                          variant="destructive" 
                          onClick={handleDeleteAccount}
                          disabled={isDeleting || !deletePassword}
                        >
                          {isDeleting ? 'Deleting...' : 'Delete My Account'}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Profile;
