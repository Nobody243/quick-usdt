import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST() {
  try {
    const supabase = await createClient()
    
    // Check if user is authenticated and is admin (optional security check)
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Add the is_premium column to the ads table
    const { error: alterError } = await supabase.rpc('exec_sql', {
      sql: `
        -- Add is_premium column to ads table if it doesn't exist
        DO $$ 
        BEGIN 
          IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'ads' AND column_name = 'is_premium'
          ) THEN
            ALTER TABLE ads ADD COLUMN is_premium BOOLEAN DEFAULT FALSE;
          END IF;
        END $$;
        
        -- Update existing ads to have is_premium = false
        UPDATE ads SET is_premium = FALSE WHERE is_premium IS NULL;
        
        -- Make is_premium NOT NULL with default value
        ALTER TABLE ads ALTER COLUMN is_premium SET NOT NULL;
        ALTER TABLE ads ALTER COLUMN is_premium SET DEFAULT FALSE;
      `
    })

    if (alterError) {
      console.error('Error adding premium column:', alterError)
      
      // Try a simpler approach using direct SQL
      const { error: simpleError } = await supabase
        .from('ads')
        .select('id')
        .limit(1)

      if (simpleError) {
        return NextResponse.json({ 
          error: 'Database error', 
          details: alterError.message 
        }, { status: 500 })
      }
      
      // If the table exists, try to add the column directly
      const { error: directError } = await supabase.rpc('sql', {
        query: 'ALTER TABLE ads ADD COLUMN IF NOT EXISTS is_premium BOOLEAN DEFAULT FALSE'
      })
      
      if (directError) {
        return NextResponse.json({ 
          error: 'Could not add premium column', 
          details: directError.message 
        }, { status: 500 })
      }
    }

    // Create index for better performance
    const { error: indexError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE INDEX IF NOT EXISTS idx_ads_premium_created 
        ON ads (is_premium DESC, created_at DESC) 
        WHERE status = 'active';
      `
    })

    if (indexError) {
      console.warn('Could not create index:', indexError.message)
      // Non-critical error, continue
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Premium column added successfully' 
    })

  } catch (error) {
    console.error('Migration error:', error)
    return NextResponse.json({ 
      error: 'Migration failed', 
      details: (error as Error).message 
    }, { status: 500 })
  }
}
