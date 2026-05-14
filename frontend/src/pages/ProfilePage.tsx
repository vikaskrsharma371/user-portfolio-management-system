import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { userApi } from '@/api/users';
import { useAuth } from '@/hooks/useAuth';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

const profileSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
});

const passwordSchema = z.object({
  password:        z.string().min(8).regex(/[A-Z]/).regex(/[0-9]/).regex(/[^a-zA-Z0-9]/),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, { message: "Passwords don't match", path: ['confirmPassword'] });

type ProfileForm   = z.infer<typeof profileSchema>;
type PasswordForm  = z.infer<typeof passwordSchema>;

export const ProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const { register: regProfile, handleSubmit: handleProfile, formState: { errors: profileErrors } } =
    useForm<ProfileForm>({ resolver: zodResolver(profileSchema), defaultValues: { fullName: user?.fullName ?? '' } });

  const { register: regPwd, handleSubmit: handlePwd, reset: resetPwd, formState: { errors: pwdErrors } } =
    useForm<PasswordForm>({ resolver: zodResolver(passwordSchema) });

  const onProfileSubmit = async (data: ProfileForm) => {
    if (!user) return;
    setProfileLoading(true);
    try {
      const res = await userApi.updateMe(user.id, data);
      updateUser(res.data.data);
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setProfileLoading(false);
    }
  };

  const onPasswordSubmit = async ({ password }: PasswordForm) => {
    if (!user) return;
    setPasswordLoading(true);
    try {
      await userApi.updateMe(user.id, { password });
      toast.success('Password changed successfully!');
      resetPwd();
    } catch {
      toast.error('Failed to change password');
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
        <p className="text-gray-500 mt-1">Manage your account details</p>
      </div>

      {/* Avatar + info */}
      <Card>
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-full bg-primary-600 flex items-center justify-center text-white font-bold text-3xl shrink-0">
            {user?.fullName?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-xl font-bold text-gray-900">{user?.fullName}</p>
            <p className="text-gray-500 text-sm mt-0.5">{user?.email}</p>
            <div className="flex gap-2 mt-2">
              <Badge variant={user?.role === 'ADMIN' ? 'blue' : 'gray'}>{user?.role}</Badge>
              <Badge variant={user?.enabled ? 'green' : 'red'}>{user?.enabled ? 'Active' : 'Disabled'}</Badge>
            </div>
          </div>
        </div>
      </Card>

      {/* Edit Profile */}
      <Card>
        <CardHeader title="Personal Information" subtitle="Update your display name" />
        <form onSubmit={handleProfile(onProfileSubmit)} className="space-y-4">
          <Input label="Full Name" required error={profileErrors.fullName?.message} {...regProfile('fullName')} />
          <Input label="Email Address" type="email" value={user?.email ?? ''} disabled
            hint="Email cannot be changed" />
          <div className="flex justify-end">
            <Button type="submit" loading={profileLoading}>Save Changes</Button>
          </div>
        </form>
      </Card>

      {/* Change Password */}
      <Card>
        <CardHeader title="Change Password" subtitle="Choose a strong password" />
        <form onSubmit={handlePwd(onPasswordSubmit)} className="space-y-4">
          <Input label="New Password" type="password" required
            hint="Min 8 chars, uppercase, number, special character"
            error={pwdErrors.password?.message} {...regPwd('password')} />
          <Input label="Confirm Password" type="password" required
            error={pwdErrors.confirmPassword?.message} {...regPwd('confirmPassword')} />
          <div className="flex justify-end">
            <Button type="submit" loading={passwordLoading}>Change Password</Button>
          </div>
        </form>
      </Card>

      {/* Account Info */}
      <Card>
        <CardHeader title="Account Information" />
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-gray-500 font-medium">User ID</dt>
            <dd className="text-gray-900 font-mono text-xs mt-1 break-all">{user?.id}</dd>
          </div>
          <div>
            <dt className="text-gray-500 font-medium">Role</dt>
            <dd className="text-gray-900 mt-1">{user?.role}</dd>
          </div>
          <div>
            <dt className="text-gray-500 font-medium">Account Status</dt>
            <dd className="mt-1"><Badge variant={user?.enabled ? 'green' : 'red'}>{user?.enabled ? 'Active' : 'Disabled'}</Badge></dd>
          </div>
        </dl>
      </Card>
    </div>
  );
};
