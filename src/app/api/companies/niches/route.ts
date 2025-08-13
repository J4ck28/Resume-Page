import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { data, error } = await supabase
      .from('companies')
      .select('niche')
      .not('niche', 'is', null)
      .not('niche', 'eq', '')
    
    if (error) throw error
    
    // Extract unique niches and sort them
    const niches = [...new Set(data.map(company => company.niche))]
      .filter(niche => niche && niche.trim() !== '')
      .sort()
    
    return NextResponse.json({ niches })
  } catch (error) {
    console.error('Error fetching company niches:', error)
    return NextResponse.json(
      { error: 'Failed to fetch company niches' },
      { status: 500 }
    )
  }
}