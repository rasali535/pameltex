const company = {
  name: 'Pameltex (Pty) Ltd',
  registration: 'BW00000405550',
  website: 'https://www.pameltex.com',
  description: 'Corporate consulting organisation specialising in psychosocial risk, HSE and industrial hygiene, and business systems consulting.',
  serviceArea: ['Botswana', 'SADC region'],
  address: 'Plot 18680, Khuhurutse Street, Phase 2, Gaborone, Botswana',
};

const services = [
  { name: 'Psychosocial Risk Consulting', url: 'https://www.pameltex.com/psychosocial-risk', description: 'Workplace psychosocial hazard assessments, risk registers, policy review, manager training and governance recommendations.' },
  { name: 'HSE & Industrial Hygiene', url: 'https://www.pameltex.com/hse-industrial-hygiene', description: 'Workplace health, safety and exposure assessments covering air quality, particulates, dust and fumes, noise, ventilation and thermal conditions, with corrective-action planning.' },
  { name: 'Business & Organisational Consulting', url: 'https://www.pameltex.com/business-consulting', description: 'Strategy execution, operating models, SOPs, governance frameworks, quality management, compliance and audit readiness.' },
];

const contact = {
  email: 'info@pameltex.com',
  telephone: '+26772534203',
  address: company.address,
  consultationUrl: 'https://www.pameltex.com/contact',
};

const tools = {
  get_company_information: () => company,
  list_consulting_services: () => services,
  get_contact_details: () => contact,
};

function jsonRpc(id, result) {
  return { jsonrpc: '2.0', id, result };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept, MCP-Protocol-Version, MCP-Session-Id');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(405).json({ error: 'Method not allowed. Use JSON-RPC POST.' });
  }

  const message = req.body;
  if (!message || message.jsonrpc !== '2.0' || typeof message.method !== 'string') {
    return res.status(400).json({ jsonrpc: '2.0', id: message?.id ?? null, error: { code: -32600, message: 'Invalid JSON-RPC request' } });
  }

  if (message.method === 'notifications/initialized' || message.method.startsWith('notifications/')) {
    return res.status(202).end();
  }

  if (message.method === 'initialize') {
    return res.status(200).json(jsonRpc(message.id, {
      protocolVersion: '2025-06-18',
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: 'com.pameltex/public-information', title: 'Pameltex Public Information MCP', version: '1.0.0' },
      instructions: 'Read-only public company information. No form submissions or private customer data are available.',
    }));
  }

  if (message.method === 'ping') return res.status(200).json(jsonRpc(message.id, {}));

  if (message.method === 'tools/list') {
    return res.status(200).json(jsonRpc(message.id, {
      tools: [
        { name: 'get_company_information', description: 'Retrieve Pameltex public company profile and service region.', inputSchema: { type: 'object', properties: {}, additionalProperties: false } },
        { name: 'list_consulting_services', description: 'List Pameltex consulting services and their public descriptions.', inputSchema: { type: 'object', properties: {}, additionalProperties: false } },
        { name: 'get_contact_details', description: 'Retrieve public Pameltex contact details and consultation enquiry URL.', inputSchema: { type: 'object', properties: {}, additionalProperties: false } },
      ],
    }));
  }

  if (message.method === 'tools/call') {
    const name = message.params?.name;
    const args = message.params?.arguments ?? {};
    if (!Object.prototype.hasOwnProperty.call(tools, name)) {
      return res.status(200).json({ jsonrpc: '2.0', id: message.id, error: { code: -32602, message: 'Unknown tool' } });
    }
    if (Object.keys(args).length) {
      return res.status(200).json({ jsonrpc: '2.0', id: message.id, error: { code: -32602, message: 'This tool accepts no arguments' } });
    }
    return res.status(200).json(jsonRpc(message.id, {
      content: [{ type: 'text', text: JSON.stringify(tools[name](), null, 2) }],
      isError: false,
    }));
  }

  return res.status(200).json({ jsonrpc: '2.0', id: message.id ?? null, error: { code: -32601, message: 'Method not found' } });
}
