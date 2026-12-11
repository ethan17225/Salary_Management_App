import { getImportLogs, ImportLogsView } from '@/features/paycheques';
import { getSystemUsers, requireDeveloperPage } from '@/features/system';

type PageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function SystemImportLogsPage({ searchParams }: PageProps) {
  await requireDeveloperPage();
  const [filters, logs, users] = await Promise.all([
    searchParams,
    getImportLogs(),
    getSystemUsers(),
  ]);

  return (
    <ImportLogsView
      logs={logs}
      users={users.map((u) => ({ id: u.id, email: u.email, name: u.name }))}
      initialFilters={{
        stage: typeof filters.stage === 'string' ? filters.stage : undefined,
        status: typeof filters.status === 'string' ? filters.status : undefined,
        parser: typeof filters.parser === 'string' ? filters.parser : undefined,
        warnings: typeof filters.warnings === 'string' ? filters.warnings : undefined,
        userId: typeof filters.userId === 'string' ? filters.userId : undefined,
        q: typeof filters.q === 'string' ? filters.q : undefined,
        year: typeof filters.year === 'string' ? filters.year : undefined,
      }}
    />
  );
}
