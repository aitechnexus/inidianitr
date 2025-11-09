/**
 * Cloudflare Worker: IFSC Lookup
 * Look up bank details by IFSC code with caching
 */

/**
 * Main worker handler
 */
export default {
  async fetch(request, env) {
    // CORS headers
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    // Handle OPTIONS (preflight)
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    // Only allow GET
    if (request.method !== 'GET') {
      return new Response('Method not allowed', { 
        status: 405, 
        headers: corsHeaders 
      });
    }

    try {
      // Extract IFSC code from URL
      const url = new URL(request.url);
      const ifscCode = url.pathname.split('/').pop();

      // Validate IFSC format (4 letters + 0 + 6 alphanumeric)
      const ifscPattern = /^[A-Z]{4}0[A-Z0-9]{6}$/;
      if (!ifscPattern.test(ifscCode)) {
        return new Response(JSON.stringify({
          error: 'Invalid IFSC code format',
          message: 'IFSC code must be 11 characters: 4 letters + 0 + 6 alphanumeric'
        }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // Check cache first (KV namespace)
      if (env.IFSC_CACHE) {
        const cached = await env.IFSC_CACHE.get(ifscCode);
        if (cached) {
          return new Response(cached, {
            headers: { 
              ...corsHeaders, 
              'Content-Type': 'application/json',
              'X-Cache': 'HIT'
            }
          });
        }
      }

      // Fetch from Razorpay IFSC API
      const apiResponse = await fetch(`https://ifsc.razorpay.com/${ifscCode}`);
      
      if (!apiResponse.ok) {
        return new Response(JSON.stringify({
          error: 'IFSC code not found',
          ifsc: ifscCode
        }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      const data = await apiResponse.json();

      // Format response
      const response = {
        ifsc: data.IFSC,
        bank: data.BANK,
        branch: data.BRANCH,
        address: data.ADDRESS,
        city: data.CITY,
        district: data.DISTRICT,
        state: data.STATE,
        micr: data.MICR || null,
        contact: data.CONTACT || null,
        imps: data.IMPS === true,
        rtgs: data.RTGS === true,
        neft: data.NEFT === true,
        upi: data.UPI === true,
      };

      const responseJson = JSON.stringify(response);

      // Cache for 30 days
      if (env.IFSC_CACHE) {
        await env.IFSC_CACHE.put(ifscCode, responseJson, {
          expirationTtl: 2592000 // 30 days in seconds
        });
      }

      return new Response(responseJson, {
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json',
          'X-Cache': 'MISS',
          'Cache-Control': 'public, max-age=2592000'
        }
      });

    } catch (error) {
      return new Response(JSON.stringify({
        error: 'Internal server error',
        message: error.message
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
  }
};

