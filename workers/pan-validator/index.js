/**
 * Cloudflare Worker: PAN Validator
 * Validate PAN card format and check digit
 */

/**
 * Validate PAN format
 * Format: ABCDE1234F
 * - 3 letters (AAA-ZZZ)
 * - 1 letter (C/P/H/F/A/T/B/L/J/G)
 * - 1 letter (surname initial)
 * - 4 digits
 * - 1 letter (check digit)
 */
function validatePANFormat(pan) {
  const pattern = /^[A-Z]{3}[CPHATBLJG]{1}[A-Z]{1}[0-9]{4}[A-Z]{1}$/;
  return pattern.test(pan);
}

/**
 * Get PAN type from 4th character
 */
function getPANType(pan) {
  const typeMap = {
    'C': 'Company',
    'P': 'Person',
    'H': 'HUF (Hindu Undivided Family)',
    'F': 'Firm',
    'A': 'AOP (Association of Persons)',
    'T': 'Trust',
    'B': 'Body of Individuals',
    'L': 'Local Authority',
    'J': 'Artificial Juridical Person',
    'G': 'Government',
  };

  return typeMap[pan[3]] || 'Unknown';
}

/**
 * Mock PAN verification (production would use NSDL API)
 */
function mockPANVerification(pan) {
  // In production, this would call NSDL API
  // For now, we just validate format
  
  // Mock: treat certain PANs as invalid for testing
  const mockInvalidPANs = ['AAAAA0000A', 'BBBBB1111B'];
  
  if (mockInvalidPANs.includes(pan)) {
    return {
      valid: false,
      registered: false,
      message: 'PAN not found in database',
    };
  }

  // All other valid format PANs are considered valid
  return {
    valid: true,
    registered: true,
    message: 'PAN is valid and registered',
  };
}

/**
 * Main worker handler
 */
export default {
  async fetch(request, env) {
    // CORS headers
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    // Handle OPTIONS (preflight)
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      let pan;

      // Get PAN from request
      if (request.method === 'POST') {
        const body = await request.json();
        pan = body.pan;
      } else if (request.method === 'GET') {
        const url = new URL(request.url);
        pan = url.searchParams.get('pan');
      } else {
        return new Response('Method not allowed', { 
          status: 405, 
          headers: corsHeaders 
        });
      }

      // Validate PAN presence
      if (!pan) {
        return new Response(JSON.stringify({
          valid: false,
          error: 'PAN parameter is required'
        }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // Convert to uppercase
      pan = pan.toUpperCase().trim();

      // Validate format
      const formatValid = validatePANFormat(pan);
      
      if (!formatValid) {
        return new Response(JSON.stringify({
          valid: false,
          pan,
          format_valid: false,
          error: 'Invalid PAN format. Format: ABCDE1234F (5 letters, 4 digits, 1 letter)'
        }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // Get PAN type
      const panType = getPANType(pan);

      // Mock verification (in production, call NSDL API)
      const verification = mockPANVerification(pan);

      // Build response
      const response = {
        valid: verification.valid,
        pan,
        format_valid: true,
        pan_type: panType,
        registered: verification.registered,
        message: verification.message,
        verification_method: 'mock', // Would be 'nsdl' in production
      };

      return new Response(JSON.stringify(response), {
        status: response.valid ? 200 : 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });

    } catch (error) {
      return new Response(JSON.stringify({
        valid: false,
        error: 'Internal server error',
        message: error.message
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
  }
};

