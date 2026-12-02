import 'server-only';
import { cache } from 'react';
import { db } from '@/lib/db';
import type { BenchmarkRunDetail, BenchmarkRunSummary } from '../types/benchmark-types';

export const getBenchmarkRuns = cache(async (): Promise<BenchmarkRunSummary[]> => {
  return db.get<BenchmarkRunSummary[]>('benchmarks?limit=200');
});

export const getBenchmarkRunById = cache(
  async (id: number): Promise<BenchmarkRunDetail | null> => {
    return db.getOptional<BenchmarkRunDetail>(`benchmarks/${id}`);
  }
);
