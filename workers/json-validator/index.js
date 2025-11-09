/**
 * Cloudflare Worker: ITD JSON Validator
 * Validates ITR JSON against Income Tax Department schema
 */

// ITD JSON Schema (simplified - full schema would be much larger)
const ITR_SCHEMAS = {
  "ITR1": {
    required: ["ITR", "ITR.ITR1", "ITR.PersonalInfo", "ITR.IncomeDeductions", "ITR.TaxComputation"],
    fields: {
      "ITR.PersonalInfo.PAN": { type: "string", pattern: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/ },
      "ITR.PersonalInfo.Aadhaar": { type: "string", pattern: /^\d{12}$/ },
      "ITR.IncomeDeductions.GrossTotalIncome": { type: "number", min: 0 },
      "ITR.TaxComputation.TotalIncome": { type: "number", min: 0 },
    }
  },
  "ITR3": {
    required: ["ITR", "ITR.ITR3", "ITR.PersonalInfo", "ITR.PartBProfitGainsBusiness"],
    fields: {
      "ITR.PersonalInfo.PAN": { type: "string", pattern: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/ },
      "ITR.PartBProfitGainsBusiness.Turnover": { type: "number", min: 0 },
    }
  },
  "ITR4": {
    required: ["ITR", "ITR.ITR4", "ITR.PersonalInfo", "ITR.IncomeDetails"],
    fields: {
      "ITR.PersonalInfo.PAN": { type: "string", pattern: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/ },
      "ITR.IncomeDetails.GrossTotalIncome": { type: "number", min: 0 },
    }
  }
};

/**
 * Get nested property from object
 */
function getNestedProperty(obj, path) {
  return path.split('.').reduce((current, key) => current?.[key], obj);
}

/**
 * Validate ITR JSON
 */
function validateITRJSON(json) {
  const errors = [];

  // Determine ITR form type
  let formType = null;
  if (json.ITR?.ITR1) formType = "ITR1";
  else if (json.ITR?.ITR3) formType = "ITR3";
  else if (json.ITR?.ITR4) formType = "ITR4";
  else {
    errors.push("Unknown or missing ITR form type");
    return { valid: false, errors, formType: null };
  }

  const schema = ITR_SCHEMAS[formType];
  if (!schema) {
    errors.push(`No validation schema available for ${formType}`);
    return { valid: false, errors, formType };
  }

  // Check required fields
  for (const requiredPath of schema.required) {
    const value = getNestedProperty(json, requiredPath);
    if (!value) {
      errors.push(`Missing required field: ${requiredPath}`);
    }
  }

  // Validate field formats
  for (const [fieldPath, rules] of Object.entries(schema.fields)) {
    const value = getNestedProperty(json, fieldPath);
    
    if (value === undefined) continue; // Skip if field not present

    // Type validation
    if (rules.type && typeof value !== rules.type) {
      errors.push(`Field ${fieldPath} must be of type ${rules.type}, got ${typeof value}`);
    }

    // Pattern validation
    if (rules.pattern && !rules.pattern.test(String(value))) {
      errors.push(`Field ${fieldPath} does not match required format`);
    }

    // Min value validation
    if (rules.min !== undefined && value < rules.min) {
      errors.push(`Field ${fieldPath} must be >= ${rules.min}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    formType,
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
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    // Handle OPTIONS (preflight)
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    // Only allow POST
    if (request.method !== 'POST') {
      return new Response('Method not allowed', { 
        status: 405, 
        headers: corsHeaders 
      });
    }

    try {
      const body = await request.json();
      
      if (!body.json) {
        return new Response(JSON.stringify({
          valid: false,
          errors: ['Missing "json" field in request body']
        }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // Validate JSON
      const result = validateITRJSON(body.json);

      return new Response(JSON.stringify(result), {
        status: result.valid ? 200 : 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });

    } catch (error) {
      return new Response(JSON.stringify({
        valid: false,
        errors: ['Invalid JSON format or parsing error']
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
  }
};

