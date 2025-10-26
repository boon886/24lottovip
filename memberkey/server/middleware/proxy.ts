export default defineEventHandler(async (event) => {
  const url = getRequestURL(event)
  
  // Check if this is an API request
  if (url.pathname.startsWith('/api/')) {
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:3004'
    const targetUrl = `${backendUrl}${url.pathname}`
    
    try {      // Get headers and remove problematic ones
      const headers = getHeaders(event)
      const cleanHeaders: HeadersInit = {}
      
      for (const [key, value] of Object.entries(headers)) {
        if (key.toLowerCase() !== 'host' && typeof value === 'string') {
          ;(cleanHeaders as Record<string, string>)[key] = value
        }
      }
      
      const response = await $fetch.raw(targetUrl, {
        method: event.method,
        headers: cleanHeaders,
        body: event.method !== 'GET' && event.method !== 'HEAD' ? await readBody(event) : undefined,
        query: getQuery(event)
      })
      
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
