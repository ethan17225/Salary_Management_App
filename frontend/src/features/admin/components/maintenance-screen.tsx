'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { BrandLogo } from '@/components/BrandLogo';
import { logoutAction } from '@/features/auth';
import type { UserProfile } from '@/types/payday';

export function MaintenanceScreen({
  message,
  user,
}: {
  message?: string;
  user: UserProfile;
}) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function handleLogout() {
    if (signingOut) return;
    setSigningOut(true);
    await logoutAction();
    router.push('/login');
    router.refresh();
  }

  return (
    <main
      id="main"
      className="min-h-dvh flex items-center justify-center px-4 py-10 bg-[var(--color-background-body)]"
    >
      <div className="w-full max-w-[460px]">
        <div className="flex justify-center mb-6">
          <BrandLogo size={42} showWordmark />
        </div>
        <Card padding={6}>
          <VStack gap={4}>
            <div>
              <Heading level={1} weight="semibold">
                ChequeMate is undergoing maintenance
              </Heading>
              <Text as="p" color="secondary" className="mt-2">
                {message?.trim() ||
                  'Access is temporarily paused while administrators complete maintenance. Please check back shortly.'}
              </Text>
            </div>
            <Text as="p" type="supporting" color="secondary">
              Signed in as {user.email}
            </Text>
            <div>
              <Button
                type="button"
                variant="secondary"
                label={signingOut ? 'Signing out…' : 'Sign out'}
                isLoading={signingOut}
                onClick={() => void handleLogout()}
              />
            </div>
          </VStack>
        </Card>
      </div>
    </main>
  );
}
