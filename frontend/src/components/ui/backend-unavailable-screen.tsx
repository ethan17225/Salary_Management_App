'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { BrandLogo } from '@/components/BrandLogo';

export function BackendUnavailableScreen({
  message = "ChequeMate can't reach its server. Try again.",
}: {
  message?: string;
}) {
  const router = useRouter();
  const [retrying, setRetrying] = useState(false);

  function handleRetry() {
    setRetrying(true);
    router.refresh();
    window.setTimeout(() => setRetrying(false), 1500);
  }

  return (
    <main
      id="main"
      className="min-h-dvh flex items-center justify-center px-4 py-10 bg-[var(--surface-0)] text-[var(--text-primary)]"
    >
      <div className="w-full max-w-[460px]">
        <div className="flex justify-center mb-6">
          <BrandLogo size={42} showWordmark />
        </div>
        <Card padding={6}>
          <VStack gap={4}>
            <div>
              <Heading level={1} weight="semibold">
                Server unreachable
              </Heading>
              <Text as="p" color="secondary" className="mt-2">
                {message}
              </Text>
            </div>
            <div>
              <Button
                type="button"
                variant="primary"
                label={retrying ? 'Checking…' : 'Try again'}
                isLoading={retrying}
                onClick={handleRetry}
              />
            </div>
          </VStack>
        </Card>
      </div>
    </main>
  );
}
