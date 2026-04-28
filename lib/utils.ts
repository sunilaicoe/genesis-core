import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export interface FileMetadata {
  filename: string;
  mimeType: string;
  content: string;
}

export function getArtifactFileMetadata(type: string, title: string, content: string): FileMetadata {
  // sanitize title for filename
  const safeTitle = (title || type).replace(/[^a-z0-9\-_]/gi, '_').replace(/_+/g, '_').toLowerCase();
  
  // Helper to convert XML to Markdown for export
  const convertXmlToMarkdown = (xmlContent: string, docType: 'useCases' | 'uiFlows'): string => {
    const stripXmlFences = (s: string) => s.replace(/```xml\n?/gi, '').replace(/```/g, '').trim();
    const clean = stripXmlFences(xmlContent);
    
    // Simple XML to Markdown conversion
    const getTextContent = (xml: string, tag: string): string => {
      const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i');
      const match = xml.match(regex);
      if (!match) return '';
      return match[1].trim();
    };
    
    const getAttribute = (xml: string, attr: string): string => {
      const regex = new RegExp(`${attr}="([^"]*)"`, 'i');
      const match = xml.match(regex);
      return match ? match[1] : '';
    };
    
    if (docType === 'useCases') {
      let markdown = `# ${title || 'Use Cases'}\n\n`;
      
      // Extract all use cases
      const useCaseRegex = /<use_case[^>]*>([\s\S]*?)<\/use_case>/gi;
      const useCases = clean.match(useCaseRegex) || [];
      
      let ucNum = 1;
      for (const uc of useCases) {
        const id = getAttribute(uc, 'id') || `UC${String(ucNum).padStart(3, '0')}`;
        const ucTitle = getTextContent(uc, 'title');
        const description = getTextContent(uc, 'description');
        const priority = getTextContent(uc, 'priority');
        const preconditions = getTextContent(uc, 'preconditions');
        const trigger = getTextContent(uc, 'trigger');
        const postconditions = getTextContent(uc, 'postconditions');
        const businessRules = getTextContent(uc, 'business_rules');
        const acceptanceCriteria = getTextContent(uc, 'acceptance_criteria');
        
        // Get actors
        const actorsSection = getTextContent(uc, 'actors');
        const primaryActor = getTextContent(actorsSection, 'primary_actor');
        const secondaryActors = getTextContent(actorsSection, 'secondary_actors');
        
        // Get main flow steps
        const mainFlowSection = getTextContent(uc, 'main_flow');
        const stepRegex = /<step[^>]*>([\s\S]*?)<\/step>/gi;
        const steps = mainFlowSection.match(stepRegex) || [];
        
        // Get alternate flows
        const altFlowSection = getTextContent(uc, 'alternate_flows');
        const altFlows = altFlowSection.match(/<flow[^>]*>([\s\S]*?)<\/flow>/gi) || [];
        
        // Get exception flows
        const excFlowSection = getTextContent(uc, 'exception_flows');
        const excFlows = excFlowSection.match(/<flow[^>]*>([\s\S]*?)<\/flow>/gi) || [];
        
        markdown += `---\n\n## ${id}: ${ucTitle || 'Untitled Use Case'}\n\n`;
        
        if (priority) {
          markdown += `> **Priority:** ${priority}\n\n`;
        }
        
        if (description) {
          markdown += `### Description\n\n${description}\n\n`;
        }
        
        if (primaryActor || secondaryActors) {
          markdown += `### Actors\n\n| Actor | Type |\n|-------|------|\n`;
          if (primaryActor) markdown += `| ${primaryActor} | Primary |\n`;
          if (secondaryActors) markdown += `| ${secondaryActors} | Secondary |\n`;
          markdown += '\n';
        }
        
        if (preconditions) {
          markdown += `### Preconditions\n\n${preconditions}\n\n`;
        }
        
        if (trigger) {
          markdown += `### Trigger\n\n${trigger}\n\n`;
        }
        
        if (steps.length > 0) {
          markdown += `### Main Flow\n\n`;
          let stepNum = 1;
          for (const step of steps) {
            const stepText = step.replace(/<step[^>]*>/i, '').replace(/<\/step>/i, '').trim();
            if (stepText) {
              markdown += `${stepNum}. ${stepText}\n`;
              stepNum++;
            }
          }
          markdown += '\n';
        }
        
        if (altFlows.length > 0) {
          markdown += `### Alternate Flows\n\n`;
          for (const flow of altFlows) {
            const flowId = getAttribute(flow, 'id');
            const flowText = flow.replace(/<flow[^>]*>/i, '').replace(/<\/flow>/i, '').trim();
            markdown += `- **${flowId || 'AF'}:** ${flowText}\n`;
          }
          markdown += '\n';
        }
        
        if (excFlows.length > 0) {
          markdown += `### Exception Flows\n\n`;
          for (const flow of excFlows) {
            const flowId = getAttribute(flow, 'id');
            const flowText = flow.replace(/<flow[^>]*>/i, '').replace(/<\/flow>/i, '').trim();
            markdown += `- **${flowId || 'EF'}:** ${flowText}\n`;
          }
          markdown += '\n';
        }
        
        if (postconditions) {
          markdown += `### Postconditions\n\n${postconditions}\n\n`;
        }
        
        if (businessRules) {
          markdown += `### Business Rules\n\n${businessRules}\n\n`;
        }
        
        if (acceptanceCriteria) {
          markdown += `### Acceptance Criteria\n\n${acceptanceCriteria}\n\n`;
        }
        
        ucNum++;
      }
      
      return markdown;
    }
    
    if (docType === 'uiFlows') {
      let markdown = `# ${title || 'UI Flows'}\n\n`;
      
      // Extract all UI flows
      const flowRegex = /<ui_flow[^>]*>([\s\S]*?)<\/ui_flow>/gi;
      const flows = clean.match(flowRegex) || [];
      
      let flowNum = 1;
      for (const flow of flows) {
        const id = getAttribute(flow, 'id') || `UF${String(flowNum).padStart(3, '0')}`;
        const flowName = getTextContent(flow, 'name');
        const description = getTextContent(flow, 'description');
        const userType = getTextContent(flow, 'user_type');
        const entryPoint = getTextContent(flow, 'entry_point');
        const successState = getTextContent(flow, 'success_state');
        
        // Get screens
        const screensSection = getTextContent(flow, 'screens');
        const screenRegex = /<screen[^>]*>([\s\S]*?)<\/screen>/gi;
        const screens = screensSection.match(screenRegex) || [];
        
        // Get error states
        const errorsSection = getTextContent(flow, 'error_states');
        const errors = errorsSection.match(/<error[^>]*>([\s\S]*?)<\/error>/gi) || [];
        
        markdown += `---\n\n## ${id}: ${flowName || 'Untitled Flow'}\n\n`;
        
        if (userType || entryPoint) {
          markdown += `> **User Type:** ${userType || 'N/A'}  \n`;
          markdown += `> **Entry Point:** ${entryPoint || 'N/A'}\n\n`;
        }
        
        if (description) {
          markdown += `### Description\n\n${description}\n\n`;
        }
        
        if (screens.length > 0) {
          markdown += `### Screen Sequence\n\n`;
          let screenNum = 1;
          for (const screen of screens) {
            const screenId = getAttribute(screen, 'id') || `S${screenNum}`;
            const screenName = getTextContent(screen, 'name');
            const purpose = getTextContent(screen, 'purpose');
            
            // Get components
            const componentsSection = getTextContent(screen, 'components');
            const compRegex = /<component[^>]*>([\s\S]*?)<\/component>/gi;
            const components = componentsSection.match(compRegex) || [];
            
            // Get user actions
            const actionsSection = getTextContent(screen, 'user_actions');
            const actions = actionsSection.match(/<action[^>]*>([\s\S]*?)<\/action>/gi) || [];
            
            // Get navigation
            const navSection = getTextContent(screen, 'navigation');
            const navs = navSection.match(/<next[^>]*>[\s\S]*?<\/next>/gi) || [];
            
            markdown += `#### Screen ${screenNum}: ${screenName || 'Untitled'}\n\n`;
            markdown += `**Purpose:** ${purpose || 'N/A'}\n\n`;
            
            if (components.length > 0) {
              markdown += `| Component | Type | Description |\n|-----------|------|-------------|\n`;
              for (const comp of components) {
                const compType = getAttribute(comp, 'type') || 'element';
                const compText = comp.replace(/<component[^>]*>/i, '').replace(/<\/component>/i, '').trim();
                markdown += `| Component | ${compType} | ${compText} |\n`;
              }
              markdown += '\n';
            }
            
            if (actions.length > 0) {
              markdown += `**User Actions:**\n`;
              for (const action of actions) {
                const actionText = action.replace(/<action[^>]*>/i, '').replace(/<\/action>/i, '').trim();
                markdown += `- ${actionText}\n`;
              }
              markdown += '\n';
            }
            
            if (navs.length > 0) {
              markdown += `**Navigation:**\n`;
              for (const nav of navs) {
                const nextScreen = getAttribute(nav, 'screen');
                const condition = getAttribute(nav, 'condition');
                const navText = nav.replace(/<next[^>]*>/i, '').replace(/<\/next>/i, '').trim();
                markdown += `- → **${nextScreen || 'Next'}**: ${navText}${condition ? ` (when ${condition})` : ''}\n`;
              }
              markdown += '\n';
            }
            
            screenNum++;
          }
        }
        
        if (successState) {
          markdown += `### Success State\n\n${successState}\n\n`;
        }
        
        if (errors.length > 0) {
          markdown += `### Error States\n\n`;
          for (const error of errors) {
            const errorText = error.replace(/<error[^>]*>/i, '').replace(/<\/error>/i, '').trim();
            markdown += `- ${errorText}\n`;
          }
          markdown += '\n';
        }
        
        flowNum++;
      }
      
      return markdown;
    }
    
    return xmlContent; // Fallback to original content
  };
  
  // Helper to convert JSON Synthetic Data to Markdown for export
  const convertJsonToMarkdown = (jsonContent: string, docTitle: string): string => {
    // Strip code fences if present
    let clean = jsonContent;
    try {
      clean = jsonContent.replace(/```json\n?/gi, '').replace(/```/g, '').trim();
    } catch {
      // If replace fails, use original
    }
    
    let parsed: unknown;
    try {
      parsed = JSON.parse(clean);
    } catch {
      // Return as code block if not valid JSON
      return `# ${docTitle || 'JSON Data'}\n\n\`\`\`json\n${clean}\n\`\`\``;
    }
    
    // Helper to get entities from various possible structures
    const getEntities = (data: unknown): Array<{
      name: string;
      description?: string;
      recordCount?: number;
      schema?: Array<{ name: string; type: string; constraints?: string; description?: string }>;
      records?: Array<Record<string, unknown>>;
      relationships?: Array<{ from?: string; to?: string; type?: string; source?: string; target?: string; relationship_type?: string; description?: string }>;
    }> => {
      if (!data || typeof data !== 'object') return [];
      const d = data as Record<string, unknown>;
      
      let rawEntities: Array<Record<string, unknown>> = [];
      try {
        rawEntities = (
          (Array.isArray(d.data_entities) ? d.data_entities : null) ||
          (Array.isArray(d.entities) ? d.entities : null) ||
          (Array.isArray(d.tables) ? d.tables : null) ||
          (Array.isArray(d.datasets) ? d.datasets : null) ||
          []
        ) as Array<Record<string, unknown>>;
      } catch {
        return [];
      }
      
      return rawEntities.map((e) => {
        const recordArr = (e.records || e.sample_data || e.data) as Array<unknown> | undefined;
        const sampleArr = (e.sample_data) as Array<unknown> | undefined;
        
        // Safely get schema array
        let schemaArray: Array<Record<string, unknown>> = [];
        if (Array.isArray(e.schema)) {
          schemaArray = e.schema as Array<Record<string, unknown>>;
        } else if (Array.isArray(e.fields)) {
          schemaArray = e.fields as Array<Record<string, unknown>>;
        }
        
        // Safely get records array
        let recordsArray: Array<Record<string, unknown>> = [];
        if (Array.isArray(e.records)) {
          recordsArray = e.records as Array<Record<string, unknown>>;
        } else if (Array.isArray(e.sample_data)) {
          recordsArray = e.sample_data as Array<Record<string, unknown>>;
        } else if (Array.isArray(e.data)) {
          recordsArray = e.data as Array<Record<string, unknown>>;
        }
        
        // Safely get relationships array
        let relationshipsArray: Array<{ from?: string; to?: string; type?: string; source?: string; target?: string; relationship_type?: string; description?: string }> = [];
        if (Array.isArray(e.relationships)) {
          relationshipsArray = e.relationships as Array<{ from?: string; to?: string; type?: string; source?: string; target?: string; relationship_type?: string; description?: string }>;
        }
        
        return {
          name: String(e.entity_name || e.name || 'Unknown'),
          description: e.description ? String(e.description) : undefined,
          recordCount: Number(e.record_count || recordArr?.length || sampleArr?.length || 0) || 0,
          schema: schemaArray.map((f: Record<string, unknown>) => ({
            name: String(f.name || f.field_name || f.field || 'field'),
            type: String(f.type || f.data_type || 'unknown'),
            constraints: f.constraints ? String(f.constraints) : undefined,
            description: f.description ? String(f.description) : undefined,
          })),
          records: recordsArray,
          relationships: relationshipsArray,
        };
      });
    };
    
    const entities = getEntities(parsed);
    
    if (entities.length === 0) {
      // Not synthetic data format, return as code block
      return `# ${docTitle || 'JSON Data'}\n\n\`\`\`json\n${clean}\n\`\`\``;
    }
    
    // Calculate totals with safe defaults
    const totalFields = entities.reduce((sum, e) => sum + (e.schema?.length || 0), 0);
    const totalRecords = entities.reduce((sum, e) => sum + (e.recordCount || 0), 0);
    const totalRelationships = entities.reduce((sum, e) => sum + (e.relationships?.length || 0), 0);
    
    let markdown = `# ${docTitle || 'Synthetic Data'}\n\n`;
    
    // Summary section
    markdown += `## Overview\n\n`;
    markdown += `| Metric | Count |\n|--------|-------|\n`;
    markdown += `| Entities | ${entities.length} |\n`;
    markdown += `| Total Fields | ${totalFields} |\n`;
    markdown += `| Total Records | ${totalRecords} |\n`;
    markdown += `| Relationships | ${totalRelationships} |\n\n`;
    
    // Entity Relationship Diagram (simple text representation)
    if (totalRelationships > 0) {
      markdown += `## Entity Relationships\n\n`;
      markdown += `\`\`\`\n`;
      for (const entity of entities) {
        for (const rel of entity.relationships || []) {
          const from = rel.from || rel.source || entity.name;
          const to = rel.to || rel.target || '';
          const relType = rel.type || rel.relationship_type || 'relates to';
          if (to) {
            markdown += `${from} --[${relType}]--> ${to}\n`;
          }
        }
      }
      markdown += `\`\`\`\n\n`;
    }
    
    // Each entity
    for (let i = 0; i < entities.length; i++) {
      const entity = entities[i];
      markdown += `---\n\n## Entity ${i + 1}: ${entity.name}\n\n`;
      
      if (entity.description) {
        markdown += `${entity.description}\n\n`;
      }
      
      // Metrics
      markdown += `| Metric | Value |\n|--------|-------|\n`;
      markdown += `| Fields | ${entity.schema?.length || 0} |\n`;
      markdown += `| Records | ${entity.recordCount || 0} |\n`;
      if (entity.relationships && entity.relationships.length > 0) {
        markdown += `| Relationships | ${entity.relationships.length} |\n`;
      }
      markdown += '\n';
      
      // Schema Table
      if (entity.schema && entity.schema.length > 0) {
        markdown += `### Schema Definition\n\n`;
        markdown += `| Field | Type | Constraints | Description |\n`;
        markdown += `|-------|------|-------------|-------------|\n`;
        for (const field of entity.schema) {
          const constraints = field.constraints || '';
          const desc = field.description || '';
          markdown += `| \`${field.name}\` | \`${field.type}\` | ${constraints || '—'} | ${desc || '—'} |\n`;
        }
        markdown += '\n';
      }
      
      // Sample Records
      if (entity.records && entity.records.length > 0 && entity.records[0]) {
        markdown += `### Sample Records\n\n`;
        const headers = Object.keys(entity.records[0] || {});
        if (headers.length > 0) {
          markdown += `| ${headers.map(h => `\`${h}\``).join(' | ')} |\n`;
          markdown += `| ${headers.map(() => '---').join(' | ')} |\n`;
          for (const record of entity.records.slice(0, 10)) {
            const values = headers.map(h => {
              try {
                const val = record[h];
                if (val === null) return '*null*';
                if (typeof val === 'object') return JSON.stringify(val).substring(0, 30) + '...';
                return String(val).substring(0, 50);
              } catch {
                return '—';
              }
            });
            markdown += `| ${values.join(' | ')} |\n`;
          }
          if (entity.records.length > 10) {
            markdown += `\n*Showing 10 of ${entity.records.length} records*\n`;
          }
        }
        markdown += '\n';
      }
      
      // Relationships for this entity
      if (entity.relationships && entity.relationships.length > 0) {
        markdown += `### Relationships\n\n`;
        for (const rel of entity.relationships) {
          const from = rel.from || rel.source || entity.name;
          const to = rel.to || rel.target || '';
          const relType = rel.type || rel.relationship_type || 'related';
          const desc = rel.description || '';
          markdown += `- **${from}** → **${to}** (${relType})${desc ? `: ${desc}` : ''}\n`;
        }
        markdown += '\n';
      }
    }
    
    // Footer
    markdown += `---\n\n*Generated by Genesis AI*\n`;
    
    return markdown;
  };
  
  // Handle XML-based types - convert to Markdown for export
  if (type === 'useCases' && content.includes('<use_cases')) {
    return {
      filename: `${safeTitle}.md`,
      mimeType: 'text/markdown',
      content: convertXmlToMarkdown(content, 'useCases')
    };
  }
  
  if (type === 'uiFlows' && content.includes('<ui_flows')) {
    return {
      filename: `${safeTitle}.md`,
      mimeType: 'text/markdown',
      content: convertXmlToMarkdown(content, 'uiFlows')
    };
  }
  
  // Handle JSON Synthetic Data - provide both .json and .md options
  // For download button, we give Markdown for readability
  // Original JSON is still available for programmatic use
  if (type === 'syntheticData') {
    // Return Markdown for better readability in exports
    return {
      filename: `${safeTitle}.md`,
      mimeType: 'text/markdown',
      content: convertJsonToMarkdown(content, title || 'Synthetic Data')
    };
  }
  
  switch (type) {
    case 'mockup':
      // Mockups are full HTML documents
      return {
        filename: `${safeTitle}.html`,
        mimeType: 'text/html',
        content: content
      };
    case 'techArchitecture':
    case 'databaseDesign':
      // Technical diagrams are typically Markdown with Mermaid
      return {
        filename: `${safeTitle}.md`,
        mimeType: 'text/markdown',
        content: content
      };
    default:
      // Default all other documents to Markdown
      return {
        filename: `${safeTitle}.md`,
        mimeType: 'text/markdown',
        content: content
      };
  }
}
