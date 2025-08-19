'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'
import { UserProfileService, type UserProfile, type UpdateUserProfileData } from '@/lib/services/userProfile'
import { useAuth } from '@/lib/auth/routeGuard'
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Edit3, 
  Save, 
  X, 
  Star, 
  TrendingUp, 
  Shield,
  Calendar,
  Award,
  CreditCard
} from 'lucide-react'

const profileSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  phone: z.string().optional(),
  country: z.string().max(100).optional(),
  bio: z.string().max(500).optional(),
  preferred_payment_methods: z.array(z.string()).optional()
})

type ProfileForm = z.infer<typeof profileSchema>

const paymentMethods = [
  'Bank Transfer', 'PayPal', 'Wise', 'Revolut', 'Skrill', 'Neteller', 
  'Western Union', 'MoneyGram', 'Zelle', 'Venmo', 'Cash App', 'Mobile Money'
]

export function UserProfileManager() {
  const { user } = useAuth()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  const { register, handleSubmit, formState: { errors }, reset, watch, setValue } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema)
  })

  const selectedPaymentMethods = watch('preferred_payment_methods') || []

  useEffect(() => {
    if (user) {
      loadUserProfile()
    }
  }, [user])

  const loadUserProfile = async () => {
    try {
      setIsLoading(true)
      const userProfile = await UserProfileService.getCurrentUserProfile()
      if (userProfile) {
        setProfile(userProfile)
        reset({
          full_name: userProfile.full_name || '',
          phone: userProfile.phone || '',
          country: userProfile.country || '',
          bio: userProfile.bio || '',
          preferred_payment_methods: userProfile.preferred_payment_methods || []
        })
      }
    } catch (error) {
      console.error('Error loading profile:', error)
      toast.error('Failed to load profile')
    } finally {
      setIsLoading(false)
    }
  }

  const onSubmit = async (data: ProfileForm) => {
    if (!user) return

    try {
      setIsSaving(true)
      const updatedProfile = await UserProfileService.updateCurrentUserProfile(data as UpdateUserProfileData)
      setProfile(updatedProfile)
      setIsEditing(false)
      toast.success('✅ Profile updated successfully!')
    } catch (error) {
      console.error('Error updating profile:', error)
      toast.error('❌ Failed to update profile')
    } finally {
      setIsSaving(false)
    }
  }

  const togglePaymentMethod = (method: string) => {
    const current = selectedPaymentMethods || []
    const updated = current.includes(method)
      ? current.filter(m => m !== method)
      : [...current, method]
    setValue('preferred_payment_methods', updated)
  }

  const handleCancel = () => {
    if (profile) {
      reset({
        full_name: profile.full_name || '',
        phone: profile.phone || '',
        country: profile.country || '',
        bio: profile.bio || '',
        preferred_payment_methods: profile.preferred_payment_methods || []
      })
    }
    setIsEditing(false)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!profile) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-muted-foreground">Profile not found</p>
        </CardContent>
      </Card>
    )
  }

  const successRate = profile.total_trades && profile.total_trades > 0 
    ? Math.round((profile.successful_trades! / profile.total_trades) * 100) 
    : 0

  return (
    <div className="space-y-6">
      {/* Profile Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="bg-gradient-to-br from-card via-card to-card/95 border border-border/60 shadow-lg">
          <CardHeader className="pb-6">
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl font-bold flex items-center gap-2">
                <User className="h-6 w-6 text-blue-600" />
                Profile Overview
              </CardTitle>
              {!isEditing && (
                <Button
                  onClick={() => setIsEditing(true)}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Edit3 className="h-4 w-4" />
                  Edit Profile
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Avatar and Basic Info */}
              <div className="space-y-4">
                <div className="text-center">
                  <Avatar className="h-24 w-24 mx-auto border-4 border-gradient-to-r from-blue-500 to-green-500">
                    <AvatarImage src={profile.avatar_url || ''} alt={profile.full_name || ''} />
                    <AvatarFallback className="text-lg font-bold bg-gradient-to-br from-blue-500 to-green-500 text-white">
                      {profile.full_name?.charAt(0) || profile.email.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="mt-4">
                    <h3 className="text-xl font-bold">{profile.full_name || 'Unnamed User'}</h3>
                    <p className="text-muted-foreground flex items-center justify-center gap-1 mt-1">
                      <Mail className="h-4 w-4" />
                      {profile.email}
                    </p>
                    {profile.verified && (
                      <Badge className="mt-2 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                        <Shield className="h-3 w-3 mr-1" />
                        Verified
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              {/* Trading Stats */}
              <div className="space-y-4">
                <h4 className="font-semibold text-lg flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  Trading Statistics
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/50 dark:to-blue-900/50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                      {profile.total_trades || 0}
                    </div>
                    <div className="text-sm text-muted-foreground">Total Trades</div>
                  </div>
                  <div className="text-center p-3 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/50 dark:to-green-900/50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {successRate}%
                    </div>
                    <div className="text-sm text-muted-foreground">Success Rate</div>
                  </div>
                  <div className="text-center p-3 bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-950/50 dark:to-yellow-900/50 rounded-lg">
                    <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400 flex items-center justify-center gap-1">
                      {profile.rating || 5.0} <Star className="h-4 w-4 fill-current" />
                    </div>
                    <div className="text-sm text-muted-foreground">Rating</div>
                  </div>
                  <div className="text-center p-3 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/50 dark:to-purple-900/50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600 dark:text-purple-400 flex items-center justify-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {new Date(profile.trading_since!).getFullYear()}
                    </div>
                    <div className="text-sm text-muted-foreground">Since</div>
                  </div>
                </div>
                {profile.is_premium && (
                  <Badge className="w-full justify-center bg-gradient-to-r from-yellow-500 to-orange-500 text-white">
                    <Award className="h-3 w-3 mr-1" />
                    Premium Member
                  </Badge>
                )}
              </div>

              {/* Contact Information */}
              <div className="space-y-4">
                <h4 className="font-semibold text-lg flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-red-600" />
                  Contact & Location
                </h4>
                <div className="space-y-3">
                  {profile.phone && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="h-4 w-4" />
                      {profile.phone}
                    </div>
                  )}
                  {profile.country && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      {profile.country}
                    </div>
                  )}
                  {profile.bio && (
                    <div className="mt-4">
                      <p className="text-sm text-muted-foreground leading-relaxed">{profile.bio}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Payment Methods */}
            {profile.preferred_payment_methods && profile.preferred_payment_methods.length > 0 && (
              <div className="mt-6 pt-6 border-t border-border">
                <h4 className="font-semibold text-lg flex items-center gap-2 mb-4">
                  <CreditCard className="h-5 w-5 text-blue-600" />
                  Preferred Payment Methods
                </h4>
                <div className="flex flex-wrap gap-2">
                  {profile.preferred_payment_methods.map((method) => (
                    <Badge key={method} variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                      {method}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Edit Profile Form */}
      {isEditing && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="bg-gradient-to-br from-card via-card to-card/95 border border-border/60 shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-bold flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Edit3 className="h-5 w-5 text-blue-600" />
                  Edit Profile
                </span>
                <Button
                  onClick={handleCancel}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <X className="h-4 w-4" />
                  Cancel
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="full_name">Full Name *</Label>
                    <Input
                      {...register('full_name')}
                      id="full_name"
                      placeholder="Enter your full name"
                      className="bg-background/50 border-border/60 focus:border-blue-500"
                    />
                    {errors.full_name && (
                      <p className="text-red-500 text-sm">{errors.full_name.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      {...register('phone')}
                      id="phone"
                      placeholder="Enter your phone number"
                      className="bg-background/50 border-border/60 focus:border-blue-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="country">Country</Label>
                    <Input
                      {...register('country')}
                      id="country"
                      placeholder="Enter your country"
                      className="bg-background/50 border-border/60 focus:border-blue-500"
                    />
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      {...register('bio')}
                      id="bio"
                      placeholder="Tell others about yourself (max 500 characters)"
                      className="bg-background/50 border-border/60 focus:border-blue-500 resize-none"
                      rows={3}
                    />
                    {errors.bio && (
                      <p className="text-red-500 text-sm">{errors.bio.message}</p>
                    )}
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <Label>Preferred Payment Methods</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                    {paymentMethods.map((method) => (
                      <Button
                        key={method}
                        type="button"
                        variant={selectedPaymentMethods.includes(method) ? "default" : "outline"}
                        size="sm"
                        onClick={() => togglePaymentMethod(method)}
                        className={selectedPaymentMethods.includes(method) 
                          ? "bg-blue-600 hover:bg-blue-700 text-white" 
                          : "border-border/60 hover:bg-blue-50 dark:hover:bg-blue-950/20"
                        }
                      >
                        {method}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCancel}
                    disabled={isSaving}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSaving}
                    className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 text-white"
                  >
                    {isSaving ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  )
}
