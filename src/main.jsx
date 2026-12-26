import React from 'react'
import ReactDOM from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import App from './App.jsx'
import './index.css'

// Register read-only WebMCP tools as soon as the browser exposes modelContext.
// This is progressive enhancement: normal site navigation remains independent.
function registerPameltexWebMCP() {
    const modelContext = navigator.modelContext;
    if (!modelContext || typeof modelContext.registerTool !== 'function') return;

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
        telephone: '+267 72 534 203',
        address: company.address,
        consultationUrl: 'https://www.pameltex.com/contact',
    };
    const register = (tool) => {
        try {
            const result = modelContext.registerTool(tool);
            if (result && typeof result.catch === 'function') result.catch(() => {});
        } catch (error) {
            // Unsupported or disabled browser API; the website still works normally.
        }
    };
    const schema = { type: 'object', properties: {}, additionalProperties: false };
    const output = (value) => ({ content: [{ type: 'text', text: JSON.stringify(value, null, 2) }] });

    register({ name: 'get_company_information', description: 'Retrieve Pameltex public company profile, address and service region.', inputSchema: schema, execute: async () => output(company) });
    register({ name: 'list_consulting_services', description: 'List Pameltex consulting services with descriptions and page links.', inputSchema: schema, execute: async () => output(services) });
    register({ name: 'get_contact_details', description: 'Retrieve public Pameltex contact details and consultation enquiry link.', inputSchema: schema, execute: async () => output(contact) });
}

registerPameltexWebMCP();

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <HelmetProvider>
            <App />
        </HelmetProvider>
    </React.StrictMode>,
)
