/// <reference path="../../types/global.d.ts" />

export default defineEventHandler(async (event) => {
  const url = getRequestURL(event)
  
  // Check if this is an API request
  if (url.pathname.startsWith('/api/')) {
    const backendUrl = process.env.BACKEND_URL || 'https://api.ultra7.uk'
    const targetUrl = `${backendUrl}${url.pathname}`
    
    try {
      // Get headers and remove problematic ones
      const headers = getHeaders(event)
      const cleanHeaders: HeadersInit = {}
      
      // Debug logging for payrates endpoint
      if (url.pathname === '/api/users/payrates') {
        console.log('🔍 Proxy middleware - /api/users/payrates request')
        console.log('   Original headers:', Object.keys(headers))
        console.log('   Authorization header:', headers.authorization ? 'Bearer ***' : 'missing')
      }
      
      for (const [key, value] of Object.entries(headers)) {
        if (key.toLowerCase() !== 'host' && typeof value === 'string') {
          ;(cleanHeaders as Record<string, string>)[key] = value
        }
      }
      
      // Ensure Authorization header is preserved (case-insensitive)
      const authKey = Object.keys(headers).find(k => k.toLowerCase() === 'authorization')
      if (authKey && headers[authKey]) {
        cleanHeaders['Authorization'] = headers[authKey] as string
        if (url.pathname === '/api/users/payrates') {
          console.log('   ✅ Authorization header preserved in cleanHeaders')
        }
      } else if (url.pathname === '/api/users/payrates') {
        console.log('   ⚠️ Authorization header not found in original headers')
      }
      
      // Debug logging before making request
      if (url.pathname === '/api/users/payrates') {
        console.log('   🚀 Making proxy request to:', targetUrl)
        console.log('   📤 Headers being sent:', Object.keys(cleanHeaders))
        console.log('   📤 Authorization in cleanHeaders:', cleanHeaders['Authorization'] ? 'Bearer ***' : 'missing')
      }
      
      const response = await $fetch.raw(targetUrl, {
        method: event.method,
        headers: cleanHeaders,
        body: event.method !== 'GET' && event.method !== 'HEAD' ? await readBody(event) : undefined,
        query: getQuery(event)
      })
      
      if (url.pathname === '/api/users/payrates') {
        console.log('   📥 Response status:', response.status)
      }
      
      // Set response headers
      for (const [key, value] of Object.entries(response.headers || {})) {
        if (key.toLowerCase() !== 'content-encoding') {
          setHeader(event, key, value as string)
        }
      }
      
      return response._data
    } catch (error: any) {
      console.error('Proxy error:', error)
      throw createError({
        statusCode: error.response?.status || 500,
        statusMessage: error.message || 'Internal Server Error'
      })
    }
  }
})
