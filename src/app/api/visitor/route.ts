import { NextRequest, NextResponse } from 'next/server'
import { Redis } from '@upstash/redis'

// Initialize Redis client
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
})

// Get client IP address
function getClientIP(request: NextRequest): string {
  // Try to get IP from various headers
  const forwardedFor = request.headers.get('x-forwarded-for')
  const realIP = request.headers.get('x-real-ip')
  const cfConnectingIP = request.headers.get('cf-connecting-ip')
  
  if (cfConnectingIP) return cfConnectingIP
  if (realIP) return realIP
  if (forwardedFor) return forwardedFor.split(',')[0].trim()
  
  // Fallback to a default if IP cannot be determined
  return 'unknown'
}

// Check if this IP has visited before
export async function GET(request: NextRequest) {
  try {
    const ip = getClientIP(request)
    
    // Check if IP exists in Redis
    const visited = await redis.get(`visitor:${ip}`)
    
    return NextResponse.json({
      isFirstVisit: !visited,
      ip: ip
    })
  } catch (error) {
    console.error('Error checking visitor:', error)
    return NextResponse.json({ error: 'Failed to check visitor' }, { status: 500 })
  }
}

// Mark IP as visited
export async function POST(request: NextRequest) {
  try {
    const ip = getClientIP(request)
    
    // Store IP in Redis with 30 days expiration (2592000 seconds)
    await redis.set(`visitor:${ip}`, Date.now(), { ex: 2592000 })
    
    return NextResponse.json({ success: true, ip: ip })
  } catch (error) {
    console.error('Error marking visitor:', error)
    return NextResponse.json({ error: 'Failed to mark visitor' }, { status: 500 })
  }
}
