'use client';

import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { EmptyState } from '@astryxdesign/core/EmptyState';

export default function NotFound() {
  return (
    <main className="mx-auto max-w-[720px] px-4 sm:px-6 lg:px-8 py-16">
      <Card padding={8}>
        <EmptyState
          headingLevel={1}
          title="Page or source not found"
          description="The requested route or income source could not be located."
          actions={<Button variant="primary" label="Back to Overview" href="/" />}
        />
      </Card>
    </main>
  );
}
