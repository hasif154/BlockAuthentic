// Mock Supabase client for development
export const supabase = {
  from: (table: string) => ({
    select: (columns?: string) => ({
      eq: (column: string, value: any) => ({
        single: () => Promise.resolve({ data: null, error: new Error('Mock database - not implemented') })
      }),
      limit: (count: number) => ({
        single: () => Promise.resolve({ data: null, error: new Error('Mock database - not implemented') })
      })
    }),
    insert: (data: any) => ({
      select: () => ({
        single: () => Promise.resolve({ data: null, error: new Error('Mock database - not implemented') })
      })
    })
  })
};